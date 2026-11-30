import type { ISODate } from '@/shared/lib/date'
import type { Currency } from '@/shared/lib/money'

/** ADR-0003: methods are drivers; only `whatsapp` is enabled in the first release. */
export type PaymentMethod = 'whatsapp' | 'bank_transfer' | 'cash' | 'card_online'

export type Payment = {
  id: string
  bookingReference: string
  amount: number
  currency: Currency
  method: PaymentMethod
  paidAt: ISODate
  recordedBy: string
  note?: string
}

/** What the guest is shown after booking; rendered by `type` from a component registry. */
export type PaymentInstruction =
  | { type: 'whatsapp'; phoneE164: string; message: string }
  | { type: 'bank_transfer'; iban: string; accountName: string; description: string }
  | { type: 'redirect'; url: string; provider: string }
