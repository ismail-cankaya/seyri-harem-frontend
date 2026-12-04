import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { formatDateRange } from '@/shared/lib/date'
import { AdminLink } from '@/admin/shared/routing'
import { adminColumns, SeatBar, TourStatusBadge, type AdminColumn } from '@/admin/shared/ui'
import type { TourRow } from '../model/views'

const col = adminColumns<TourRow>()

export function useTourColumns(): AdminColumn<TourRow>[] {
  const { t } = useTranslation(['adminTours', 'domain', 'admin'])
  return useMemo(
    () => [
      col.accessor('title', {
        header: t('columns.tour'),
        enableHiding: false,
        sortFn: 'text',
        cell: ({ row }) => (
          <div className="min-w-48">
            <AdminLink
              to="tourEdit"
              params={{ id: row.original.id }}
              className="font-medium underline-offset-4 hover:underline"
            >
              {row.original.title}
            </AdminLink>
            <p className="text-xs text-ink-muted">
              {t(`domain:packageTier.${row.original.packageTier}`)}
            </p>
          </div>
        ),
      }),
      col.accessor('startDate', {
        header: t('columns.dates'),
        meta: { nowrap: true },
        cell: ({ row }) => (
          <span className="tabular">
            {formatDateRange(row.original.startDate, row.original.endDate)}
          </span>
        ),
      }),
      col.accessor('status', {
        header: t('columns.status'),
        cell: ({ getValue }) => <TourStatusBadge status={getValue()} />,
      }),
      col.accessor('roomMode', {
        header: t('columns.mode'),
        cell: ({ row }) => t(`roomMode.${row.original.roomMode}`),
      }),
      col.accessor((tour) => tour.seats.capacity - tour.seats.free, {
        id: 'occupancy',
        header: t('columns.occupancy'),
        cell: ({ row }) => (
          <div className="flex min-w-40 items-center gap-3">
            <SeatBar breakdown={row.original.seats} showLegend={false} className="flex-1" />
            <span className="text-xs whitespace-nowrap text-ink-muted tabular">
              {row.original.seats.capacity - row.original.seats.free}/{row.original.seats.capacity}
            </span>
          </div>
        ),
      }),
      col.accessor((tour) => tour.availability.remaining, {
        id: 'remaining',
        header: t('columns.remaining'),
        meta: { align: 'right', nowrap: true },
        cell: ({ getValue }) => t('remaining', { count: getValue() }),
      }),
    ],
    [t],
  )
}
