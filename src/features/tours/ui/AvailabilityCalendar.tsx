import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { TourWithAvailability } from '@/entities/api'
import { fitsParty } from '@/entities/booking'
import { startingPrice } from '@/entities/tour'
import { cn } from '@/shared/lib/cn'
import { formatDate, formatMonth, parseISODate, type ISODate } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { isWithin, monthGrid, shiftMonth } from '../model/calendar'

type DayState = 'available' | 'limited' | 'full' | 'unsuitable'

function dayState(tour: TourWithAvailability, seated: number): DayState {
  if (tour.availability.status === 'full') return 'full'
  if (!fitsParty(tour.availability, seated)) return 'unsuitable'
  return tour.availability.status === 'limited' ? 'limited' : 'available'
}

const DOT: Record<DayState, string> = {
  available: 'bg-success',
  limited: 'bg-warning',
  full: 'bg-danger',
  unsuitable: 'bg-ink-muted',
}

function Month({
  monthKey,
  tours,
  selected,
  seated,
  onSelect,
}: {
  monthKey: string
  tours: TourWithAvailability[]
  selected: TourWithAvailability | undefined
  seated: number
  onSelect: (tour: TourWithAvailability) => void
}) {
  const { t } = useTranslation(['tours', 'domain'])
  const weekdays = t('page.weekdays', { returnObjects: true }) as string[]
  const departures = (date: ISODate) => tours.filter((tour) => tour.startDate === date)

  return (
    <table className="w-full table-fixed border-collapse">
      <caption className="pb-4 text-left font-display text-xl">{formatMonth(monthKey)}</caption>
      <thead>
        <tr>
          {weekdays.map((day) => (
            <th key={day} scope="col" className="pb-2 text-xs font-normal text-ink-muted">
              {day}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {monthGrid(monthKey).map((week, weekIndex) => (
          <tr key={weekIndex}>
            {week.map((date, dayIndex) => {
              // Padding cell before the 1st / after the last day of the month.
              if (!date) return <td key={dayIndex} aria-hidden="true" />

              const leaving = departures(date)
              const inRange = selected && isWithin(date, selected.startDate, selected.endDate)
              const isStart = selected?.startDate === date
              const isEnd = selected?.endDate === date
              const day = parseISODate(date).getUTCDate()

              return (
                <td key={date} className="p-0 py-0.5">
                  <div
                    className={cn(
                      'h-full',
                      inRange && 'bg-accent/15',
                      isStart && 'rounded-l-sm',
                      isEnd && 'rounded-r-sm',
                    )}
                  >
                    {leaving.length === 0 ? (
                      <span
                        className={cn(
                          'grid h-14 place-items-center text-sm tabular',
                          inRange ? 'text-ink' : 'text-ink-muted/70',
                        )}
                      >
                        {day}
                      </span>
                    ) : (
                      (() => {
                        const best = leaving.reduce((a, b) =>
                          (startingPrice(a) ?? Infinity) <= (startingPrice(b) ?? Infinity) ? a : b,
                        )
                        const state = dayState(best, seated)
                        const price = startingPrice(best)
                        const isSelected = leaving.some((tour) => tour.id === selected?.id)
                        return (
                          <button
                            type="button"
                            onClick={() =>
                              onSelect(leaving.find((tour) => tour.id === selected?.id) ?? best)
                            }
                            aria-pressed={isSelected}
                            aria-label={t('page.dayLabel', {
                              date: formatDate(date),
                              tours: leaving
                                .map((tour) => {
                                  const s = dayState(tour, seated)
                                  const status =
                                    s === 'limited'
                                      ? t('domain:availability.limited', {
                                          count: tour.availability.remaining,
                                        })
                                      : t(`domain:availability.${s}`)
                                  return `${tour.title}, ${status}`
                                })
                                .join('; '),
                            })}
                            className={cn(
                              'flex h-14 w-full flex-col items-center justify-center gap-0.5 rounded-sm border text-sm transition-colors',
                              isSelected
                                ? 'border-primary bg-primary text-on-primary'
                                : 'border-border bg-surface-raised hover:border-ink',
                              state === 'unsuitable' && !isSelected && 'text-ink-muted',
                              state === 'full' && !isSelected && 'text-ink-muted line-through',
                            )}
                          >
                            <span className="flex items-center gap-1 font-medium tabular">
                              {day}
                              <span
                                aria-hidden
                                className={cn('size-1.5 rounded-full', DOT[state])}
                              />
                            </span>
                            {price !== null && (
                              <span className="hidden text-[0.6875rem] leading-none tabular sm:block">
                                {formatMoney(price, best.currency)}
                              </span>
                            )}
                            {leaving.length > 1 && (
                              <span className="sr-only">
                                {t('page.count', { count: leaving.length })}
                              </span>
                            )}
                          </button>
                        )
                      })()
                    )}
                  </div>
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Two months on wide screens, one on phones. Only departure days are interactive. */
export function AvailabilityCalendar({
  monthKey,
  onMonthChange,
  tours,
  selected,
  seated,
  onSelect,
  minMonth,
}: {
  monthKey: string
  onMonthChange: (key: string) => void
  tours: TourWithAvailability[]
  selected: TourWithAvailability | undefined
  seated: number
  onSelect: (tour: TourWithAvailability) => void
  minMonth: string
}) {
  const { t } = useTranslation('tours')
  const atStart = monthKey <= minMonth

  return (
    <div>
      <div className="mb-2 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => onMonthChange(shiftMonth(monthKey, -1))}
          disabled={atStart}
          aria-label={t('page.prevMonth')}
          className="grid size-10 place-items-center rounded-full border border-border hover:border-ink disabled:opacity-35"
        >
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <button
          type="button"
          onClick={() => onMonthChange(shiftMonth(monthKey, 1))}
          aria-label={t('page.nextMonth')}
          className="grid size-10 place-items-center rounded-full border border-border hover:border-ink"
        >
          <ChevronRight aria-hidden className="size-5" />
        </button>
      </div>
      <div className="grid gap-10 lg:grid-cols-2">
        <Month
          monthKey={monthKey}
          tours={tours}
          selected={selected}
          seated={seated}
          onSelect={onSelect}
        />
        <div className="hidden lg:block">
          <Month
            monthKey={shiftMonth(monthKey, 1)}
            tours={tours}
            selected={selected}
            seated={seated}
            onSelect={onSelect}
          />
        </div>
      </div>
      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
        {(['available', 'limited', 'full'] as const).map((state) => (
          <li key={state} className="flex items-center gap-2">
            <span aria-hidden className={cn('size-2 rounded-full', DOT[state])} />
            {t(`page.legend.${state}`)}
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-3 w-5 rounded-sm bg-accent/15" />
          {t('page.legend.range')}
        </li>
      </ul>
    </div>
  )
}
