import type { TourWithAvailability } from '@/entities/api'
import type { AdminBooking } from '@/entities/api'
import { roomUsage, seatBreakdown, type RoomUsage, type SeatBreakdown } from '@/entities/booking'
import { addDays, addMonths, diffDays, monthKey, todayISO, type ISODate } from '@/shared/lib/date'

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/

/** The month a `?month=YYYY-MM` parameter names, or the current one. */
export function calendarMonth(param: string | null, today: ISODate = todayISO()): string {
  return param && MONTH.test(param) ? param : monthKey(today)
}

export function shiftMonth(month: string, by: number): string {
  return monthKey(addMonths(`${month}-01`, by))
}

export type MonthSpan = { first: ISODate; last: ISODate; days: number }

export function monthSpan(month: string): MonthSpan {
  const first = `${month}-01`
  const last = addDays(addMonths(first, 1), -1)
  return { first, last, days: diffDays(first, last) + 1 }
}

/** Where a tour's bar sits on the month's day grid (1-based, inclusive). */
export type BarPlacement = {
  startDay: number
  endDay: number
  /** The tour began in an earlier month / goes on into the next one. */
  continuesBefore: boolean
  continuesAfter: boolean
}

export function barPlacement(
  tour: Pick<TourWithAvailability, 'startDate' | 'endDate'>,
  month: string,
): BarPlacement {
  const span = monthSpan(month)
  const continuesBefore = tour.startDate < span.first
  const continuesAfter = tour.endDate > span.last
  return {
    startDay: continuesBefore ? 1 : diffDays(span.first, tour.startDate) + 1,
    endDay: continuesAfter ? span.days : diffDays(span.first, tour.endDate) + 1,
    continuesBefore,
    continuesAfter,
  }
}

export type CalendarRow = {
  tour: TourWithAvailability
  seats: SeatBreakdown
  rooms: RoomUsage[]
  placement: BarPlacement
}

/**
 * Tours on the road at any time during `month`, by departure. Seats and rooms come from the
 * ADR-0005 availability function the site uses, over the same bookings.
 */
export function calendarRows(
  tours: TourWithAvailability[],
  bookings: AdminBooking[],
  month: string,
): CalendarRow[] {
  const span = monthSpan(month)
  return tours
    .filter((tour) => tour.startDate <= span.last && tour.endDate >= span.first)
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title))
    .map((tour) => {
      const seats = seatBreakdown(
        tour,
        bookings.filter((booking) => booking.tourId === tour.id),
      )
      return {
        tour,
        seats,
        rooms: roomUsage(tour, seats.availability),
        placement: barPlacement(tour, month),
      }
    })
}
