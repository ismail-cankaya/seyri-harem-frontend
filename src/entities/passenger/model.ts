import { addMonths, ageOn, type ISODate } from '@/shared/lib/date'

export type Gender = 'male' | 'female'
export type AgeGroup = 'adult' | 'child' | 'infant'

export type Passenger = {
  firstName: string
  lastName: string
  birthDate: ISODate
  gender: Gender
  nationality: string
  passportNumber: string
  passportExpiry: ISODate
  /** Index of the room allocation this guest sleeps in. */
  allocationIndex: number
}

/** Infant 0–1, child 2–11, adult 12+ on the departure date. */
export function ageGroupOn(birthDate: ISODate, departureDate: ISODate): AgeGroup {
  const age = ageOn(birthDate, departureDate)
  if (age < 2) return 'infant'
  if (age < 12) return 'child'
  return 'adult'
}

/** Saudi entry requires a passport valid for six months after return. */
export const PASSPORT_VALIDITY_MONTHS = 6

export function passportValidUntilRequired(returnDate: ISODate): ISODate {
  return addMonths(returnDate, PASSPORT_VALIDITY_MONTHS)
}

export function isPassportValidForTrip(passportExpiry: ISODate, returnDate: ISODate): boolean {
  return passportExpiry >= passportValidUntilRequired(returnDate)
}
