import type { AdminBooking, TourWithAvailability } from '@/entities/api'
import { seatBreakdown, type SeatBreakdown } from '@/entities/booking'
import type { ISODate } from '@/shared/lib/date'

export const TOUR_VIEWS = ['upcoming', 'draft', 'past', 'all'] as const
export type TourView = (typeof TOUR_VIEWS)[number]

export function parseTourView(value: string | null): TourView {
  return TOUR_VIEWS.find((view) => view === value) ?? 'upcoming'
}

export type TourRow = TourWithAvailability & { seats: SeatBreakdown }

/**
 * Tours of one view: upcoming (on sale or closed, not yet back) soonest first; drafts; past
 * (completed or returned) latest first; all by date.
 */
export function tourRows(
  tours: TourWithAvailability[],
  bookings: Array<Pick<AdminBooking, 'tourId' | 'status' | 'rooms'>>,
  view: TourView,
  today: ISODate,
): TourRow[] {
  const past = (tour: TourWithAvailability) => tour.status === 'completed' || tour.endDate < today
  const inView = (tour: TourWithAvailability) => {
    if (view === 'draft') return tour.status === 'draft'
    if (view === 'past') return past(tour)
    if (view === 'upcoming') return tour.status !== 'draft' && !past(tour)
    return true
  }
  return tours
    .filter(inView)
    .sort((a, b) =>
      view === 'past'
        ? b.startDate.localeCompare(a.startDate)
        : a.startDate.localeCompare(b.startDate),
    )
    .map((tour) => ({
      ...tour,
      seats: seatBreakdown(
        tour,
        bookings.filter((booking) => booking.tourId === tour.id),
      ),
    }))
}
