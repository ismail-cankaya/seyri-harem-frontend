import type { Tour } from '@/entities/tour'
import { getAvailability, type TourAvailability } from './availability'
import { isActiveBooking, seatedGuests, type Booking } from './model'

/** Seats of a tour split by how far their bookings are paid (admin calendar and dashboard). */
export type SeatBreakdown = {
  capacity: number
  /** `paid` and `completed` bookings. */
  paid: number
  deposit: number
  pending: number
  /** Seats a new booking can still take; never negative. */
  free: number
  availability: TourAvailability
}

/**
 * Splits used seats by booking status. Totals come from the ADR-0005 availability function the
 * site uses, so the panel and the "son X yer" label can never disagree.
 */
export function seatBreakdown(
  tour: Pick<Tour, 'seatCapacity' | 'rooms' | 'roomMode'>,
  bookings: Array<Pick<Booking, 'status' | 'rooms'>>,
): SeatBreakdown {
  const availability = getAvailability(tour, bookings)
  const seats = { paid: 0, deposit: 0, pending: 0 }
  for (const booking of bookings.filter(isActiveBooking)) {
    const count = seatedGuests(booking.rooms)
    if (booking.status === 'paid' || booking.status === 'completed') seats.paid += count
    else if (booking.status === 'deposit_paid') seats.deposit += count
    else seats.pending += count
  }
  return {
    capacity: availability.seatCapacity,
    ...seats,
    free: Math.max(0, availability.seatsFree),
    availability,
  }
}

/** Share of seats taken, 0–1. */
export function occupancyRate(breakdown: Pick<SeatBreakdown, 'capacity' | 'free'>): number {
  return breakdown.capacity === 0 ? 0 : (breakdown.capacity - breakdown.free) / breakdown.capacity
}
