import type { BookingStatus } from './model'

/** Allowed transitions (ADR-0003). Every change goes through `canTransition`. */
const TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  pending_payment: ['deposit_paid', 'paid', 'cancelled', 'expired'],
  deposit_paid: ['paid', 'cancelled'],
  paid: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
  expired: ['pending_payment'],
}

export function canTransition(from: BookingStatus, to: BookingStatus): boolean {
  return TRANSITIONS[from].includes(to)
}

export function nextStatuses(from: BookingStatus): BookingStatus[] {
  return TRANSITIONS[from]
}

/** Status implied by the amount paid so far (manual payments, ADR-0003). */
export function statusForPaidAmount(paid: number, total: number, deposit: number): BookingStatus {
  if (paid >= total) return 'paid'
  if (paid >= deposit) return 'deposit_paid'
  return 'pending_payment'
}
