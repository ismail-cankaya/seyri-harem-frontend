import type { AdminPayment } from '@/entities/api'
import type { PaymentMethod } from '@/entities/payment'
import type { ISODate } from '@/shared/lib/date'
import type { Currency } from '@/shared/lib/money'
import { presetRange, type DateRange, type DateRangePreset } from '@/admin/shared/ui'

export const PAYMENT_METHODS: PaymentMethod[] = ['bank_transfer', 'cash', 'whatsapp', 'card_online']
export const RANGE_PRESETS: DateRangePreset[] = ['thisMonth', 'lastMonth', 'last30', 'thisYear']

/** URL state of the payments list; `range` is a preset, `from`/`to` a custom period. */
export type PaymentFilter = {
  q?: string
  method?: PaymentMethod
  tour?: string
  range?: DateRangePreset | 'all'
  from?: ISODate
  to?: ISODate
}

export const PAYMENT_FILTER_KEYS = ['q', 'method', 'tour', 'range', 'from', 'to'] as const

const ISO = /^\d{4}-\d{2}-\d{2}$/

export function parsePaymentFilter(params: URLSearchParams): PaymentFilter {
  const filter: PaymentFilter = {}
  const q = params.get('q')
  if (q) filter.q = q
  const method = params.get('method')
  if (method && (PAYMENT_METHODS as string[]).includes(method)) {
    filter.method = method as PaymentMethod
  }
  const tour = params.get('tour')
  if (tour) filter.tour = tour
  const range = params.get('range')
  if (range === 'all' || (RANGE_PRESETS as string[]).includes(range ?? '')) {
    filter.range = range as PaymentFilter['range']
  }
  const from = params.get('from')
  const to = params.get('to')
  if (from && ISO.test(from)) filter.from = from
  if (to && ISO.test(to)) filter.to = to
  return filter
}

/**
 * The period shown: a preset, a custom from/to, or — with neither — this month, the period
 * staff check most. `range=all` lifts the date limit.
 */
export function resolveRange(filter: PaymentFilter, today: ISODate): DateRange {
  if (filter.range === 'all') return {}
  if (filter.range) return presetRange(filter.range, today)
  if (filter.from || filter.to) return { from: filter.from, to: filter.to }
  return presetRange('thisMonth', today)
}

/** Which period tab is active. */
export function activeRange(filter: PaymentFilter): PaymentFilter['range'] | 'custom' {
  if (filter.range) return filter.range
  return filter.from || filter.to ? 'custom' : 'thisMonth'
}

const fold = (text: string) => text.toLocaleLowerCase('tr').trim()

export function filterPayments(
  payments: AdminPayment[],
  filter: PaymentFilter,
  today: ISODate,
): AdminPayment[] {
  const { from, to } = resolveRange(filter, today)
  const q = fold(filter.q ?? '')
  return payments.filter(
    (payment) =>
      (!from || payment.paidAt >= from) &&
      (!to || payment.paidAt <= to) &&
      (!filter.method || payment.method === filter.method) &&
      (!filter.tour || payment.tourId === filter.tour) &&
      (!q ||
        fold(payment.bookingReference).includes(q) ||
        fold(payment.contactName).includes(q) ||
        fold(payment.note ?? '').includes(q)),
  )
}

export type CurrencyTotal = {
  currency: Currency
  total: number
  count: number
  byMethod: Array<{ method: PaymentMethod; total: number; count: number }>
}

/** Money received per currency (amounts in different currencies are never added together). */
export function paymentTotals(payments: AdminPayment[]): CurrencyTotal[] {
  const totals = new Map<Currency, CurrencyTotal>()
  for (const payment of payments) {
    const entry = totals.get(payment.currency) ?? {
      currency: payment.currency,
      total: 0,
      count: 0,
      byMethod: [],
    }
    entry.total += payment.amount
    entry.count += 1
    const method = entry.byMethod.find((item) => item.method === payment.method)
    if (method) {
      method.total += payment.amount
      method.count += 1
    } else {
      entry.byMethod.push({ method: payment.method, total: payment.amount, count: 1 })
    }
    totals.set(payment.currency, entry)
  }
  return [...totals.values()]
    .map((entry) => ({ ...entry, byMethod: entry.byMethod.sort((a, b) => b.total - a.total) }))
    .sort((a, b) => b.total - a.total)
}
