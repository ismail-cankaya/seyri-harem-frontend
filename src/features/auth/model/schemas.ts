import { z } from 'zod'
import { trMobileSchema } from '@/shared/lib/phone'

/** Error messages are i18n keys in the `auth` namespace. */
const email = z.string().trim().min(1, 'errors.required').email('errors.email')
const password = z.string().min(8, 'errors.passwordShort')

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'errors.required'),
})
export type LoginValues = z.input<typeof loginSchema>

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(3, 'errors.required'),
    email,
    phone: trMobileSchema('errors.phone'),
    password,
    passwordConfirm: z.string(),
    consent: z.boolean().refine((value) => value, 'errors.consent'),
  })
  .refine((values) => values.password === values.passwordConfirm, {
    path: ['passwordConfirm'],
    message: 'errors.passwordMismatch',
  })
export type RegisterInputValues = z.input<typeof registerSchema>
export type RegisterOutputValues = z.output<typeof registerSchema>

export const forgotSchema = z.object({ email })
export type ForgotValues = z.input<typeof forgotSchema>
