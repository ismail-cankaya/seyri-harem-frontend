import { getAvailability } from './availability'
import { occupancyRate, seatBreakdown } from './occupancy'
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
