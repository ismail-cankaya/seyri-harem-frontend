import { ageGroupOn, type AgeGroup, type Gender } from '@/entities/passenger'
import type { RoomType, Tour } from '@/entities/tour'
import { isActiveBooking, type Booking } from './model'

/**
 * Rooming list (ADR-0005). Each room type of a tour has `roomCount` numbered rooms. A private
 * room goes to its booking automatically; shared beds are placed by staff into rooms of the
 * same type, one gender per room, never above capacity. Placements are stored as guest key →
 * room key; this module turns them into the plan both the panel and the API check moves with.
 */
export type RoomingAssignments = Record<string, string>

export const guestKey = (reference: string, index: number) => `${reference}:${index}`
export const roomKey = (roomId: string, number: number) => `${roomId}#${number}`

export type RoomingGuest = {
  key: string
  reference: string
  /** Index in the booking's passenger list. */
  index: number
  firstName: string
  lastName: string
  gender: Gender
  ageGroup: AgeGroup
  /** Room type the guest booked. */
  roomId: string
  kind: 'private' | 'shared'
}

export type PhysicalRoom = {
  key: string
  roomId: string
  roomType: RoomType
  number: number
  capacity: number
  use: 'private' | 'shared' | 'empty'
  /** Booking holding a private room. */
  reference: string | null
  /** Gender of a shared room. */
  gender: Gender | null
  guests: RoomingGuest[]
}

export type RoomingPlan = {
  rooms: PhysicalRoom[]
  /** Shared guests not yet placed (and private guests the rooms could not take). */
  unplaced: RoomingGuest[]
}

type BookingLike = Pick<Booking, 'reference' | 'status' | 'rooms' | 'passengers' | 'createdAt'>

function guestsOf(tour: Pick<Tour, 'startDate'>, booking: BookingLike): RoomingGuest[] {
  return booking.passengers.flatMap((passenger, index): RoomingGuest[] => {
    const allocation = booking.rooms[passenger.allocationIndex]
    if (!allocation) return []
    return [
      {
        key: guestKey(booking.reference, index),
        reference: booking.reference,
        index,
        firstName: passenger.firstName,
        lastName: passenger.lastName,
        // A shared bed's gender is the allocation's; it decides the room.
        gender: allocation.kind === 'shared' ? allocation.gender : passenger.gender,
        ageGroup: ageGroupOn(passenger.birthDate, tour.startDate),
        roomId: allocation.roomId,
        kind: allocation.kind,
      },
    ]
  })
}

export function roomingPlan(
  tour: Pick<Tour, 'rooms' | 'startDate'>,
  bookings: BookingLike[],
  assignments: RoomingAssignments,
): RoomingPlan {
  const rooms: PhysicalRoom[] = tour.rooms.flatMap((room) =>
    Array.from({ length: room.roomCount }, (_, n) => ({
      key: roomKey(room.id, n + 1),
      roomId: room.id,
      roomType: room.roomType,
      number: n + 1,
      capacity: room.capacity,
      use: 'empty' as PhysicalRoom['use'],
      reference: null,
      gender: null,
      guests: [],
    })),
  )
  const byKey = new Map(rooms.map((room) => [room.key, room]))
  const unplaced: RoomingGuest[] = []
  const active = bookings
    .filter(isActiveBooking)
    .sort(
      (a, b) => a.createdAt.localeCompare(b.createdAt) || a.reference.localeCompare(b.reference),
    )

  // Shared beds first: where staff put them.
  for (const booking of active) {
    for (const guest of guestsOf(tour, booking).filter((entry) => entry.kind === 'shared')) {
      const room = byKey.get(assignments[guest.key] ?? '')
      const fits =
        room !== undefined &&
        room.roomId === guest.roomId &&
        room.use !== 'private' &&
        (room.gender === null || room.gender === guest.gender) &&
        room.guests.length < room.capacity
      if (!fits) {
        unplaced.push(guest)
        continue
      }
      room.use = 'shared'
      room.gender = guest.gender
      room.guests.push(guest)
    }
  }

  // Private rooms: each takes the lowest free room of its type, in booking order.
  for (const booking of active) {
    const guests = guestsOf(tour, booking).filter((entry) => entry.kind === 'private')
    booking.rooms.forEach((allocation, allocationIndex) => {
      if (allocation.kind !== 'private') return
      const own = guests.filter(
        (guest) => booking.passengers[guest.index]?.allocationIndex === allocationIndex,
      )
      const room = rooms.find(
        (entry) => entry.roomId === allocation.roomId && entry.use === 'empty',
      )
      if (!room) {
        unplaced.push(...own)
        return
      }
      room.use = 'private'
      room.reference = booking.reference
      room.guests.push(...own)
    })
  }

  return { rooms, unplaced }
}

/** Beds taken: infants (0–1) sleep with a parent and take none. */
export function bedsUsed(room: Pick<PhysicalRoom, 'guests'>): number {
  return room.guests.filter((guest) => guest.ageGroup !== 'infant').length
}

export type RoomingMoveError = 'not_shared' | 'room_type' | 'private_room' | 'gender' | 'capacity'

/** Where a shared guest sits now (null when unplaced). */
export function roomOf(plan: RoomingPlan, key: string): PhysicalRoom | null {
  return plan.rooms.find((room) => room.guests.some((guest) => guest.key === key)) ?? null
}

export function findGuest(plan: RoomingPlan, key: string): RoomingGuest | undefined {
  return [...plan.rooms.flatMap((room) => room.guests), ...plan.unplaced].find(
    (guest) => guest.key === key,
  )
}

/** Why `guest` cannot go into `room`, or null when it can. */
export function moveError(guest: RoomingGuest, room: PhysicalRoom): RoomingMoveError | null {
  if (guest.kind !== 'shared') return 'not_shared'
  if (room.roomId !== guest.roomId) return 'room_type'
  if (room.use === 'private') return 'private_room'
  const others = room.guests.filter((entry) => entry.key !== guest.key)
  if (others.length > 0 && room.gender !== guest.gender) return 'gender'
  if (others.length >= room.capacity) return 'capacity'
  return null
}

/** New assignments after moving a shared guest into a room (or out, with `null`). */
export function moveGuest(
  plan: RoomingPlan,
  assignments: RoomingAssignments,
  key: string,
  target: string | null,
): { assignments: RoomingAssignments } | { error: RoomingMoveError | 'not_found' } {
  const guest = findGuest(plan, key)
  if (!guest) return { error: 'not_found' }
  if (guest.kind !== 'shared') return { error: 'not_shared' }
  if (target === null) {
    const { [key]: _removed, ...rest } = assignments
    return { assignments: rest }
  }
  const room = plan.rooms.find((entry) => entry.key === target)
  if (!room) return { error: 'not_found' }
  const error = moveError(guest, room)
  return error ? { error } : { assignments: { ...assignments, [key]: target } }
}

/**
 * Places every unplaced shared guest: a booking's guests stay together where they can, rooms
 * already holding their gender fill up first, then empty rooms in order.
 */
export function autoPlace(plan: RoomingPlan, assignments: RoomingAssignments): RoomingAssignments {
  const next = { ...assignments }
  const rooms = plan.rooms.map((room) => ({ ...room, guests: [...room.guests] }))
  const waiting = plan.unplaced.filter((guest) => guest.kind === 'shared')
  const groups = new Map<string, RoomingGuest[]>()
  for (const guest of waiting) {
    const group = `${guest.reference}|${guest.roomId}|${guest.gender}`
    groups.set(group, [...(groups.get(group) ?? []), guest])
  }
  for (const group of groups.values()) {
    for (const guest of group) {
      const candidates = rooms.filter((room) => moveError(guest, room) === null)
      const room =
        candidates.find((entry) =>
          entry.guests.some((other) => other.reference === guest.reference),
        ) ??
        candidates.find((entry) => entry.use === 'shared') ??
        candidates[0]
      if (!room) continue
      room.use = 'shared'
      room.gender = guest.gender
      room.guests.push(guest)
      next[guest.key] = room.key
    }
  }
  return next
}
