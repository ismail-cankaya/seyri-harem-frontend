import { z } from 'zod'
import type { RoomAllocation } from '@/entities/booking'
import {
  ageGroupOn,
  isPassportValidForTrip,
  type AgeGroup,
  type Gender,
  type Passenger,
} from '@/entities/passenger'

/** One traveller to describe: which room they sleep in and what the selection implies. */
export type GuestSlot = {
  allocationIndex: number
  ageGroup: AgeGroup
  /** Shared beds fix the gender. */
  gender?: Gender
}

export function guestSlots(rooms: RoomAllocation[]): GuestSlot[] {
  return rooms.flatMap((allocation, allocationIndex): GuestSlot[] => {
    if (allocation.kind === 'shared') {
      return Array.from({ length: allocation.adults }, () => ({
        allocationIndex,
        ageGroup: 'adult' as const,
        gender: allocation.gender,
      }))
    }
    return [
      ...Array.from({ length: allocation.adults }, () => ({
        allocationIndex,
        ageGroup: 'adult' as const,
      })),
      ...Array.from({ length: allocation.children }, () => ({
        allocationIndex,
        ageGroup: 'child' as const,
      })),
      ...Array.from({ length: allocation.infants }, () => ({
        allocationIndex,
        ageGroup: 'infant' as const,
      })),
    ]
  })
}

export type GuestDraft = {
  firstName: string
  lastName: string
  birthDate: string
  gender: Gender | ''
  nationality: string
  passportNumber: string
  passportExpiry: string
}

export function emptyGuest(slot: GuestSlot): GuestDraft {
  return {
    firstName: '',
    lastName: '',
    birthDate: '',
    gender: slot.gender ?? '',
    nationality: 'TR',
    passportNumber: '',
    passportExpiry: '',
  }
}

/** Keeps what was typed when the room selection changes; new slots start empty. */
export function reconcileGuests(previous: GuestDraft[], slots: GuestSlot[]): GuestDraft[] {
  return slots.map((slot, index) => {
    const existing = previous[index]
    if (!existing) return emptyGuest(slot)
    return slot.gender ? { ...existing, gender: slot.gender } : existing
  })
}

const isoDate = /^\d{4}-\d{2}-\d{2}$/

/**
 * Guest form schema for a given selection and trip. Messages are i18n keys in the `booking`
 * namespace; `ageMismatch` carries the expected group in `params`.
 */
export function guestsSchema(slots: GuestSlot[], trip: { startDate: string; today: string }) {
  const guest = z.object({
    firstName: z.string().trim().min(2, 'guests.errors.name'),
    lastName: z.string().trim().min(2, 'guests.errors.name'),
    birthDate: z.string().regex(isoDate, 'guests.errors.date'),
    gender: z.enum(['male', 'female'], { message: 'guests.errors.required' }),
    nationality: z.string().min(2, 'guests.errors.required'),
    passportNumber: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9]{6,12}$/, 'guests.errors.passport'),
    passportExpiry: z.string().regex(isoDate, 'guests.errors.date'),
  })

  return z.object({ guests: z.array(guest) }).superRefine(({ guests }, context) => {
    guests.forEach((value, index) => {
      const slot = slots[index]
      if (!slot) return
      if (isoDate.test(value.birthDate)) {
        if (value.birthDate > trip.today) {
          context.addIssue({
            code: 'custom',
            path: ['guests', index, 'birthDate'],
            message: 'guests.errors.future',
          })
        } else if (ageGroupOn(value.birthDate, trip.startDate) !== slot.ageGroup) {
          context.addIssue({
            code: 'custom',
            path: ['guests', index, 'birthDate'],
            message: 'guests.errors.ageMismatch',
            params: { group: slot.ageGroup },
          })
        }
      }
      if (isoDate.test(value.passportExpiry) && value.passportExpiry <= trip.startDate) {
        context.addIssue({
          code: 'custom',
          path: ['guests', index, 'passportExpiry'],
          message: 'guests.errors.expired',
        })
      }
    })
  })
}

/** Passports valid on departure but not six months after return: warn, do not block. */
export function passportNeedsRenewal(expiry: string, returnDate: string): boolean {
  return isoDate.test(expiry) && !isPassportValidForTrip(expiry, returnDate)
}

export function toPassengers(guests: GuestDraft[], slots: GuestSlot[]): Passenger[] {
  return guests.map((guest, index) => ({
    firstName: guest.firstName.trim(),
    lastName: guest.lastName.trim(),
    birthDate: guest.birthDate,
    gender: guest.gender as Gender,
    nationality: guest.nationality,
    passportNumber: guest.passportNumber.trim().toUpperCase(),
    passportExpiry: guest.passportExpiry,
    allocationIndex: slots[index]?.allocationIndex ?? 0,
  }))
}
