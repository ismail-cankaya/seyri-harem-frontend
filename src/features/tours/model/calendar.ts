import { parseISODate, toISODate, type ISODate } from '@/shared/lib/date'

/** `YYYY-MM` shifted by n months. */
export function shiftMonth(key: string, n: number): string {
  const date = parseISODate(`${key}-01`)
  date.setUTCMonth(date.getUTCMonth() + n)
  return toISODate(date).slice(0, 7)
}

/**
 * Weeks of a month, Monday first (Turkish convention). Cells outside the month are null so the
 * grid keeps its shape.
 */
export function monthGrid(key: string): Array<Array<ISODate | null>> {
  const first = parseISODate(`${key}-01`)
  const daysInMonth = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate()
  const leading = (first.getUTCDay() + 6) % 7 // Monday = 0
  const cells: Array<ISODate | null> = Array.from({ length: leading }, () => null)
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(`${key}-${String(day).padStart(2, '0')}`)
  }
  while (cells.length % 7 !== 0) cells.push(null)
  const weeks: Array<Array<ISODate | null>> = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

export function isWithin(date: ISODate, start: ISODate, end: ISODate): boolean {
  return date >= start && date <= end
}
