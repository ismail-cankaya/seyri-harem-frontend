import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useAdminBookingsQuery, useAdminToursQuery } from '@/entities/api'
import { cn } from '@/shared/lib/cn'
import { formatMonth, monthKey, parseISODate, todayISO } from '@/shared/lib/date'
import { AdminLink } from '@/admin/shared/routing'
import { EmptyState, ErrorState, PageHeader, PageLoading } from '@/admin/shared/ui'
import { calendarMonth, calendarRows, monthSpan, shiftMonth } from '../model/timeline'
import { TourTimelineRow } from '../ui/TourTimelineRow'

const navButton =
  'grid size-9 place-items-center rounded-full border border-border bg-surface-raised hover:bg-ink/5'

const weekday = new Intl.DateTimeFormat('tr-TR', { weekday: 'narrow', timeZone: 'UTC' })

function Legend() {
  const { t } = useTranslation('admin')
  const items = [
    { key: 'paid', swatch: 'bg-primary' },
    { key: 'deposit', swatch: 'bg-primary/55' },
    { key: 'pending', swatch: 'bg-primary/28' },
    { key: 'free', swatch: 'border border-border bg-surface' },
  ] as const
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
      {items.map((item) => (
        <li key={item.key} className="flex items-center gap-1.5">
          <span aria-hidden className={cn('size-2.5 rounded-sm', item.swatch)} />
          {t(`seats.legend.${item.key}`)}
        </li>
      ))}
    </ul>
  )
}

export function CalendarPage() {
  const { t } = useTranslation('adminCalendar')
  const [params] = useSearchParams()
  const today = todayISO()
  const month = calendarMonth(params.get('month'), today)
  const span = monthSpan(month)
  const tours = useAdminToursQuery()
  const bookings = useAdminBookingsQuery()

  const header = (
    <PageHeader
      title={t('title')}
      description={t('description')}
      actions={
        <nav aria-label={t('monthNav')} className="flex items-center gap-2">
          <AdminLink
            to="calendar"
            query={{ month: shiftMonth(month, -1) }}
            aria-label={t('previous')}
            className={navButton}
          >
            <ChevronLeft aria-hidden className="size-4" />
          </AdminLink>
          <h2
            aria-live="polite"
            className="min-w-36 text-center text-base font-semibold tracking-wide"
          >
            {formatMonth(month)}
          </h2>
          <AdminLink
            to="calendar"
            query={{ month: shiftMonth(month, 1) }}
            aria-label={t('next')}
            className={navButton}
          >
            <ChevronRight aria-hidden className="size-4" />
          </AdminLink>
          {month !== monthKey(today) && (
            <AdminLink
              to="calendar"
              className="ml-1 inline-flex h-9 items-center rounded-full border border-border bg-surface-raised px-4 text-sm hover:bg-ink/5"
            >
              {t('thisMonth')}
            </AdminLink>
          )}
        </nav>
      }
    />
  )

  if (tours.isError || bookings.isError) {
    return (
      <>
        {header}
        <ErrorState
          onRetry={() => {
            void tours.refetch()
            void bookings.refetch()
          }}
        />
      </>
    )
  }
  if (!tours.data || !bookings.data) {
    return (
      <>
        {header}
        <PageLoading />
      </>
    )
  }

  const rows = calendarRows(tours.data, bookings.data, month)
  const todayDay = monthKey(today) === month ? Number(today.slice(8, 10)) : null
  const days = Array.from({ length: span.days }, (_, index) => index + 1)

  return (
    <>
      {header}
      <section
        aria-labelledby="calendar-tours"
        className="overflow-hidden rounded-card border border-border bg-surface-raised"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
          <h2 id="calendar-tours" className="text-sm tracking-wide">
            {t('tours', { count: rows.length })}
          </h2>
          <Legend />
        </div>

        {rows.length === 0 ? (
          <EmptyState title={t('empty')} body={t('emptyBody')} />
        ) : (
          <>
            <div
              aria-hidden
              className="hidden border-b border-border text-[0.6875rem] text-ink-muted tabular lg:grid lg:grid-cols-[19rem_1fr]"
            >
              <span className="border-r border-border" />
              <div
                className="grid py-1.5"
                style={{ gridTemplateColumns: `repeat(${span.days}, minmax(0, 1fr))` }}
              >
                {days.map((day) => {
                  const date = parseISODate(`${month}-${String(day).padStart(2, '0')}`)
                  const weekend = date.getUTCDay() === 0 || date.getUTCDay() === 6
                  return (
                    <span
                      key={day}
                      className={cn(
                        'flex flex-col items-center leading-tight',
                        weekend && 'text-ink-muted/60',
                        day === todayDay && 'font-semibold text-accent',
                      )}
                    >
                      <span>{weekday.format(date)}</span>
                      <span>{day}</span>
                    </span>
                  )
                })}
              </div>
            </div>
            <ul>
              {rows.map((row) => (
                <TourTimelineRow key={row.tour.id} row={row} days={span.days} todayDay={todayDay} />
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  )
}
