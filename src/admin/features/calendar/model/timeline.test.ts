import { mockApi } from '@/entities/api/mock/adapter'
import { mockAdminApi } from '@/entities/api/mock/adminAdapter'
import { resetMockDb } from '@/entities/api/mock/db'
import { barPlacement, calendarMonth, calendarRows, monthSpan, shiftMonth } from './timeline'

describe('calendar timeline', () => {
  beforeEach(() => resetMockDb())

  it('reads the month from the URL and falls back to this month', () => {
    expect(calendarMonth('2027-02', '2026-11-30')).toBe('2027-02')
    expect(calendarMonth('2027-13', '2026-11-30')).toBe('2026-11')
    expect(calendarMonth(null, '2026-11-30')).toBe('2026-11')
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2027-01', -1)).toBe('2026-12')
    expect(monthSpan('2028-02')).toEqual({ first: '2028-02-01', last: '2028-02-29', days: 29 })
  })

  it('clips a tour that crosses the month edges', () => {
    expect(barPlacement({ startDate: '2026-12-24', endDate: '2027-01-04' }, '2026-12')).toEqual({
      startDay: 24,
      endDay: 31,
      continuesBefore: false,
      continuesAfter: true,
    })
    expect(barPlacement({ startDate: '2026-12-24', endDate: '2027-01-04' }, '2027-01')).toEqual({
      startDay: 1,
      endDay: 4,
      continuesBefore: true,
      continuesAfter: false,
    })
  })

  it('shows the same free places the site shows for each tour', async () => {
    await mockApi.login('admin@seyriharem.test', 'Yonetici2027!')
    const [tours, bookings, site] = await Promise.all([
      mockAdminApi.listTours(),
      mockAdminApi.listBookings(),
      mockApi.listTours(),
    ])
    const rows = calendarRows(tours, bookings, '2027-02')
    expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) {
      const visitor = site.find((tour) => tour.id === row.tour.id)
      expect(row.seats.availability.remaining).toBe(visitor?.availability.remaining)
      expect(row.seats.free).toBe(Math.max(0, visitor?.availability.seatsFree ?? 0))
      const sold = row.seats.paid + row.seats.deposit + row.seats.pending
      expect(sold + row.seats.free).toBe(row.seats.capacity)
      expect(row.rooms).toHaveLength(row.tour.rooms.length)
    }
  })
})
