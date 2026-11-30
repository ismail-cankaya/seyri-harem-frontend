import { findRoom, type Tour } from '@/entities/tour'
import { getAvailability, projectAvailability, type TourAvailability } from './availability'
import { countGuests, type Booking, type GuestCount, type RoomAllocation } from './model'

export type AllocationErrorCode =
  | 'empty'
  | 'noAdult'
  | 'roomNotFound'
  | 'modeMismatch'
  | 'privateNotOffered'
  | 'sharedNotOffered'
  | 'roomCapacity'
  | 'infantWithoutAdult'
  | 'unavailable'

export type AllocationError = { code: AllocationErrorCode; index?: number }

/**
 * Splits a party into private rooms of a fixed package's room type: adults first, children fill
 * remaining beds, infants go with adults (ADR-0005, provisional).
 */
export function allocateFixed(tour: Pick<Tour, 'rooms'>, party: GuestCount): RoomAllocation[] {
  const room = tour.rooms[0]
  if (!room) return []
  const seated = party.adults + party.children
  const roomCount = Math.ceil(seated / room.capacity)
  const allocations: Array<Extract<RoomAllocation, { kind: 'private' }>> = []

  let adults = party.adults
  let children = party.children
  for (let i = 0; i < roomCount; i += 1) {
    // Keep at least one adult for each remaining room.
    const roomsLeft = roomCount - i
    const roomAdults = Math.max(1, Math.min(room.capacity, adults - (roomsLeft - 1)))
    const takeAdults = Math.min(adults, roomAdults)
    const takeChildren = Math.min(children, room.capacity - takeAdults)
    adults -= takeAdults
    children -= takeChildren
    allocations.push({
      kind: 'private',
      roomId: room.id,
      adults: takeAdults,
      children: takeChildren,
      infants: 0,
    })
  }

  // Each infant sleeps with an adult; overflow lands in the first room and fails validation.
  for (let infants = party.infants; infants > 0 && allocations.length > 0; infants -= 1) {
    const target = allocations.find((a) => a.infants < a.adults) ?? allocations[0]
    target.infants += 1
  }
  return allocations
}

/**
 * Validates a selection against the tour rules and the bookings already made (server side and
 * mock API). Returns every problem so the UI can point at the right room.
 */
export function validateAllocations(
  tour: Pick<Tour, 'rooms' | 'roomMode' | 'seatCapacity'>,
  bookings: Array<Pick<Booking, 'status' | 'rooms'>>,
  rooms: RoomAllocation[],
): AllocationError[] {
  const errors = allocationRuleErrors(tour, rooms)
  if (errors.length === 0) {
    const after = getAvailability(tour, [...bookings, { status: 'pending_payment', rooms }])
    if (after.overbooked) errors.push({ code: 'unavailable' })
  }
  return errors
}

/**
 * The same validation in the browser, which only knows the tour's aggregated availability
 * (not other guests' bookings).
 */
export function validateAgainstAvailability(
  tour: Pick<Tour, 'rooms' | 'roomMode' | 'seatCapacity'>,
  availability: TourAvailability,
  rooms: RoomAllocation[],
): AllocationError[] {
  const errors = allocationRuleErrors(tour, rooms)
  if (errors.length === 0 && projectAvailability(tour, availability, rooms).overbooked) {
    errors.push({ code: 'unavailable' })
  }
  return errors
}

/** Structural rules that do not depend on other bookings. */
export function allocationRuleErrors(
  tour: Pick<Tour, 'rooms' | 'roomMode'>,
  rooms: RoomAllocation[],
): AllocationError[] {
  const errors: AllocationError[] = []
  const guests = countGuests(rooms)

  if (guests.adults + guests.children + guests.infants === 0) return [{ code: 'empty' }]
  if (guests.adults === 0) errors.push({ code: 'noAdult' })

  rooms.forEach((allocation, index) => {
    const room = findRoom(tour, allocation.roomId)
    if (!room) {
      errors.push({ code: 'roomNotFound', index })
      return
    }
    if (allocation.kind === 'shared') {
      if (tour.roomMode === 'fixed') errors.push({ code: 'modeMismatch', index })
      else if (room.sharedPrice === null) errors.push({ code: 'sharedNotOffered', index })
      if (allocation.adults < 1) errors.push({ code: 'empty', index })
      return
    }
    if (tour.roomMode === 'selectable' && room.privatePrice === null) {
      errors.push({ code: 'privateNotOffered', index })
    }
    const seated = allocation.adults + allocation.children
    if (seated < 1) errors.push({ code: 'empty', index })
    if (seated > room.capacity) errors.push({ code: 'roomCapacity', index })
    if (allocation.infants > allocation.adults) errors.push({ code: 'infantWithoutAdult', index })
  })
  return errors
}
