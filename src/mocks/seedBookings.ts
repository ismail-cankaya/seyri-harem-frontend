import {
  generateReference,
  priceBooking,
  seatedGuests,
  validateAllocations,
  type Booking,
  type BookingStatus,
  type RoomAllocation,
} from '@/entities/booking'
import type { Tour } from '@/entities/tour'
import { seededRandom } from '@/shared/lib/random'

/** Seats already sold per tour, so the draft shows realistic availability. */
const TARGET_SEATS: Record<string, number> = {
  'tour-2026-11': 40,
  'tour-2026-12': 37,
  'tour-2026-12-ny': 30,
  'tour-2027-01': 18,
  'tour-2027-02': 9,
  'tour-2027-03-eco': 31,
  'tour-2027-03-premium': 16,
}

function candidates(tour: Tour): RoomAllocation[][] {
  if (tour.roomMode === 'fixed') {
    const id = tour.rooms[0].id
    return [[{ kind: 'private', roomId: id, adults: 2, children: 0, infants: 0 }]]
  }
  const list: RoomAllocation[][] = []
  for (const room of tour.rooms) {
    if (room.privatePrice !== null) {
      list.push([
        { kind: 'private', roomId: room.id, adults: room.capacity, children: 0, infants: 0 },
      ])
      list.push([{ kind: 'private', roomId: room.id, adults: 2, children: 0, infants: 0 }])
    }
    if (room.sharedPrice !== null) {
      list.push([{ kind: 'shared', roomId: room.id, gender: 'male', adults: 2 }])
      list.push([{ kind: 'shared', roomId: room.id, gender: 'female', adults: 1 }])
    }
  }
  return list
}

/** Deterministic, anonymous bookings that fill each tour up to its target. */
export function seedBookings(tours: Tour[]): Booking[] {
  const random = seededRandom(2027)
  const bookings: Booking[] = []

  for (const tour of tours) {
    const target = TARGET_SEATS[tour.id] ?? 0
    const own: Booking[] = []
    let seats = 0
    let progress = true
    while (seats < target && progress) {
      progress = false
      for (const rooms of candidates(tour)) {
        const size = seatedGuests(rooms)
        if (seats + size > target) continue
        if (validateAllocations(tour, own, rooms).length > 0) continue
        const price = priceBooking(tour, rooms)
        const roll = random()
        const status: BookingStatus =
          tour.status === 'completed'
            ? 'completed'
            : roll < 0.55
              ? 'paid'
              : roll < 0.85
                ? 'deposit_paid'
                : 'pending_payment'
        const paid =
          status === 'paid' || status === 'completed'
            ? price.total
            : status === 'deposit_paid'
              ? price.deposit
              : 0
        own.push({
          reference: generateReference(random),
          tourId: tour.id,
          userId: null,
          status,
          rooms,
          extras: [],
          passengers: [],
          contact: { fullName: 'Kayıtlı misafir', phone: '' },
          total: price.total,
          paid,
          currency: tour.currency,
          createdAt: '2026-10-01T09:00:00.000Z',
          holdExpiresAt: null,
          source: 'web',
        })
        seats += size
        progress = true
        if (seats >= target) break
      }
    }
    bookings.push(...own)
  }
  return bookings
}
