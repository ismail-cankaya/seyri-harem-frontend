import { mockApi } from '@/entities/api/mock/adapter'
import { mockAdminApi } from '@/entities/api/mock/adminAdapter'
import { resetMockDb } from '@/entities/api/mock/db'
import { isPaymentDue } from '@/entities/booking'
import { monthKey, todayISO } from '@/shared/lib/date'
import {
  dashboardStats,
  monthlyCollections,
  pendingWorklist,
  reportingCurrency,
  upcomingOccupancy,
} from './stats'

async function load() {
  await mockApi.login('admin@seyriharem.test', 'Yonetici2027!')
  const [tours, bookings, payments] = await Promise.all([
    mockAdminApi.listTours(),
    mockAdminApi.listBookings(),
    mockAdminApi.listPayments(),
  ])
  return { tours, bookings, payments }
}

describe('dashboard stats', () => {
  beforeEach(() => resetMockDb())

  it('counts the same bookings the worklist shows, most urgent first', async () => {
    const { tours, bookings, payments } = await load()
    const stats = dashboardStats(tours, bookings, payments)
    const worklist = pendingWorklist(bookings)

    expect(worklist.length).toBeGreaterThan(0)
    expect(stats.pendingCount).toBe(worklist.length)
    expect(stats.pendingAmount).toBe(
      worklist.reduce((sum, booking) => sum + booking.total - booking.paid, 0),
    )
    expect(worklist.every(isPaymentDue)).toBe(true)

    // Holds run out first: every pending hold is ahead of the deposit-paid bookings.
    const firstDeposit = worklist.findIndex((booking) => booking.status !== 'pending_payment')
    const lastHold = worklist.findLastIndex((booking) => booking.status === 'pending_payment')
    if (firstDeposit !== -1 && lastHold !== -1) expect(lastHold).toBeLessThan(firstDeposit)
    const holds = worklist.filter((booking) => booking.holdExpiresAt)
    for (let i = 1; i < holds.length; i++) {
      expect(holds[i - 1].holdExpiresAt! <= holds[i].holdExpiresAt!).toBe(true)
    }
  })

  it('adds up this month’s payments to the same total as the chart’s last bar', async () => {
    const { tours, bookings, payments } = await load()
    const stats = dashboardStats(tours, bookings, payments)
    const months = monthlyCollections(payments, stats.currency)
    expect(months).toHaveLength(12)
    expect(months.at(-1)).toEqual({ month: monthKey(todayISO()), amount: stats.collectedThisMonth })
    expect(stats.paymentsThisMonth).toBe(
      payments.filter((payment) => monthKey(payment.paidAt) === monthKey(todayISO())).length,
    )
  })

  it('derives occupancy from the seat bars of the upcoming tours', async () => {
    const { tours, bookings, payments } = await load()
    const stats = dashboardStats(tours, bookings, payments)
    const upcoming = upcomingOccupancy(tours, bookings)
    expect(upcoming.length).toBeGreaterThan(0)
    expect(upcoming.every(({ tour }) => tour.startDate > todayISO())).toBe(true)
    expect(stats.seatCapacity).toBe(upcoming.reduce((sum, item) => sum + item.seats.capacity, 0))
    expect(stats.seatsTaken).toBe(
      upcoming.reduce(
        (sum, item) => sum + item.seats.paid + item.seats.deposit + item.seats.pending,
        0,
      ),
    )
    expect(stats.occupancy).toBeCloseTo(stats.seatsTaken / stats.seatCapacity)
  })

  it('never adds amounts across currencies', () => {
    expect(reportingCurrency([])).toBe('USD')
    expect(reportingCurrency([{ currency: 'EUR' }, { currency: 'TRY' }, { currency: 'EUR' }])).toBe(
      'EUR',
    )
    const payment = { paidAt: todayISO(), amount: 100 } as const
    const totals = monthlyCollections(
      [
        { ...payment, currency: 'USD' },
        { ...payment, currency: 'EUR' },
      ] as Parameters<typeof monthlyCollections>[0],
      'USD',
      1,
    )
    expect(totals).toEqual([{ month: monthKey(todayISO()), amount: 100 }])
  })
})
