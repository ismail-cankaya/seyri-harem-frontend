import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { formatDateRange } from '@/shared/lib/date'
import { formatPercent } from '@/admin/shared/lib'
import { AdminLink } from '@/admin/shared/routing'
import { SeatBar, TourStatusBadge } from '@/admin/shared/ui'
import { occupancyRate } from '@/entities/booking'
import type { CalendarRow } from '../model/timeline'

const linkClass =
  'inline-flex h-8 items-center rounded-full border border-border px-3 text-xs font-medium hover:bg-ink/5'

/**
 * One tour in the month: what it is and how full (left), and from the desktop width up its seats
 * drawn across the days it is on the road (right).
 */
export function TourTimelineRow({
  row,
  days,
  todayDay,
}: {
  row: CalendarRow
  days: number
  /** Day of the month that is today, if today falls in this month. */
  todayDay: number | null
}) {
  const { t } = useTranslation(['adminCalendar', 'domain'])
  const { tour, seats, rooms, placement } = row
  const rate = occupancyRate(seats)
  const labelFromEnd = placement.startDay > days / 2

  return (
    <li className="border-b border-border last:border-b-0 lg:grid lg:grid-cols-[19rem_1fr]">
      <div className="flex flex-col gap-3 px-5 py-4 lg:border-r lg:border-border">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-sm leading-snug font-semibold normal-case">
              <AdminLink to="manifest" params={{ id: tour.id }} className="hover:underline">
                {tour.title}
              </AdminLink>
            </h3>
            <span className="shrink-0 text-sm font-semibold tabular">{formatPercent(rate)}</span>
          </div>
          <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted tabular">
            {formatDateRange(tour.startDate, tour.endDate)}
            {tour.status !== 'published' && <TourStatusBadge status={tour.status} />}
          </p>
        </div>

        <SeatBar breakdown={seats} className="lg:hidden" />
        <p className="hidden text-xs text-ink-muted tabular lg:block">
          {t('seatsTaken', { taken: seats.capacity - seats.free, capacity: seats.capacity })}
        </p>

        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {rooms.map((room) => (
            <div key={room.roomId} className="flex gap-1.5">
              <dt className="text-ink-muted">{t(`domain:roomTypeShort.${room.roomType}`)}</dt>
              <dd className={cn('tabular', room.used > room.total && 'font-medium text-danger')}>
                {t('rooms', { used: room.used, total: room.total })}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap gap-2">
          <AdminLink to="manifest" params={{ id: tour.id }} className={linkClass}>
            {t('manifest')}
          </AdminLink>
          <AdminLink to="rooming" params={{ id: tour.id }} className={linkClass}>
            {t('rooming')}
          </AdminLink>
        </div>
      </div>

      <div
        aria-hidden
        className="relative hidden content-center lg:grid"
        style={{ gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }}
      >
        {todayDay !== null && (
          <span
            className="pointer-events-none border-l border-accent/70"
            style={{ gridColumn: todayDay, gridRow: '1 / 3' }}
          />
        )}
        <div
          className="self-end pt-4"
          style={{ gridColumn: `${placement.startDay} / ${placement.endDay + 1}`, gridRow: 1 }}
        >
          <SeatBar
            breakdown={seats}
            size="lg"
            showLegend={false}
            className={cn(
              'px-0.5',
              placement.continuesBefore && '[&>div]:rounded-l-none',
              placement.continuesAfter && '[&>div]:rounded-r-none',
            )}
          />
        </div>
        {/* The counts may run past a short bar: they grow away from the month edge it is near. */}
        <p
          className={cn(
            'truncate px-1 pt-2 pb-4 text-xs text-ink-muted tabular',
            labelFromEnd && 'text-right',
          )}
          style={{
            gridColumn: labelFromEnd ? `1 / ${placement.endDay + 1}` : `${placement.startDay} / -1`,
            gridRow: 2,
          }}
        >
          {t('seatsLine', {
            paid: seats.paid,
            deposit: seats.deposit,
            pending: seats.pending,
            free: seats.free,
          })}
        </p>
      </div>
    </li>
  )
}
