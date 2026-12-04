import type { Booking } from './model'

type DueLike = Pick<Booking, 'status' | 'paid' | 'total' | 'holdExpiresAt' | 'reference'> & {
  tour: { startDate: string }
}

/** Still owes money and still holds its places: the panel's payment worklist (ADR-0003). */
export function isPaymentDue(booking: Pick<Booking, 'status' | 'paid' | 'total'>): boolean {
  return (
    (booking.status === 'pending_payment' || booking.status === 'deposit_paid') &&
    booking.paid < booking.total
  )
}

/**
 * Most urgent first: unpaid holds by expiry (soonest lapses first), then balances by departure.
 */
export function compareUrgency(a: DueLike, b: DueLike): number {
  const aHold = a.status === 'pending_payment' ? (a.holdExpiresAt ?? '') : null
  const bHold = b.status === 'pending_payment' ? (b.holdExpiresAt ?? '') : null
  if (aHold !== null && bHold !== null) return aHold.localeCompare(bHold)
  if (aHold !== null) return -1
  if (bHold !== null) return 1
  return a.tour.startDate.localeCompare(b.tour.startDate) || a.reference.localeCompare(b.reference)
}
