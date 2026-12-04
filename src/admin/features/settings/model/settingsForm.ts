import { z } from 'zod'
import {
  HOLD_HOURS_MAX,
  HOLD_HOURS_MIN,
  phoneToE164,
  type SettingsInput,
  type SiteSettings,
} from '@/entities/content'
import type { SocialNetwork } from '@/shared/config/site'
import { formatTrMobile } from '@/shared/lib/phone'

/** Error messages are keys of the `adminSettings` namespace. */
const required = z.string().trim().min(1, 'errors.required')
const phone = required.refine((value) => phoneToE164(value) !== null, 'errors.phone')
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'errors.time')
const optionalUrl = z
  .string()
  .trim()
  .refine((value) => value === '' || /^https:\/\/\S+$/.test(value), 'errors.url')

export const SOCIAL_NETWORKS: SocialNetwork[] = ['instagram', 'tiktok', 'youtube', 'facebook']
export const HOLD_PRESETS = [24, 48, 72]

export const settingsSchema = z.object({
  phone,
  whatsapp: phone,
  email: z.string().trim().email('errors.email'),
  street: required,
  district: required,
  city: required,
  opens: time,
  closes: time,
  instagram: optionalUrl,
  tiktok: optionalUrl,
  youtube: optionalUrl,
  facebook: optionalUrl,
  tursab: z.string().trim(),
  holdHours: z
    .string()
    .trim()
    .regex(/^\d+$/, 'errors.holdHours')
    .refine((value) => {
      const hours = Number(value)
      return hours >= HOLD_HOURS_MIN && hours <= HOLD_HOURS_MAX
    }, 'errors.holdHours'),
})

export type SettingsFormValues = z.input<typeof settingsSchema>

export function settingsValues(settings: SiteSettings): SettingsFormValues {
  const { contact } = settings
  return {
    phone: contact.phone.display,
    // Stored in E.164; shown the way people write it.
    whatsapp: formatTrMobile(contact.whatsapp.e164),
    email: contact.email,
    street: contact.address.street,
    district: contact.address.district,
    city: contact.address.city,
    opens: contact.hours.opens,
    closes: contact.hours.closes,
    instagram: contact.social.instagram ?? '',
    tiktok: contact.social.tiktok ?? '',
    youtube: contact.social.youtube ?? '',
    facebook: contact.social.facebook ?? '',
    tursab: contact.tursabNumber ?? '',
    holdHours: String(settings.holdHours),
  }
}

export function settingsInput(
  values: z.output<typeof settingsSchema>,
  current: SiteSettings,
): SettingsInput {
  const social = (value: string) => value || null
  return {
    contact: {
      phone: { display: values.phone, e164: phoneToE164(values.phone)! },
      whatsapp: { e164: phoneToE164(values.whatsapp)! },
      email: values.email.toLowerCase(),
      address: { street: values.street, district: values.district, city: values.city },
      hours: { opens: values.opens, closes: values.closes },
      social: {
        instagram: social(values.instagram),
        tiktok: social(values.tiktok),
        youtube: social(values.youtube),
        facebook: social(values.facebook),
      },
      tursabNumber: values.tursab || null,
    },
    holdHours: Number(values.holdHours),
    paymentMethods: current.paymentMethods,
  }
}

export const inviteSchema = z.object({
  fullName: required,
  email: z.string().trim().email('errors.email'),
  phone,
  role: z.enum(['staff', 'admin']),
})

export type InviteFormValues = z.input<typeof inviteSchema>
