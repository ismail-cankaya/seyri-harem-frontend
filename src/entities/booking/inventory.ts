import type { Tour } from '@/entities/tour'
import type { TourAvailability } from './availability'

/** What a tour has already sold: the floor any edit of its inventory must stay above. */
export type SoldInventory = {
  /** Seats taken by active bookings. */
  seats: number
  /** Per room type id: rooms in use (private + the rooms shared beds fill) and beds sold. */
  rooms: Record<string, { rooms: number; beds: number }>
}

export function soldInventory(availability: Pick<TourAvailability, 'seatsUsed' | 'rooms'>) {
  const rooms: SoldInventory['rooms'] = {}
  for (const room of availability.rooms) {
    rooms[room.roomId] = {
      rooms: room.privateRoomsUsed + room.sharedRoomsUsed,
      beds: room.sharedBeds.male + room.sharedBeds.female,
    }
  }
  return { seats: availability.seatsUsed, rooms } satisfies SoldInventory
}

/** A room type that holds bookings: it stays, with the same type and beds per room. */
export function roomInUse(sold: SoldInventory, roomId: string): boolean {
  const room = sold.rooms[roomId]
  return room !== undefined && (room.rooms > 0 || room.beds > 0)
}

export type InventoryIssue =
  | { code: 'seats_below_sold'; min: number }
  | { code: 'rooms_below_sold'; roomId: string; min: number }
  | { code: 'room_removed'; roomId: string }
  | { code: 'room_changed'; roomId: string }
  | { code: 'room_mode_locked' }

/**
 * ADR-0005: an edit may never leave sold places without a seat or a room. Seat capacity and
 * room counts stay at or above what is sold; a room type with bookings keeps its type and beds;
 * the room mode is fixed once anything is sold. The panel shows these limits on the form and
 * the API refuses the same edit.
 */
export function inventoryIssues(
  previous: Pick<Tour, 'roomMode' | 'rooms'>,
  next: Pick<Tour, 'seatCapacity' | 'roomMode' | 'rooms'>,
  sold: SoldInventory,
): InventoryIssue[] {
  const issues: InventoryIssue[] = []
  if (next.seatCapacity < sold.seats) issues.push({ code: 'seats_below_sold', min: sold.seats })
  if (sold.seats > 0 && next.roomMode !== previous.roomMode) {
    issues.push({ code: 'room_mode_locked' })
  }
  for (const before of previous.rooms) {
    if (!roomInUse(sold, before.id)) continue
    const after = next.rooms.find((room) => room.id === before.id)
    if (!after) {
      issues.push({ code: 'room_removed', roomId: before.id })
      continue
    }
    if (after.roomType !== before.roomType || after.capacity !== before.capacity) {
      issues.push({ code: 'room_changed', roomId: before.id })
    }
    const min = sold.rooms[before.id]?.rooms ?? 0
    if (after.roomCount < min) issues.push({ code: 'rooms_below_sold', roomId: before.id, min })
  }
  return issues
}
