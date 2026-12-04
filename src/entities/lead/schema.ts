import { z } from 'zod'
import { trMobileSchema } from '@/shared/lib/phone'

/**
 * Fields every lead form shares. Messages are keys in the `leads` namespace; forms extend this
 * object with their own fields.
 */
export const leadBaseSchema = z.object({
  fullName: z.string().trim().min(3, 'errors.fullName'),
  phone: trMobileSchema('errors.phone'),
  consent: z.boolean().refine((value) => value, 'errors.consent'),
})

/** Optional month (`YYYY-MM`) and package selects: "" means no preference. */
export const tripPreferenceSchema = {
  month: z
    .string()
    .regex(/^(\d{4}-\d{2})?$/)
    .transform((value) => value || undefined),
  packageTier: z
    .enum(['', 'economy', 'comfort', 'premium'])
    .transform((value) => value || undefined),
}

export const optionalEmail = z
  .string()
  .trim()
  .refine((value) => value === '' || z.email().safeParse(value).success, 'errors.email')
  .transform((value) => value || undefined)
