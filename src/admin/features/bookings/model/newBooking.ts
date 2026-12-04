import { z } from 'zod'
import { guestsSchema, type GuestDraft, type GuestSlot } from '@/entities/booking'
import { trMobileSchema } from '@/shared/lib/phone'
import { parseMoneyInput } from '@/admin/shared/lib'

/**
 * The phone-booking form: guests with the site's own rules (`guestsSchema`), the contact person
 * and the staff-only discount and note. Messages are keys in `booking` (guests, contact) or
 * `adminBookings` (`new.errors.*`).
 */
export function newBookingSchema(
  slots: GuestSlot[],
  trip: { startDate: string; today: string },
  grossTotal: number,
) {
  const rest = z.object({
    contact: z.object({
      fullName: z.string().trim().min(3, 'contact.errors.required'),
      phone: trMobileSchema('contact.errors.phone'),
      email: z.union([z.literal(''), z.string().trim().email('contact.errors.email')]),
    }),
    discount: z
      .string()
      .refine((value) => !value.trim() || parseMoneyInput(value) !== null, 'new.errors.discount')
      .refine(
        (value) => !value.trim() || (parseMoneyInput(value) ?? 0) <= grossTotal,
        'new.errors.discountTooHigh',
      ),
    note: z.string().max(1000, 'new.errors.note'),
  })
  return z.intersection(guestsSchema(slots, trip), rest)
}

export type NewBookingValues = {
  guests: GuestDraft[]
  contact: { fullName: string; phone: string; email: string }
  discount: string
  note: string
}
