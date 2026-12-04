import { useTranslation } from 'react-i18next'
import { ExternalLink } from 'lucide-react'
import type { AdminTourDetail } from '@/entities/api'
import { roomUsage } from '@/entities/booking'
import { href } from '@/shared/routing'
import { AdminLink } from '@/admin/shared/routing'
import { Panel, SeatBar, TourStatusBadge } from '@/admin/shared/ui'

/** Where the tour stands: status, seats by payment stage and rooms in use per room type. */
export function TourSalesPanel({ detail }: { detail: AdminTourDetail }) {
  const { t } = useTranslation(['adminTours', 'domain'])
  const { tour, seats, activeBookings } = detail
  const usage = roomUsage(tour, tour.availability)

  return (
    <Panel title={t('sales.title')} actions={<TourStatusBadge status={tour.status} />}>
      <SeatBar breakdown={seats} />
      <ul className="mt-4 flex flex-col text-sm">
        {usage.map((room) => (
          <li
            key={room.roomId}
            className="flex justify-between gap-3 border-b border-border py-2 last:border-b-0"
          >
            <span>{t(`domain:roomType.${room.roomType}`)}</span>
            <span className="text-ink-muted tabular">
              {t('sales.roomUsage', { used: room.used, total: room.total })}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-col gap-2 text-sm">
        {activeBookings > 0 ? (
          <AdminLink
            to="bookings"
            query={{ tour: tour.id }}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            {t('sales.showBookings')} · {t('sales.bookings', { count: activeBookings })}
          </AdminLink>
        ) : (
          <p className="text-ink-muted">{t('sales.noSales')}</p>
        )}
        {tour.status === 'published' && (
          <a
            href={href('tourDetail', { slug: tour.slug })}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
          >
            {t('sales.viewOnSite')}
            <ExternalLink aria-hidden className="size-3.5" />
          </a>
        )}
      </div>
    </Panel>
  )
}
