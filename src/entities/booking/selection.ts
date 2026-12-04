import { validateAgainstAvailability } from './allocation'
import type { TourAvailability } from './availability'
import type { RoomAllocation } from './model'
import type { Tour, TourRoom } from '@/entities/tour'

type PrivateAllocation = Extract<RoomAllocation, { kind: 'private' }>
type SharedAllocation = Extract<RoomAllocation, { kind: 'shared' }>
export type SharedGender = SharedAllocation['gender']

export function privateRoomsOf(rooms: RoomAllocation[], roomId: string) {
  return rooms.filter(
    (allocation): allocation is PrivateAllocation =>
      allocation.kind === 'private' && allocation.roomId === roomId,
  )
}

export function sharedBedsOf(
  rooms: RoomAllocation[],
  roomId: string,
  gender: SharedGender,
): number {
  return rooms
    .filter(
      (allocation): allocation is SharedAllocation =>
        allocation.kind === 'shared' &&
        allocation.roomId === roomId &&
        allocation.gender === gender,
    )
    .reduce((sum, allocation) => sum + allocation.adults, 0)
}

/** Whether `rooms` still fits the tour's remaining seats and rooms. */
export function fits(
  tour: Pick<Tour, 'rooms' | 'roomMode' | 'seatCapacity'>,
  availability: TourAvailability,
  rooms: RoomAllocation[],
): boolean {
  return !validateAgainstAvailability(tour, availability, rooms).some(
    (error) => error.code === 'unavailable',
  )
}

/** Sets the number of private rooms of a type; new rooms start with two adults (or one). */
export function setPrivateCount(rooms: RoomAllocation[], room: TourRoom, count: number) {
  const own = privateRoomsOf(rooms, room.id)
  const others = rooms.filter((allocation) => !own.includes(allocation as PrivateAllocation))
  const kept = own.slice(0, count)
  const added = Array.from({ length: Math.max(0, count - own.length) }, (): PrivateAllocation => ({
    kind: 'private',
    roomId: room.id,
    adults: Math.min(2, room.capacity),
    children: 0,
    infants: 0,
  }))
  return [...others, ...kept, ...added]
}

/** Replaces the occupancy of the n-th private room of a type. */
export function setPrivateOccupancy(
  rooms: RoomAllocation[],
  roomId: string,
  n: number,
  occupancy: Pick<PrivateAllocation, 'adults' | 'children' | 'infants'>,
) {
  const target = privateRoomsOf(rooms, roomId)[n]
  return rooms.map((allocation) =>
    allocation === target ? { ...target, ...occupancy } : allocation,
  )
}

/** One shared allocation per room type and gender; zero removes it. */
export function setSharedBeds(
  rooms: RoomAllocation[],
  roomId: string,
  gender: SharedGender,
  beds: number,
) {
  const others = rooms.filter(
    (allocation) =>
      !(
        allocation.kind === 'shared' &&
        allocation.roomId === roomId &&
        allocation.gender === gender
      ),
  )
  return beds > 0 ? [...others, { kind: 'shared' as const, roomId, gender, adults: beds }] : others
}
