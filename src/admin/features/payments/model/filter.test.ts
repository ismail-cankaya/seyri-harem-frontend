import type { AdminPayment } from '@/entities/api'
import { filterPayments, parsePaymentFilter, paymentTotals, resolveRange } from './filter'

const payment = (
  id: string,
  paidAt: string,
  amount: number,
  patch: Partial<AdminPayment> = {},
): AdminPayment => ({
  id,
  bookingReference: `SH-${id.toUpperCase().padEnd(6, 'X')}`,
  amount,
  currency: 'USD',
  method: 'bank_transfer',
  paidAt,
  recordedBy: 'Demo Personel',
  tourId: 'tour-a',
  tourTitle: 'Aralık Umresi',
  contactName: 'Yusuf Kaya',
  ...patch,
})

const payments = [
  payment('a', '2026-11-03', 100_000),
  payment('b', '2026-11-20', 50_000, { method: 'cash' }),
  payment('c', '2026-10-30', 70_000),
  payment('d', '2026-11-25', 900_000, { currency: 'TRY', tourId: 'tour-b' }),
]
const today = '2026-11-30'

describe('payment filters', () => {
  it('shows this month by default and keeps currencies apart', () => {
    const rows = filterPayments(payments, parsePaymentFilter(new URLSearchParams()), today)
    expect(rows.map((row) => row.id)).toEqual(['a', 'b', 'd'])
    expect(paymentTotals(rows)).toEqual([
      {
        currency: 'TRY',
        total: 900_000,
        count: 1,
        byMethod: [{ method: 'bank_transfer', total: 900_000, count: 1 }],
      },
      {
        currency: 'USD',
        total: 150_000,
        count: 2,
        byMethod: [
          { method: 'bank_transfer', total: 100_000, count: 1 },
          { method: 'cash', total: 50_000, count: 1 },
        ],
      },
    ])
  })

  it('moves the totals with method, tour and period', () => {
    const totals = (query: string) =>
      paymentTotals(filterPayments(payments, parsePaymentFilter(new URLSearchParams(query)), today))
    expect(totals('method=cash')).toMatchObject([{ currency: 'USD', total: 50_000 }])
    expect(totals('tour=tour-b')).toMatchObject([{ currency: 'TRY', total: 900_000 }])
    expect(totals('range=lastMonth')).toMatchObject([{ currency: 'USD', total: 70_000 }])
    expect(totals('from=2026-11-15&to=2026-11-21')).toMatchObject([{ total: 50_000 }])
    expect(totals('range=all').reduce((sum, entry) => sum + entry.count, 0)).toBe(4)
  })

  it('reads the dashboard link and ignores unknown values', () => {
    expect(resolveRange(parsePaymentFilter(new URLSearchParams('range=thisMonth')), today)).toEqual(
      {
        from: '2026-11-01',
        to: '2026-11-30',
      },
    )
    expect(parsePaymentFilter(new URLSearchParams('method=bitcoin&range=forever&from=x'))).toEqual(
      {},
    )
  })
})
