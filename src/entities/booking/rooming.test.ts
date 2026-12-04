import type { Passenger } from '@/entities/passenger'
import type { Tour, TourRoom } from '@/entities/tour'
import type { Booking, RoomAllocation } from './model'
import { autoPlace, guestKey, moveGuest, roomingPlan, roomKey, roomOf } from './rooming'

const quad: TourRoom = {
  id: 'quad',
  roomType: 'quad',
  capacity: 4,
  roomCount: 3,
  privatePrice: 500_000,
  sharedPrice: 120_000,
  childPrice: 80_000,
  infantPrice: 30_000,
  features: [],
}
const tour: Pick<Tour, 'rooms' | 'startDate'> = { rooms: [quad], startDate: '2027-01-05' }

const passenger = (gender: Passenger['gender'], allocationIndex = 0): Passenger => ({
  firstName: gender === 'male' ? 'Ahmet' : 'Ayşe',
  lastName: 'Yılmaz',
  birthDate: '1970-01-01',
  gender,
  nationality: 'TR',
  passportNumber: 'U1234567',
  passportExpiry: '2032-01-01',
  allocationIndex,
})

const booking = (
  reference: string,
  rooms: RoomAllocation[],
  passengers: Passenger[],
  createdAt = '2026-10-01T10:00:00Z',
): Pick<Booking, 'reference' | 'status' | 'rooms' | 'passengers' | 'createdAt'> => ({
  reference,
  status: 'paid',
  rooms,
  passengers,
  createdAt,
})

const shared = (gender: 'male' | 'female', adults: number): RoomAllocation => ({
  kind: 'shared',
  roomId: 'quad',
  gender,
  adults,
})

const bookings = [
  booking(
    'SH-PRIV01',
    [{ kind: 'private', roomId: 'quad', adults: 2, children: 0, infants: 0 }],
    [passenger('male'), passenger('female')],
  ),
  booking(
    'SH-MEN001',
    [shared('male', 3)],
    [passenger('male'), passenger('male'), passenger('male')],
  ),
  booking('SH-WOMEN1', [shared('female', 2)], [passenger('female'), passenger('female')]),
]

describe('rooming plan', () => {
  it('seats private rooms with their booking and leaves shared beds for staff', () => {
    const plan = roomingPlan(tour, bookings, {})
    expect(plan.rooms[0]).toMatchObject({ key: 'quad#1', use: 'private', reference: 'SH-PRIV01' })
    expect(plan.rooms[0]!.guests).toHaveLength(2)
    expect(plan.unplaced.map((guest) => guest.key)).toEqual([
      'SH-MEN001:0',
      'SH-MEN001:1',
      'SH-MEN001:2',
      'SH-WOMEN1:0',
      'SH-WOMEN1:1',
    ])
  })

  it('places shared guests one gender per room and never past capacity', () => {
    let assignments = {}
    let plan = roomingPlan(tour, bookings, assignments)
    const place = (key: string, room: string) => {
      const result = moveGuest(plan, assignments, key, room)
      if ('assignments' in result) {
        assignments = result.assignments
        plan = roomingPlan(tour, bookings, assignments)
      }
      return result
    }

    expect(place(guestKey('SH-MEN001', 0), roomKey('quad', 2))).toHaveProperty('assignments')
    expect(place(guestKey('SH-WOMEN1', 0), roomKey('quad', 2))).toEqual({ error: 'gender' })
    expect(place(guestKey('SH-WOMEN1', 0), roomKey('quad', 1))).toEqual({ error: 'private_room' })
    expect(place(guestKey('SH-PRIV01', 0), roomKey('quad', 3))).toEqual({ error: 'not_shared' })

    place(guestKey('SH-MEN001', 1), roomKey('quad', 2))
    place(guestKey('SH-MEN001', 2), roomKey('quad', 2))
    expect(roomOf(plan, guestKey('SH-MEN001', 2))?.key).toBe('quad#2')

    // A fourth man fits; a fifth would not. Only three are booked, so fill with a new booking.
    const crowded = [
      ...bookings,
      booking(
        'SH-MEN002',
        [shared('male', 2)],
        [passenger('male'), passenger('male')],
        '2026-10-02T00:00:00Z',
      ),
    ]
    let crowdedPlan = roomingPlan(tour, crowded, assignments)
    const first = moveGuest(crowdedPlan, assignments, guestKey('SH-MEN002', 0), 'quad#2')
    expect(first).toHaveProperty('assignments')
    crowdedPlan = roomingPlan(tour, crowded, 'assignments' in first ? first.assignments : {})
    expect(
      moveGuest(
        crowdedPlan,
        'assignments' in first ? first.assignments : {},
        guestKey('SH-MEN002', 1),
        'quad#2',
      ),
    ).toEqual({ error: 'capacity' })

    // Taking a guest out puts them back in the waiting list.
    const out = moveGuest(plan, assignments, guestKey('SH-MEN001', 0), null)
    expect(
      roomingPlan(tour, bookings, 'assignments' in out ? out.assignments : {}).unplaced.map(
        (guest) => guest.key,
      ),
    ).toContain('SH-MEN001:0')
  })

  it('auto-places a booking together, one gender per room', () => {
    const plan = roomingPlan(tour, bookings, autoPlace(roomingPlan(tour, bookings, {}), {}))
    expect(plan.unplaced).toEqual([])
    expect(plan.rooms[1]).toMatchObject({ use: 'shared', gender: 'male' })
    expect(plan.rooms[1]!.guests.map((guest) => guest.reference)).toEqual([
      'SH-MEN001',
      'SH-MEN001',
      'SH-MEN001',
    ])
    expect(plan.rooms[2]).toMatchObject({ use: 'shared', gender: 'female' })
  })

  it('ignores placements of cancelled bookings', () => {
    const cancelled = bookings.map((entry) =>
      entry.reference === 'SH-MEN001' ? { ...entry, status: 'cancelled' as const } : entry,
    )
    const plan = roomingPlan(tour, cancelled, { 'SH-MEN001:0': 'quad#2' })
    expect(plan.rooms[1]).toMatchObject({ use: 'empty', guests: [] })
  })
})
