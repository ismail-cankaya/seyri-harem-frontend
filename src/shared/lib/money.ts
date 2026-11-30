/** Amounts are integers in minor units (cents), matching the API contract. */
export type Currency = 'USD' | 'EUR' | 'TRY'

const SYMBOLS: Record<Currency, string> = { USD: '$', EUR: '€', TRY: '₺' }

const wholeFormatter = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 })
const fractionFormatter = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** "1.300 $", "1.312,50 $": Turkish grouping with the symbol after the amount. */
export function formatMoney(minor: number, currency: Currency): string {
  const major = minor / 100
  const formatter = Number.isInteger(major) ? wholeFormatter : fractionFormatter
  return `${formatter.format(major)} ${SYMBOLS[currency]}`
}

export function fromMajor(major: number): number {
  return Math.round(major * 100)
}
