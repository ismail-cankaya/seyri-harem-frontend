import type { ISODate } from '@/shared/lib/date'
import type { Currency } from '@/shared/lib/money'

/** ADR-0003: methods are drivers; only `whatsapp` is enabled in the first release. */
export type PaymentMethod = 'whatsapp' | 'bank_transfer' | 'cash' | 'card_online'

/** How a manually recorded payment reached the company (admin "record payment" form). */
export const RECORDABLE_METHODS: PaymentMethod[] = [
  'bank_transfer',
  'cash',
  'card_online',
  'whatsapp',
]

export type Payment = {
  id: string
  bookingReference: string
  amount: number
  currency: Currency
  method: PaymentMethod
  paidAt: ISODate
  recordedBy: string
  note?: string
  /** File name of the uploaded receipt (the file itself goes to storage in phase 6). */
  receiptName?: string
}

/** What the guest is shown after booking; rendered by `type` from a component registry. */
export type PaymentInstruction =
  | { type: 'whatsapp'; phoneE164: string; message: string }
  | { type: 'bank_transfer'; iban: string; accountName: string; description: string }
  | { type: 'redirect'; url: string; provider: string }

export type PaymentState = 'unpaid' | 'partial' | 'paid'

/** How much of a booking is paid, independent of its status (filters, badges). */
export function paymentState(booking: { paid: number; total: number }): PaymentState {
  if (booking.paid <= 0) return 'unpaid'
  return booking.paid >= booking.total ? 'paid' : 'partial'
}
