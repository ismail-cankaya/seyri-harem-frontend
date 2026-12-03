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

export const optionalEmail = z
  .string()
  .trim()
  .refine((value) => value === '' || z.email().safeParse(value).success, 'errors.email')
  .transform((value) => value || undefined)
