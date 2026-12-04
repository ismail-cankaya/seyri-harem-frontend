import type { SiteContact } from '@/shared/config/site'
import type { PaymentMethods, SiteSettings } from './model'

/** What staff save on the settings screen; the campaign strip has its own endpoint. */
export type SettingsInput = Pick<SiteSettings, 'contact' | 'holdHours' | 'paymentMethods'>

/**
 * Hold time limits (ADR-0003): long enough to arrange a transfer over a weekend, short enough
 * that unpaid bookings do not block a tour for a week.
 */
export const HOLD_HOURS_MIN = 6
export const HOLD_HOURS_MAX = 168

/** Payment ways that work today. The rest are shown as "coming soon" and cannot be switched on. */
export const AVAILABLE_PAYMENT_METHODS: Array<keyof PaymentMethods> = ['whatsapp']

/**
 * A Turkish phone number as people write it ("0505 769 07 51", "+90 216 …") in E.164, or null.
 * Landlines are allowed: the office line need not be a mobile.
 */
export function phoneToE164(text: string): string | null {
  let digits = text.replace(/\D/g, '')
  if (digits.startsWith('90') && digits.length === 12) digits = digits.slice(2)
  else if (digits.startsWith('0') && digits.length === 11) digits = digits.slice(1)
  return /^[2-5]\d{9}$/.test(digits) ? `+90${digits}` : null
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Field paths of the settings that are not valid; the panel and the API check the same rules. */
export function settingsIssues(input: SettingsInput): string[] {
  const issues: string[] = []
  const { contact } = input
  const filled = (path: string, value: string) => {
    if (!value.trim()) issues.push(path)
  }
  filled('contact.phone.display', contact.phone.display)
  if (phoneToE164(contact.phone.display) !== contact.phone.e164) issues.push('contact.phone.e164')
  if (!/^\+90[2-5]\d{9}$/.test(contact.whatsapp.e164)) issues.push('contact.whatsapp.e164')
  if (!EMAIL.test(contact.email.trim())) issues.push('contact.email')
  filled('contact.address.street', contact.address.street)
  filled('contact.address.district', contact.address.district)
  filled('contact.address.city', contact.address.city)
  if (!TIME.test(contact.hours.opens)) issues.push('contact.hours.opens')
  if (!TIME.test(contact.hours.closes)) issues.push('contact.hours.closes')
  for (const [network, url] of Object.entries(contact.social) as Array<
    [keyof SiteContact['social'], string | null]
  >) {
    if (url !== null && !/^https:\/\/\S+$/.test(url)) issues.push(`contact.social.${network}`)
  }
  if (
    !Number.isInteger(input.holdHours) ||
    input.holdHours < HOLD_HOURS_MIN ||
    input.holdHours > HOLD_HOURS_MAX
  ) {
    issues.push('holdHours')
  }
  for (const [method, on] of Object.entries(input.paymentMethods) as Array<
    [keyof PaymentMethods, boolean]
  >) {
    if (on && !AVAILABLE_PAYMENT_METHODS.includes(method)) issues.push(`paymentMethods.${method}`)
  }
  if (!input.paymentMethods.whatsapp) issues.push('paymentMethods.whatsapp')
  return issues
}
