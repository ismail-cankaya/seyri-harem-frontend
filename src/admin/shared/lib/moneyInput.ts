/**
 * Reads an amount typed in Turkish or plain notation ("1.250,50", "1250,5", "1250.50", "1 250")
 * into minor units. Returns null when it is not a positive amount with at most two decimals.
 */
export function parseMoneyInput(input: string): number | null {
  let text = input.replace(/[\s ]/g, '').replace(/[^\d.,]/g, '')
  if (!text) return null
  if (text.includes(',')) {
    text = text.replace(/\./g, '').replace(',', '.')
  } else if (/\.\d{3}$/.test(text) || (text.match(/\./g) ?? []).length > 1) {
    // dots as thousand separators
    text = text.replace(/\./g, '')
  }
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null
  const minor = Math.round(Number(text) * 100)
  return minor > 0 ? minor : null
}

/** Minor units as the plain amount a field shows ("1250,50"). */
export function moneyInputValue(minor: number): string {
  const major = minor / 100
  return Number.isInteger(major) ? String(major) : major.toFixed(2).replace('.', ',')
}
