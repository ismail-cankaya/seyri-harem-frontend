import {
  emptyGuest,
  guestSlots,
  guestsSchema,
  passportNeedsRenewal,
  reconcileGuests,
} from './guests'

const trip = { startDate: '2027-01-05', today: '2026-11-30' }

describe('guest slots', () => {
  it('lists every traveller with the room and age group the selection implies', () => {
    const slots = guestSlots([
      { kind: 'private', roomId: 'double', adults: 2, children: 0, infants: 1 },
      { kind: 'shared', roomId: 'quad', gender: 'female', adults: 1 },
    ])
    expect(slots).toEqual([
      { allocationIndex: 0, ageGroup: 'adult' },
      { allocationIndex: 0, ageGroup: 'adult' },
      { allocationIndex: 0, ageGroup: 'infant' },
      { allocationIndex: 1, ageGroup: 'adult', gender: 'female' },
    ])
  })

  it('keeps typed details when the selection changes', () => {
    const before = [{ ...emptyGuest({ allocationIndex: 0, ageGroup: 'adult' }), firstName: 'Ayşe' }]
    const after = reconcileGuests(before, [
      { allocationIndex: 0, ageGroup: 'adult' },
      { allocationIndex: 1, ageGroup: 'adult', gender: 'male' },
    ])
    expect(after[0].firstName).toBe('Ayşe')
    expect(after[1].gender).toBe('male')
  })
})

describe('guests schema', () => {
  const valid = {
    firstName: 'Ayşe',
    lastName: 'Yılmaz',
    birthDate: '1980-04-12',
    gender: 'female',
    nationality: 'TR',
    passportNumber: 'u1234567',
    passportExpiry: '2030-01-01',
  }

  it('accepts a valid adult and upper-cases the passport number', () => {
    const result = guestsSchema([{ allocationIndex: 0, ageGroup: 'adult' }], trip).safeParse({
      guests: [valid],
    })
    expect(result.success && result.data.guests[0].passportNumber).toBe('U1234567')
  })

  it('checks the age group on the departure date', () => {
    const result = guestsSchema([{ allocationIndex: 0, ageGroup: 'infant' }], trip).safeParse({
      guests: [valid],
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe('guests.errors.ageMismatch')
  })

  it('refuses passports that expire before departure and warns about the six-month rule', () => {
    const result = guestsSchema([{ allocationIndex: 0, ageGroup: 'adult' }], trip).safeParse({
      guests: [{ ...valid, passportExpiry: '2026-12-31' }],
    })
    expect(result.error?.issues[0]?.message).toBe('guests.errors.expired')
    expect(passportNeedsRenewal('2027-03-01', '2027-01-24')).toBe(true)
    expect(passportNeedsRenewal('2027-08-01', '2027-01-24')).toBe(false)
  })
})
