import { addDays, addMonths, monthKey, todayISO, type ISODate } from '@/shared/lib/date'

export type DateRange = { from?: ISODate; to?: ISODate }

export type DateRangePreset = 'thisMonth' | 'lastMonth' | 'last30' | 'thisYear'

export function presetRange(
  preset: DateRangePreset,
  today: ISODate = todayISO(),
): Required<DateRange> {
  const monthStart = `${monthKey(today)}-01`
  switch (preset) {
    case 'thisMonth':
      return { from: monthStart, to: addDays(addMonths(monthStart, 1), -1) }
    case 'lastMonth': {
      const start = addMonths(monthStart, -1)
      return { from: start, to: addDays(monthStart, -1) }
    }
    case 'last30':
      return { from: addDays(today, -29), to: today }
    case 'thisYear':
      return { from: `${today.slice(0, 4)}-01-01`, to: `${today.slice(0, 4)}-12-31` }
  }
}
