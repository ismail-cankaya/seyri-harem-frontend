import { z } from 'zod'
import { trMobileSchema } from '@/shared/lib/phone'

/** Messages are i18n keys in the `booking` namespace. */
export function contactSchema(signedIn: boolean) {
  return z
    .object({
      fullName: z.string().trim().min(3, 'contact.errors.required'),
      phone: trMobileSchema('contact.errors.phone'),
      email: z.union([z.literal(''), z.string().trim().email('contact.errors.email')]),
      createAccount: z.boolean(),
      password: z.string(),
      dataProtection: z.boolean().refine((value) => value, 'contact.errors.consent'),
      distanceSales: z.boolean().refine((value) => value, 'contact.errors.consent'),
    })
    .superRefine((values, context) => {
      if (signedIn || !values.createAccount) return
      if (!values.email) {
        context.addIssue({
          code: 'custom',
          path: ['email'],
          message: 'contact.errors.emailForAccount',
        })
      }
      if (values.password.length < 8) {
        context.addIssue({ code: 'custom', path: ['password'], message: 'contact.errors.password' })
      }
    })
}

export type ContactInput = z.input<ReturnType<typeof contactSchema>>
export type ContactValues = z.output<ReturnType<typeof contactSchema>>
