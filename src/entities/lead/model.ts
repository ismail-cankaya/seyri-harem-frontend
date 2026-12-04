import { REFERENCE_ALPHABET } from '@/entities/booking'
import type { PackageTier } from '@/entities/tour'

/**
 * Requests left on the site without a booking (phase 4). The admin panel lists them under
 * "Talepler" and calls the visitor back (phase 5).
 */
export const LEAD_KINDS = ['callback', 'quote', 'contact', 'notifyDates', 'group'] as const
export type LeadKind = (typeof LEAD_KINDS)[number]

export type LeadStatus = 'new' | 'contacted' | 'closed'

export const PREFERRED_TIMES = ['any', 'morning', 'afternoon', 'evening'] as const
export type PreferredTime = (typeof PREFERRED_TIMES)[number]

export type LeadInput = {
  kind: LeadKind
  fullName: string
  /** E.164, normalised by the form. */
  phone: string
  email?: string
  preferredTime?: PreferredTime
  /** The tour the visitor was looking at (quote, notifyDates). */
  tourSlug?: string
  packageTier?: PackageTier
  /** "2027-02": the month the visitor wants to travel. */
  month?: string
  guests?: number
  /** Association, mosque community or company (group requests). */
  organization?: string
  subject?: string
  message?: string
  /** The visitor read the KVKK notice; every form requires it. */
  consent: true
}

export type Lead = LeadInput & {
  /** Short number the visitor can quote on the phone ("T-7K4M2Q"). */
  number: string
  status: LeadStatus
  createdAt: string
  source: 'web' | 'admin'
}

export function generateLeadNumber(random: () => number = Math.random): string {
  let code = ''
  for (let i = 0; i < 6; i += 1) {
    code += REFERENCE_ALPHABET[Math.floor(random() * REFERENCE_ALPHABET.length)]
  }
  return `T-${code}`
}
