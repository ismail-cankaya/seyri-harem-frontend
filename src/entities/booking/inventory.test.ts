import type { Tour, TourRoom } from '@/entities/tour'
import { getAvailability } from './availability'
import { inventoryIssues, soldInventory } from './inventory'
import type { Booking } from './model'

const room = (id: string, roomCount: number, capacity = 4): TourRoom => ({
  id,
  roomType: capacity === 4 ? 'quad' : 'double',
  capacity,
  roomCount,
  privatePrice: 500_000,
  sharedPrice: 120_000,
  childPrice: 80_000,
  infantPrice: 30_000,
  features: [],
})

const tour: Pick<Tour, 'seatCapacity' | 'roomMode' | 'rooms'> = {
  seatCapacity: 40,
  roomMode: 'selectable',
  rooms: [room('quad', 5), room('double', 4, 2)],
}

// Two private quads (8 guests) and three shared male beds: 3 quads in use, 11 seats.
const bookings: Array<Pick<Booking, 'status' | 'rooms'>> = [
  {
    status: 'paid',
    rooms: [
      { kind: 'private', roomId: 'quad', adults: 4, children: 0, infants: 0 },
      { kind: 'private', roomId: 'quad', adults: 3, children: 1, infants: 1 },
    ],
  },
  {
    status: 'pending_payment',
    rooms: [{ kind: 'shared', roomId: 'quad', gender: 'male', adults: 3 }],
  },
  {
    status: 'cancelled',
    rooms: [{ kind: 'private', roomId: 'double', adults: 2, children: 0, infants: 0 }],
  },
]

const sold = soldInventory(getAvailability(tour, bookings))

describe('tour inventory against what is sold', () => {
  it('counts seats and rooms held by active bookings only', () => {
    expect(sold.seats).toBe(11)
    expect(sold.rooms.quad).toEqual({ rooms: 3, beds: 3 })
    expect(sold.rooms.double).toEqual({ rooms: 0, beds: 0 })
  })

  it('accepts an edit that stays at or above the sold floor', () => {
    const next = { ...tour, seatCapacity: 11, rooms: [room('quad', 3)] }
    expect(inventoryIssues(tour, next, sold)).toEqual([])
  })

  it('refuses seat capacity and room counts below what is sold', () => {
    const next = { ...tour, seatCapacity: 10, rooms: [room('quad', 2), room('double', 0, 2)] }
    expect(inventoryIssues(tour, next, sold)).toEqual([
      { code: 'seats_below_sold', min: 11 },
      { code: 'rooms_below_sold', roomId: 'quad', min: 3 },
    ])
  })

  it('keeps a room type with bookings, its beds and the room mode', () => {
    expect(inventoryIssues(tour, { ...tour, rooms: [room('double', 4, 2)] }, sold)).toEqual([
      { code: 'room_removed', roomId: 'quad' },
    ])
    expect(
      inventoryIssues(tour, { ...tour, rooms: [{ ...room('quad', 5), capacity: 3 }] }, sold),
    ).toContainEqual({ code: 'room_changed', roomId: 'quad' })
    expect(inventoryIssues(tour, { ...tour, roomMode: 'fixed' }, sold)).toEqual([
      { code: 'room_mode_locked' },
    ])
  })
})
