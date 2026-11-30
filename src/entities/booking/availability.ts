import type { Tour, TourRoom } from '@/entities/tour'
import { isActiveBooking, seatedGuests, type Booking, type RoomAllocation } from './model'

/** "Son X yer" is shown at or below this many remaining places. */
export const LIMITED_THRESHOLD = 10

export type RoomAvailability = {
  roomId: string
  capacity: number
  roomCount: number
  privateRoomsUsed: number
  sharedBeds: { male: number; female: number }
  /** Rooms taken by shared beds: each gender fills its own rooms. */
  sharedRoomsUsed: number
  /** Rooms nobody uses yet. Negative means overbooked. */
  roomsFree: number
  /** Beds a new shared guest of each gender could take. */
  sharedBedsFree: { male: number; female: number }
  /** Beds still sellable in this room type (private or shared). */
  bedsFree: number
}

export type AvailabilityStatus = 'available' | 'limited' | 'full'

export type TourAvailability = {
  seatCapacity: number
  seatsUsed: number
  seatsFree: number
  rooms: RoomAvailability[]
  /** Places a new booking can still take: the smaller of free seats and free beds. */
  remaining: number
  status: AvailabilityStatus
  /** True when bookings exceed seats or rooms; a new booking must never cause this. */
  overbooked: boolean
}

type BookingLike = Pick<Booking, 'status' | 'rooms'>

function roomAvailability(room: TourRoom, allocations: RoomAllocation[], fixed: boolean) {
  let privateRoomsUsed = 0
  const sharedBeds = { male: 0, female: 0 }
  for (const allocation of allocations) {
    if (allocation.roomId !== room.id) continue
    if (allocation.kind === 'private') privateRoomsUsed += 1
    else sharedBeds[allocation.gender] += allocation.adults
  }

  const roomsFor = (beds: number) => Math.ceil(beds / room.capacity)
  const sharedRoomsUsed = roomsFor(sharedBeds.male) + roomsFor(sharedBeds.female)
  const roomsFree = room.roomCount - privateRoomsUsed - sharedRoomsUsed

  const sellsShared = !fixed && room.sharedPrice !== null
  const sellsPrivate = fixed || room.privatePrice !== null
  const partialBeds = (beds: number) => roomsFor(beds) * room.capacity - beds
  const freeRoomBeds = Math.max(0, roomsFree) * room.capacity

  const sharedBedsFree = sellsShared
    ? {
        male: partialBeds(sharedBeds.male) + freeRoomBeds,
        female: partialBeds(sharedBeds.female) + freeRoomBeds,
      }
    : { male: 0, female: 0 }

  const bedsFree =
    (sellsPrivate || sellsShared ? freeRoomBeds : 0) +
    (sellsShared ? partialBeds(sharedBeds.male) + partialBeds(sharedBeds.female) : 0)

  return {
    roomId: room.id,
    capacity: room.capacity,
    roomCount: room.roomCount,
    privateRoomsUsed,
    sharedBeds,
    sharedRoomsUsed,
    roomsFree,
    sharedBedsFree,
    bedsFree,
  }
}

/**
 * ADR-0005 availability. Pure: the site, the admin panel and the mock API all call this, and
 * the backend implements the same rule under a lock.
 */
export function getAvailability(
  tour: Pick<Tour, 'seatCapacity' | 'rooms' | 'roomMode'>,
  bookings: BookingLike[],
): TourAvailability {
  const active = bookings.filter(isActiveBooking)
  const allocations = active.flatMap((booking) => booking.rooms)
  const seatsUsed = active.reduce((sum, booking) => sum + seatedGuests(booking.rooms), 0)
  return summarize(tour, allocations, seatsUsed)
}

/**
 * Availability after adding `rooms` to what is already sold, computed from the aggregated
 * numbers alone. The browser uses this to validate a selection live (it never sees other
 * guests' bookings); the server re-checks with the real bookings.
 */
export function projectAvailability(
  tour: Pick<Tour, 'seatCapacity' | 'rooms' | 'roomMode'>,
  current: TourAvailability,
  rooms: RoomAllocation[],
): TourAvailability {
  const sold: RoomAllocation[] = current.rooms.flatMap((room) => [
    ...Array.from({ length: room.privateRoomsUsed }, (): RoomAllocation => ({
      kind: 'private',
      roomId: room.roomId,
      adults: 1,
      children: 0,
      infants: 0,
    })),
    ...(['male', 'female'] as const)
      .filter((gender) => room.sharedBeds[gender] > 0)
      .map((gender): RoomAllocation => ({
        kind: 'shared',
        roomId: room.roomId,
        gender,
        adults: room.sharedBeds[gender],
      })),
  ])
  return summarize(tour, [...sold, ...rooms], current.seatsUsed + seatedGuests(rooms))
}

function summarize(
  tour: Pick<Tour, 'seatCapacity' | 'rooms' | 'roomMode'>,
  allocations: RoomAllocation[],
  seatsUsed: number,
): TourAvailability {
  const seatsFree = tour.seatCapacity - seatsUsed

  const rooms = tour.rooms.map((room) =>
    roomAvailability(room, allocations, tour.roomMode === 'fixed'),
  )
  const bedsFree = rooms.reduce((sum, room) => sum + room.bedsFree, 0)
  const remaining = Math.max(0, Math.min(seatsFree, bedsFree))
  const overbooked = seatsFree < 0 || rooms.some((room) => room.roomsFree < 0)

  return {
    seatCapacity: tour.seatCapacity,
    seatsUsed,
    seatsFree,
    rooms,
    remaining,
    status: remaining === 0 ? 'full' : remaining <= LIMITED_THRESHOLD ? 'limited' : 'available',
    overbooked,
  }
}

/** Whether a party of this many seated guests could still book this tour at all. */
export function fitsParty(availability: TourAvailability, seated: number): boolean {
  return seated > 0 && availability.remaining >= seated
}
