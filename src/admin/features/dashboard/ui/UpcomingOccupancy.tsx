import { useTranslation } from 'react-i18next'
import { formatDateRange } from '@/shared/lib/date'
import { formatPercent } from '@/admin/shared/lib'
import { AdminLink } from '@/admin/shared/routing'
import { EmptyState, SeatBar } from '@/admin/shared/ui'
import { occupancyRate } from '@/entities/booking'
import type { TourOccupancy } from '../model/stats'

/** Next departures with their seat bars; each opens the tour's passenger list. */
export function UpcomingOccupancy({
  items,
  limit = 6,
}: {
  items: TourOccupancy[]
  limit?: number
}) {
  const { t } = useTranslation('adminDashboard')
  if (items.length === 0) return <EmptyState title={t('upcoming.empty')} />
  return (
    <ul className="flex flex-col gap-4">
      {items.slice(0, limit).map(({ tour, seats }) => (
        <li key={tour.id}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <AdminLink
              to="manifest"
              params={{ id: tour.id }}
              className="min-w-0 truncate text-sm font-medium hover:underline"
            >
              {tour.title}
            </AdminLink>
            <span className="shrink-0 text-sm font-medium tabular">
              {formatPercent(occupancyRate(seats))}
            </span>
          </div>
          <p className="mb-2 text-xs text-ink-muted">
            {formatDateRange(tour.startDate, tour.endDate)}
          </p>
          <SeatBar breakdown={seats} />
        </li>
      ))}
    </ul>
  )
}
