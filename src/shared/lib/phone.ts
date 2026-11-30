import { z } from 'zod'

/**
 * Turkish mobile numbers in any common spelling (0505 769 07 51, 505 769 0751, +90 505…)
 * normalised to E.164 (+905057690751). Returns null when it is not a TR mobile number.
 */
export function normalizeTrMobile(input: string): string | null {
  let digits = input.replace(/\D/g, '')
  if (digits.startsWith('90') && digits.length === 12) digits = digits.slice(2)
  if (digits.startsWith('0') && digits.length === 11) digits = digits.slice(1)
  return /^5\d{9}$/.test(digits) ? `+90${digits}` : null
}

/** "+905057690751" → "0505 769 07 51" */
export function formatTrMobile(e164: string): string {
  const digits = e164.replace(/\D/g, '').slice(-10)
  return `0${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`
}

/** Zod field: accepts any spelling, outputs E.164. The message is an i18n key. */
export function trMobileSchema(message: string) {
  return z
    .string()
    .trim()
    .refine((value) => normalizeTrMobile(value) !== null, { message })
    .transform((value) => normalizeTrMobile(value) as string)
}
