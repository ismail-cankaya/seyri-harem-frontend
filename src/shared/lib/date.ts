/**
 * Calendar-date helpers. Dates travel as ISO `YYYY-MM-DD` strings and are interpreted in UTC
 * so a date never shifts with the visitor's time zone.
 */
export type ISODate = string

export function parseISODate(value: ISODate): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

export function toISODate(date: Date): ISODate {
  return date.toISOString().slice(0, 10)
}

export function todayISO(now: Date = new Date()): ISODate {
  return toISODate(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())))
}

export function addDays(value: ISODate, days: number): ISODate {
  const date = parseISODate(value)
  date.setUTCDate(date.getUTCDate() + days)
  return toISODate(date)
}

export function addMonths(value: ISODate, months: number): ISODate {
  const date = parseISODate(value)
  const day = date.getUTCDate()
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + months)
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()
  date.setUTCDate(Math.min(day, lastDay))
  return toISODate(date)
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function diffDays(from: ISODate, to: ISODate): number {
  return Math.round((parseISODate(to).getTime() - parseISODate(from).getTime()) / 86_400_000)
}

/** Age in completed years on a given date. */
export function ageOn(birthDate: ISODate, onDate: ISODate): number {
  const birth = parseISODate(birthDate)
  const on = parseISODate(onDate)
  let age = on.getUTCFullYear() - birth.getUTCFullYear()
  const beforeBirthday =
    on.getUTCMonth() < birth.getUTCMonth() ||
    (on.getUTCMonth() === birth.getUTCMonth() && on.getUTCDate() < birth.getUTCDate())
  if (beforeBirthday) age -= 1
  return age
}

/** `YYYY-MM` key of a date, used for month filters and calendar grouping. */
export function monthKey(value: ISODate): string {
  return value.slice(0, 7)
}

const dateFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})
const dayMonthFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})
const monthFormatter = new Intl.DateTimeFormat('tr-TR', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

/** "5 Ocak 2027" */
export function formatDate(value: ISODate): string {
  return dateFormatter.format(parseISODate(value))
}

/** "5–24 Ocak 2027", "28 Aralık 2026 – 12 Ocak 2027" */
export function formatDateRange(start: ISODate, end: ISODate): string {
  const a = parseISODate(start)
  const b = parseISODate(end)
  if (a.getUTCFullYear() !== b.getUTCFullYear()) return `${formatDate(start)} – ${formatDate(end)}`
  if (a.getUTCMonth() !== b.getUTCMonth()) {
    return `${dayMonthFormatter.format(a)} – ${formatDate(end)}`
  }
  return `${a.getUTCDate()}–${formatDate(end)}`
}

/** `YYYY-MM` keys of the next `count` months, starting with the month of `from`. */
export function nextMonthKeys(from: ISODate, count: number): string[] {
  return Array.from({ length: count }, (_, index) =>
    monthKey(addMonths(`${monthKey(from)}-01`, index)),
  )
}

/** "Ocak 2027" from a `YYYY-MM` key. */
export function formatMonth(key: string): string {
  return monthFormatter.format(parseISODate(`${key}-01`))
}
