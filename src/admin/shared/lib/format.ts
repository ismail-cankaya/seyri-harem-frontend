import { formatTrMobile } from '@/shared/lib/phone'
import { formatDistanceStrict } from 'date-fns'
import { tr } from 'date-fns/locale'
import { parseISODate, type ISODate } from '@/shared/lib/date'

/** The office works on Istanbul time; timestamps are shown there whatever the browser says. */
const TIME_ZONE = 'Europe/Istanbul'

const dateTimeFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TIME_ZONE,
})
const shortDateFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const numericDateFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
})
const monthShortFormatter = new Intl.DateTimeFormat('tr-TR', {
  month: 'short',
  timeZone: 'UTC',
})
const numberFormatter = new Intl.NumberFormat('tr-TR')
const percentFormatter = new Intl.NumberFormat('tr-TR', {
  style: 'percent',
  maximumFractionDigits: 0,
})

/** "4 Ara 2026 14:05" */
export function formatDateTime(value: string): string {
  return dateTimeFormatter.format(new Date(value))
}

/** "5 Oca 2027" from an ISO date. */
export function formatShortDate(value: ISODate): string {
  return shortDateFormatter.format(parseISODate(value))
}

/** "05.05.1970": passports, birth dates and spreadsheets. */
export function formatNumericDate(value: ISODate): string {
  return numericDateFormatter.format(parseISODate(value))
}

/** "Oca" from a `YYYY-MM` key. */
export function formatMonthShort(key: string): string {
  return monthShortFormatter.format(parseISODate(`${key}-01`))
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value)
}

/** "%82" */
export function formatPercent(rate: number): string {
  return percentFormatter.format(rate)
}

/** "3 saat önce", "2 gün sonra" */
export function relativeTime(value: string, now: Date = new Date()): string {
  return formatDistanceStrict(new Date(value), now, { locale: tr, addSuffix: true })
}

/** "11 saat" between now and a later moment (hold countdowns). */
export function durationUntil(value: string, now: Date = new Date()): string {
  return formatDistanceStrict(new Date(value), now, { locale: tr })
}

/** Turkish mobiles as "0505 769 07 51"; other numbers as stored (E.164). */
export function formatPhone(e164: string): string {
  return e164.startsWith('+90') ? formatTrMobile(e164) : e164
}
