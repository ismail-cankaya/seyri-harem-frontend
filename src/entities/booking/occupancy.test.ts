import { getAvailability } from './availability'
import { occupancyRate, roomUsage, seatBreakdown } from './occupancy'
import { booked, makeTour } from './testing'

describe('seatBreakdown', () => {
  it('splits sold seats by payment stage and agrees with availability', () => {
    const tour = makeTour({ seatCapacity: 12 })
    const bookings = [
      booked([{ kind: 'shared', roomId: 'quad', gender: 'male', adults: 2 }], 'paid'),
      booked(
        [{ kind: 'private', roomId: 'double', adults: 2, children: 0, infants: 1 }],
        'deposit_paid',
      ),
      booked([{ kind: 'shared', roomId: 'quad', gender: 'female', adults: 1 }], 'pending_payment'),
      booked([{ kind: 'shared', roomId: 'quad', gender: 'female', adults: 3 }], 'cancelled'),
    ]
    const result = seatBreakdown(tour, bookings)
    expect(result).toMatchObject({ capacity: 12, paid: 2, deposit: 2, pending: 1, free: 7 })
    expect(result.free).toBe(getAvailability(tour, bookings).seatsFree)
    expect(occupancyRate(result)).toBeCloseTo(5 / 12)
  })
})

describe('roomUsage', () => {
  it('counts private rooms and the rooms shared beds fill, per gender', () => {
    const tour = makeTour()
    const bookings = [
      booked([{ kind: 'shared', roomId: 'quad', gender: 'male', adults: 3 }], 'paid'),
      booked([{ kind: 'shared', roomId: 'quad', gender: 'female', adults: 1 }], 'deposit_paid'),
      booked([{ kind: 'private', roomId: 'double', adults: 2, children: 0, infants: 0 }], 'paid'),
      booked([{ kind: 'shared', roomId: 'quad', gender: 'female', adults: 2 }], 'cancelled'),
    ]
    const usage = roomUsage(tour, getAvailability(tour, bookings))
    // Men and women never share a room: three men fill one quad, one woman takes another.
    expect(usage).toEqual([
      { roomId: 'quad', roomType: 'quad', used: 2, total: 2, sharedBeds: 4 },
      { roomId: 'double', roomType: 'double', used: 1, total: 1, sharedBeds: 0 },
    ])
  })
})
