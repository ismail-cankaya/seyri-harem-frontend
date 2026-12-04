import { seatBreakdown } from '@/entities/booking'
import { ApiError } from '../client'
import { mockApi } from './adapter'
import { mockAdminApi } from './adminAdapter'
import { allBookings, resetMockDb } from './db'

const today = () => new Date().toISOString().slice(0, 10)

async function pendingBooking() {
  await mockApi.login('personel@seyriharem.test', 'Personel2027!')
  const booking = allBookings().find(
    (candidate) =>
      candidate.status === 'pending_payment' &&
      candidate.paid === 0 &&
      (candidate.holdExpiresAt ?? '') > new Date().toISOString(),
  )!
  return mockAdminApi.getBooking(booking.reference)
}

async function seatsOf(tourId: string) {
  const tour = (await mockAdminApi.listTours()).find((candidate) => candidate.id === tourId)!
  const bookings = (await mockAdminApi.listBookings()).filter((b) => b.tourId === tourId)
  return seatBreakdown(tour, bookings)
}

describe('booking detail actions (mock API)', () => {
  beforeEach(() => resetMockDb())

  it('moves a hold to deposit paid, then paid, and the seat bars follow', async () => {
    const { booking } = await pendingBooking()
    const before = await seatsOf(booking.tourId)

    const afterDeposit = await mockAdminApi.recordPayment(booking.reference, {
      amount: booking.deposit,
      method: 'bank_transfer',
      paidAt: today(),
    })
    expect(afterDeposit.booking.status).toBe('deposit_paid')
    expect(afterDeposit.booking.holdExpiresAt).toBeNull()
    expect(afterDeposit.payments.at(-1)).toMatchObject({
      amount: booking.deposit,
      recordedBy: 'Demo Personel',
    })
    const seated = before.pending - (await seatsOf(booking.tourId)).pending
    expect(seated).toBeGreaterThan(0)
    expect((await seatsOf(booking.tourId)).deposit).toBe(before.deposit + seated)

    const afterAll = await mockAdminApi.recordPayment(booking.reference, {
      amount: booking.total - booking.deposit,
      method: 'cash',
      paidAt: today(),
    })
    expect(afterAll.booking.status).toBe('paid')
    const after = await seatsOf(booking.tourId)
    expect(after.paid).toBe(before.paid + seated)
    expect(after.free).toBe(before.free)
    expect(afterAll.activity.map((entry) => entry.type)).toEqual(
      expect.arrayContaining(['payment_recorded', 'status_changed']),
    )
  })

  it('refuses more than the balance, future dates and payments on closed bookings', async () => {
    const { booking } = await pendingBooking()
    const input = { method: 'cash' as const, paidAt: today() }
    await expect(
      mockAdminApi.recordPayment(booking.reference, { ...input, amount: booking.total + 1 }),
    ).rejects.toMatchObject({ code: 'validation' })
    await expect(
      mockAdminApi.recordPayment(booking.reference, {
        ...input,
        amount: 100,
        paidAt: '2999-01-01',
      }),
    ).rejects.toBeInstanceOf(ApiError)
    await mockAdminApi.changeStatus(booking.reference, 'cancelled', 'Müşteri vazgeçti')
    await expect(
      mockAdminApi.recordPayment(booking.reference, { ...input, amount: 100 }),
    ).rejects.toMatchObject({ code: 'validation' })
  })

  it('allows only ADR-0003 transitions and frees places on cancel', async () => {
    const { booking } = await pendingBooking()
    await expect(mockAdminApi.changeStatus(booking.reference, 'paid')).rejects.toMatchObject({
      code: 'validation',
    })
    await expect(mockAdminApi.changeStatus(booking.reference, 'completed')).rejects.toMatchObject({
      code: 'validation',
    })
    const before = await seatsOf(booking.tourId)
    const cancelled = await mockAdminApi.changeStatus(booking.reference, 'cancelled', 'Tekrar')
    expect(cancelled.booking.status).toBe('cancelled')
    expect((await seatsOf(booking.tourId)).free).toBeGreaterThan(before.free)
    await expect(
      mockAdminApi.changeStatus(booking.reference, 'pending_payment'),
    ).rejects.toMatchObject({ code: 'validation' })
  })

  it('extends a hold and keeps notes in the log', async () => {
    const { booking } = await pendingBooking()
    const extended = await mockAdminApi.extendHold(booking.reference, 24)
    expect(extended.booking.holdExpiresAt! > booking.holdExpiresAt!).toBe(true)
    const noted = await mockAdminApi.addNote(booking.reference, '  Akşam aranacak  ')
    expect(noted.activity[0]).toMatchObject({
      type: 'note_added',
      data: { text: 'Akşam aranacak' },
    })
    await expect(mockAdminApi.addNote(booking.reference, '   ')).rejects.toMatchObject({
      code: 'validation',
    })
  })
})
