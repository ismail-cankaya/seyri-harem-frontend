import { addMonths, ageOn, diffDays, formatDate, formatDateRange, formatMonth } from './date'
import { formatMoney } from './money'

describe('date helpers', () => {
  it('formats single dates and ranges in turkish', () => {
    expect(formatDate('2027-01-05')).toBe('5 Ocak 2027')
    expect(formatDateRange('2027-01-05', '2027-01-24')).toBe('5–24 Ocak 2027')
    expect(formatDateRange('2027-02-20', '2027-03-06')).toBe('20 Şubat – 6 Mart 2027')
    expect(formatDateRange('2026-12-28', '2027-01-10')).toBe('28 Aralık 2026 – 10 Ocak 2027')
    expect(formatMonth('2027-03')).toBe('Mart 2027')
  })

  it('computes ages and day differences', () => {
    expect(ageOn('2015-01-06', '2027-01-05')).toBe(11)
    expect(ageOn('2015-01-05', '2027-01-05')).toBe(12)
    expect(diffDays('2027-01-05', '2027-01-24')).toBe(19)
  })

  it('clamps month arithmetic to the last day of the month', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28')
    expect(addMonths('2027-01-24', 6)).toBe('2027-07-24')
  })
})

describe('formatMoney', () => {
  it('uses turkish grouping and trails the symbol', () => {
    expect(formatMoney(130000, 'USD')).toBe('1.300 $')
    expect(formatMoney(131250, 'USD')).toBe('1.312,50 $')
    expect(formatMoney(5000, 'EUR')).toBe('50 €')
  })
})
