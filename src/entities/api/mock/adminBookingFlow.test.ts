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

  it('creates a phone booking that takes places like a web booking and shows as Panel', async () => {
    await mockApi.login('personel@seyriharem.test', 'Personel2027!')
    const tours = await mockAdminApi.listTours()
    const tour = tours.find(
      (candidate) =>
        candidate.status === 'published' &&
        candidate.roomMode === 'selectable' &&
        candidate.startDate > today() &&
        candidate.rooms.some((room) => room.sharedPrice !== null),
    )!
    const room = tour.rooms.find((candidate) => candidate.sharedPrice !== null)!
    const siteBefore = (await mockApi.listTours()).find((item) => item.id === tour.id)!

    const created = await mockAdminApi.createBooking({
      tourId: tour.id,
      rooms: [{ kind: 'shared', roomId: room.id, gender: 'male', adults: 1 }],
      extras: [],
      passengers: [
        {
          firstName: 'Yusuf',
          lastName: 'Kaya',
          birthDate: '1970-05-05',
          gender: 'male',
          nationality: 'TR',
          passportNumber: 'U7654321',
          passportExpiry: '2032-01-01',
          allocationIndex: 0,
        },
      ],
      contact: { fullName: 'Yusuf Kaya', phone: '+905321112233' },
      discount: 5000,
      note: 'Telefonla aradı',
    })

    expect(created.booking).toMatchObject({
      source: 'admin',
      status: 'pending_payment',
      discount: 5000,
    })
    expect(created.booking.total).toBe(room.sharedPrice! - 5000)
    expect(created.price.lines.at(-1)?.kind).toBe('discount')
    expect(created.activity.map((entry) => entry.type)).toEqual(
      expect.arrayContaining(['booking_created', 'note_added']),
    )
    const siteAfter = (await mockApi.listTours()).find((item) => item.id === tour.id)!
    expect(siteAfter.availability.seatsFree).toBe(siteBefore.availability.seatsFree - 1)
    const listed = (await mockAdminApi.listBookings()).find(
      (booking) => booking.reference === created.booking.reference,
    )
    expect(listed?.source).toBe('admin')
  })

  it('refuses a phone booking that does not fit or misses a guest', async () => {
    await mockApi.login('personel@seyriharem.test', 'Personel2027!')
    const tour = (await mockAdminApi.listTours()).find(
      (candidate) => candidate.status === 'published' && candidate.startDate > today(),
    )!
    const room = tour.rooms[0]
    const base = {
      tourId: tour.id,
      extras: [],
      contact: { fullName: 'Ali Veli', phone: '+905321112233' },
    }
    await expect(
      mockAdminApi.createBooking({
        ...base,
        rooms: [{ kind: 'shared', roomId: room.id, gender: 'female', adults: 500 }],
        passengers: [],
      }),
    ).rejects.toMatchObject({ code: 'unavailable' })
    await expect(
      mockAdminApi.createBooking({
        ...base,
        rooms:
          tour.roomMode === 'fixed'
            ? [{ kind: 'private', roomId: room.id, adults: 1, children: 0, infants: 0 }]
            : [
                {
                  kind: 'shared',
                  roomId: tour.rooms.find((r) => r.sharedPrice !== null)!.id,
                  gender: 'female',
                  adults: 1,
                },
              ],
        passengers: [],
      }),
    ).rejects.toMatchObject({ code: 'validation' })
  })
})
