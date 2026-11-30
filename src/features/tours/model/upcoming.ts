import type { TourWithAvailability } from '@/entities/api'
import { isBookable } from '@/entities/tour'
import { monthKey, todayISO } from '@/shared/lib/date'

/** Bookable tours (published, departing after today), soonest first. Past tours never show. */
export function upcomingTours(tours: TourWithAvailability[], today = todayISO()) {
  return tours
    .filter((tour) => isBookable(tour, today))
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
}

export function monthsWithTours(tours: TourWithAvailability[]): string[] {
  return [...new Set(tours.map((tour) => monthKey(tour.startDate)))].sort()
}
