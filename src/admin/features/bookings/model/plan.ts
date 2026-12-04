import type { BookingStatus, PriceBreakdown } from '@/entities/booking'

export type PlanStep = {
  kind: 'deposit' | 'installment'
  /** 1-based installment number; 0 for the deposit. */
  index: number
  amount: number
  /** How much of this step the payments so far cover. */
  covered: number
  state: 'paid' | 'partial' | 'open'
}

/** Deposit then equal installments (ADR-0003), filled in order by what has been paid. */
export function paymentPlan(price: Pick<PriceBreakdown, 'deposit' | 'installments'>, paid: number) {
  let left = paid
  const steps = [
    { kind: 'deposit' as const, index: 0, amount: price.deposit },
    ...price.installments.map((amount, i) => ({
      kind: 'installment' as const,
      index: i + 1,
      amount,
    })),
  ]
  return steps
    .filter((step) => step.amount > 0)
    .map((step): PlanStep => {
      const covered = Math.min(step.amount, Math.max(0, left))
      left -= covered
      return {
        ...step,
        covered,
        state: covered >= step.amount ? 'paid' : covered > 0 ? 'partial' : 'open',
      }
    })
}

/** Statuses staff may pick by hand; paid stages follow recorded money, not a click. */
export function selectableStatuses(
  options: BookingStatus[],
  booking: { paid: number; total: number; deposit: number },
  tourEnded: boolean,
): BookingStatus[] {
  return options.filter((status) => {
    if (status === 'deposit_paid') return booking.paid >= booking.deposit
    if (status === 'paid') return booking.paid >= booking.total
    if (status === 'completed') return tourEnded
    return true
  })
}
