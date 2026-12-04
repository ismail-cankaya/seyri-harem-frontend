import { ageGroupOn, isPassportValidForTrip } from '@/entities/passenger'
import { startingPrice } from '@/entities/tour'
import { allocateFixed, validateAgainstAvailability, validateAllocations } from './allocation'
import { getAvailability, projectAvailability } from './availability'
import { priceBooking } from './pricing'
import { generateReference, isValidReference, REFERENCE_ALPHABET } from './reference'
import { canTransition, statusForPaidAmount } from './status'
import { booked, makeTour } from './testing'

describe('reference codes', () => {
  it('uses the SH- prefix and an unambiguous alphabet', () => {
    const reference = generateReference()
    expect(reference).toMatch(/^SH-[A-Z2-9]{6}$/)
    expect(REFERENCE_ALPHABET).not.toMatch(/[01OIL]/)
    expect(isValidReference(reference)).toBe(true)
  })

  it('accepts lower-case input but rejects ambiguous characters', () => {
    expect(isValidReference('sh-7k4m2q')).toBe(true)
    expect(isValidReference('SH-7K4M0Q')).toBe(false)
    expect(isValidReference('7K4M2Q')).toBe(false)
  })

  it('is deterministic for a given random source', () => {
    expect(generateReference(() => 0)).toBe('SH-AAAAAA')
  })
})

describe('getAvailability', () => {
  it('starts with the smaller of seats and beds', () => {
    const tour = makeTour({ seatCapacity: 40 })
    const availability = getAvailability(tour, [])
    // 2 quads (8 beds) + 1 double (2 beds) = 10 beds, below 40 seats
    expect(availability.remaining).toBe(10)
    expect(availability.status).toBe('limited')
  })

  it('takes a whole room for a private booking', () => {
    const tour = makeTour()
    const availability = getAvailability(tour, [
      booked([{ kind: 'private', roomId: 'quad', adults: 2, children: 0, infants: 0 }]),
    ])
    const quad = availability.rooms[0]
    expect(quad.roomsFree).toBe(1)
    expect(quad.bedsFree).toBe(4)
    expect(availability.seatsUsed).toBe(2)
  })

  it('fills shared rooms per gender', () => {
    const tour = makeTour()
    const availability = getAvailability(tour, [
      booked([{ kind: 'shared', roomId: 'quad', gender: 'male', adults: 3 }]),
      booked([{ kind: 'shared', roomId: 'quad', gender: 'female', adults: 1 }]),
    ])
    const quad = availability.rooms[0]
    expect(quad.sharedRoomsUsed).toBe(2)
    expect(quad.roomsFree).toBe(0)
    expect(quad.sharedBedsFree).toEqual({ male: 1, female: 3 })
  })

  it('ignores cancelled and expired bookings and does not seat infants', () => {
    const tour = makeTour()
    const availability = getAvailability(tour, [
      booked([{ kind: 'private', roomId: 'double', adults: 2, children: 0, infants: 1 }]),
      booked(
        [{ kind: 'private', roomId: 'quad', adults: 4, children: 0, infants: 0 }],
        'cancelled',
      ),
      booked([{ kind: 'private', roomId: 'quad', adults: 4, children: 0, infants: 0 }], 'expired'),
    ])
    expect(availability.seatsUsed).toBe(2)
    expect(availability.rooms[0].roomsFree).toBe(2)
  })

  it('reports a full tour when seats run out', () => {
    const tour = makeTour({ seatCapacity: 4 })
    const availability = getAvailability(tour, [
      booked([{ kind: 'private', roomId: 'quad', adults: 4, children: 0, infants: 0 }]),
    ])
    expect(availability.status).toBe('full')
    expect(availability.remaining).toBe(0)
  })
})

describe('validateAllocations', () => {
  const tour = makeTour()

  it('accepts a valid mixed selection', () => {
    expect(
      validateAllocations(
        tour,
        [],
        [
          { kind: 'private', roomId: 'double', adults: 2, children: 0, infants: 1 },
          { kind: 'shared', roomId: 'quad', gender: 'female', adults: 2 },
        ],
      ),
    ).toEqual([])
  })

  it('rejects more guests than the room holds', () => {
    expect(
      validateAllocations(
        tour,
        [],
        [{ kind: 'private', roomId: 'double', adults: 2, children: 1, infants: 0 }],
      ),
    ).toContainEqual({ code: 'roomCapacity', index: 0 })
  })

  it('requires an adult for every infant and at least one adult per booking', () => {
    expect(
      validateAllocations(
        tour,
        [],
        [{ kind: 'private', roomId: 'double', adults: 1, children: 0, infants: 2 }],
      ),
    ).toContainEqual({ code: 'infantWithoutAdult', index: 0 })
    expect(
      validateAllocations(
        tour,
        [],
        [{ kind: 'private', roomId: 'quad', adults: 0, children: 2, infants: 0 }],
      ),
    ).toContainEqual({ code: 'noAdult' })
  })

  it('refuses shared beds where the room type is not sold per bed', () => {
    expect(
      validateAllocations(
        tour,
        [],
        [{ kind: 'shared', roomId: 'double', gender: 'male', adults: 1 }],
      ),
    ).toContainEqual({ code: 'sharedNotOffered', index: 0 })
  })

  it('refuses a selection that would overbook rooms', () => {
    const existing = [
      booked([{ kind: 'private', roomId: 'quad', adults: 4, children: 0, infants: 0 }]),
      booked([{ kind: 'shared', roomId: 'quad', gender: 'male', adults: 1 }]),
    ]
    // The second quad is taken by a shared male bed, so no private quad is left.
    expect(
      validateAllocations(tour, existing, [
        { kind: 'private', roomId: 'quad', adults: 2, children: 0, infants: 0 },
      ]),
    ).toEqual([{ code: 'unavailable' }])
    // ...but another man can still take a bed in that shared room.
    expect(
      validateAllocations(tour, existing, [
        { kind: 'shared', roomId: 'quad', gender: 'male', adults: 3 },
      ]),
    ).toEqual([])
    expect(
      validateAllocations(tour, existing, [
        { kind: 'shared', roomId: 'quad', gender: 'female', adults: 1 },
      ]),
    ).toEqual([{ code: 'unavailable' }])
  })
})

describe('fixed packages', () => {
  const premium = makeTour({ roomMode: 'fixed' }, [
    {
      id: 'premium-double',
      roomType: 'double',
      capacity: 2,
      roomCount: 5,
      privatePrice: null,
      sharedPrice: 240000,
    },
  ])

  it('splits a party into private rooms of the package type', () => {
    expect(allocateFixed(premium, { adults: 3, children: 0, infants: 1 })).toEqual([
      { kind: 'private', roomId: 'premium-double', adults: 2, children: 0, infants: 1 },
      { kind: 'private', roomId: 'premium-double', adults: 1, children: 0, infants: 0 },
    ])
  })

  it('prices fixed packages per person and refuses shared beds', () => {
    const rooms = allocateFixed(premium, { adults: 2, children: 0, infants: 0 })
    expect(priceBooking(premium, rooms).total).toBe(480000)
    expect(
      validateAllocations(
        premium,
        [],
        [{ kind: 'shared', roomId: 'premium-double', gender: 'male', adults: 1 }],
      ),
    ).toContainEqual({ code: 'modeMismatch', index: 0 })
  })
})

describe('priceBooking', () => {
  it('prices rooms, beds, infants and extras with deposit and installments', () => {
    const tour = makeTour()
    const price = priceBooking(
      tour,
      [
        { kind: 'private', roomId: 'double', adults: 2, children: 0, infants: 1 },
        { kind: 'shared', roomId: 'quad', gender: 'female', adults: 1 },
      ],
      [
        { extraId: 'taif', quantity: 3 },
        { extraId: 'vip', quantity: 1 },
      ],
    )
    // 3.400 + 1.300 + 300 + 3×60 + 250 = 5.430 $
    expect(price.total).toBe(543000)
    expect(price.deposit).toBe(271500)
    expect(price.installments).toEqual([90500, 90500, 90500])
    expect(price.deposit + price.installments.reduce((a, b) => a + b, 0)).toBe(price.total)
  })

  it('lets the last installment absorb rounding', () => {
    const tour = makeTour({ depositRate: 0.5, installmentCount: 3 })
    const price = priceBooking(
      tour,
      [{ kind: 'shared', roomId: 'quad', gender: 'male', adults: 1 }],
      [{ extraId: 'taif', quantity: 1 }],
    )
    // 1.360 $ → deposit 680, balance 680 → 226,66 + 226,66 + 226,68
    expect(price.installments).toEqual([22666, 22666, 22668])
  })

  it('takes a staff discount off the total before the deposit is split', () => {
    const tour = makeTour({ depositRate: 0.5, installmentCount: 2 })
    const rooms = [{ kind: 'shared' as const, roomId: 'quad', gender: 'male' as const, adults: 1 }]
    const full = priceBooking(tour, rooms)
    const price = priceBooking(tour, rooms, [], 30000)
    expect(price.total).toBe(full.total - 30000)
    expect(price.lines.at(-1)).toEqual({
      kind: 'discount',
      refId: 'discount',
      quantity: 1,
      unitPrice: -30000,
      total: -30000,
    })
    expect(price.deposit).toBe(price.total / 2)
    // Never below zero.
    expect(priceBooking(tour, rooms, [], full.total * 2).total).toBe(0)
  })

  it('reports the lowest per-person starting price', () => {
    expect(startingPrice(makeTour())).toBe(130000)
  })
})

describe('booking status', () => {
  it('only allows defined transitions', () => {
    expect(canTransition('pending_payment', 'deposit_paid')).toBe(true)
    expect(canTransition('paid', 'pending_payment')).toBe(false)
    expect(canTransition('cancelled', 'paid')).toBe(false)
  })

  it('derives status from the amount paid', () => {
    expect(statusForPaidAmount(0, 1000, 500)).toBe('pending_payment')
    expect(statusForPaidAmount(500, 1000, 500)).toBe('deposit_paid')
    expect(statusForPaidAmount(1000, 1000, 500)).toBe('paid')
  })
})

describe('passengers', () => {
  it('classifies age on the departure date', () => {
    expect(ageGroupOn('2025-06-01', '2027-01-05')).toBe('infant')
    expect(ageGroupOn('2020-01-01', '2027-01-05')).toBe('child')
    expect(ageGroupOn('2014-01-05', '2027-01-05')).toBe('adult')
  })

  it('requires a passport valid six months after return', () => {
    expect(isPassportValidForTrip('2027-07-24', '2027-01-24')).toBe(true)
    expect(isPassportValidForTrip('2027-07-23', '2027-01-24')).toBe(false)
  })
})

describe('projectAvailability (browser-side validation)', () => {
  const tour = makeTour()
  const existing = [
    booked([{ kind: 'private', roomId: 'quad', adults: 3, children: 0, infants: 0 }]),
    booked([{ kind: 'shared', roomId: 'quad', gender: 'male', adults: 2 }]),
  ]
  const current = getAvailability(tour, existing)

  it('matches the server-side calculation for the same selection', () => {
    const selection = [
      { kind: 'shared' as const, roomId: 'quad', gender: 'male' as const, adults: 2 },
    ]
    const projected = projectAvailability(tour, current, selection)
    const actual = getAvailability(tour, [...existing, booked(selection)])
    expect(projected.rooms).toEqual(actual.rooms)
    expect(projected.seatsUsed).toBe(actual.seatsUsed)
  })

  it('flags a selection that no longer fits', () => {
    expect(
      validateAgainstAvailability(tour, current, [
        { kind: 'private', roomId: 'quad', adults: 2, children: 0, infants: 0 },
      ]),
    ).toEqual([{ code: 'unavailable' }])
    expect(
      validateAgainstAvailability(tour, current, [
        { kind: 'shared', roomId: 'quad', gender: 'male', adults: 2 },
      ]),
    ).toEqual([])
  })
})
