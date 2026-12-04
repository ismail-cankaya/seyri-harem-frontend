import type { Passenger, Gender } from '@/entities/passenger'
import type { ISODate } from '@/shared/lib/date'
import type { Currency } from '@/shared/lib/money'

/** ADR-0003 booking lifecycle. */
export type BookingStatus =
  'pending_payment' | 'deposit_paid' | 'paid' | 'completed' | 'cancelled' | 'expired'

/**
 * One room (private) or a set of beds (shared) in a booking (ADR-0005).
 * - private: the whole room belongs to the booking; adults + children ≤ capacity.
 * - shared: `adults` beds in rooms shared with other guests of the same `gender`.
 */
export type RoomAllocation =
  | { kind: 'private'; roomId: string; adults: number; children: number; infants: number }
  | { kind: 'shared'; roomId: string; gender: Gender; adults: number }

export type ExtraSelection = { extraId: string; quantity: number }

export type BookingContact = {
  fullName: string
  phone: string
  email?: string
}

export type Booking = {
  reference: string
  tourId: string
  userId: string | null
  status: BookingStatus
  rooms: RoomAllocation[]
  extras: ExtraSelection[]
  passengers: Passenger[]
  contact: BookingContact
  total: number
  paid: number
  currency: Currency
  createdAt: string
  holdExpiresAt: string | null
  source: 'web' | 'admin'
  note?: string
  /** Fixed discount staff granted (minor units); already taken off `total`. */
  discount?: number
}

export type GuestCount = { adults: number; children: number; infants: number }

export function countGuests(rooms: RoomAllocation[]): GuestCount {
  return rooms.reduce<GuestCount>(
    (sum, room) =>
      room.kind === 'private'
        ? {
            adults: sum.adults + room.adults,
            children: sum.children + room.children,
            infants: sum.infants + room.infants,
          }
        : { ...sum, adults: sum.adults + room.adults },
    { adults: 0, children: 0, infants: 0 },
  )
}

/** Guests who take a seat and a bed (infants do neither). */
export function seatedGuests(rooms: RoomAllocation[]): number {
  const { adults, children } = countGuests(rooms)
  return adults + children
}

/** Bookings that hold seats and rooms. */
export function isActiveBooking(booking: Pick<Booking, 'status'>): boolean {
  return booking.status !== 'cancelled' && booking.status !== 'expired'
}

export type DateRange = { start: ISODate; end: ISODate }
