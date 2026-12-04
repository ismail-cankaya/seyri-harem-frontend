import { ApiError } from '../client'
import { mockApi } from './adapter'
import { mockAdminApi } from './adminAdapter'
import { getDb, resetMockDb } from './db'

describe('mock admin api', () => {
  beforeEach(() => resetMockDb())

  it('refuses callers without a panel role', async () => {
    await expect(mockAdminApi.listBookings()).rejects.toBeInstanceOf(ApiError)
    await mockApi.login('demo@seyriharem.test', 'Umre2027!')
    await expect(mockAdminApi.listBookings()).rejects.toMatchObject({ code: 'unauthorized' })
  })

  it('lists every booking with its tour, newest first', async () => {
    await mockApi.login('personel@seyriharem.test', 'Personel2027!')
    const bookings = await mockAdminApi.listBookings()
    expect(bookings.length).toBeGreaterThanOrEqual(150)
    expect(bookings[0].createdAt >= bookings[1].createdAt).toBe(true)
    expect(bookings.every((booking) => booking.tour.id === booking.tourId)).toBe(true)
  })

  it('lists payments that add up to what the bookings show as paid', async () => {
    await mockApi.login('admin@seyriharem.test', 'Yonetici2027!')
    const [payments, bookings] = await Promise.all([
      mockAdminApi.listPayments(),
      mockAdminApi.listBookings(),
    ])
    const received = payments.reduce((sum, payment) => sum + payment.amount, 0)
    expect(received).toBe(bookings.reduce((sum, booking) => sum + booking.paid, 0))
  })

  it('shows drafts and past tours to the panel but not to the site', async () => {
    await mockApi.login('admin@seyriharem.test', 'Yonetici2027!')
    getDb().tours[0].status = 'draft'
    const panel = await mockAdminApi.listTours()
    const site = await mockApi.listTours()
    expect(panel.length).toBe(site.length + 1)
  })

  it('expires unpaid bookings whose hold has passed and frees their places', async () => {
    await mockApi.login('admin@seyriharem.test', 'Yonetici2027!')
    const pending = getDb().bookings.find((booking) => booking.status === 'pending_payment')!
    const before = (await mockAdminApi.listTours()).find((t) => t.id === pending.tourId)!
    pending.holdExpiresAt = '2026-11-29T00:00:00.000Z'
    const after = (await mockAdminApi.listTours()).find((t) => t.id === pending.tourId)!
    expect(getDb().bookings.find((b) => b.reference === pending.reference)?.status).toBe('expired')
    expect(after.availability.seatsUsed).toBeLessThan(before.availability.seatsUsed)
    const log = await mockAdminApi.listActivity()
    expect(log).toContainEqual(
      expect.objectContaining({
        bookingReference: pending.reference,
        type: 'status_changed',
        data: { from: 'pending_payment', to: 'expired' },
      }),
    )
  })
})
