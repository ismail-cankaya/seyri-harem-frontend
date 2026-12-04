import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { TriangleAlert } from 'lucide-react'
import { passportValidUntilRequired } from '@/entities/passenger'
import { formatNumericDate, formatPhone } from '@/admin/shared/lib'
import { AdminLink } from '@/admin/shared/routing'
import { adminColumns, StatusBadge, useRoomLabel, type AdminColumn } from '@/admin/shared/ui'
import type { ManifestRow } from '../model/manifest'

const col = adminColumns<ManifestRow>()

export function useManifestColumns(returnDate: string): AdminColumn<ManifestRow>[] {
  const { t } = useTranslation(['adminManifest', 'domain', 'booking'])
  const roomLabel = useRoomLabel()
  return useMemo(
    () => [
      col.accessor('no', { header: t('columns.no'), meta: { align: 'right' } }),
      col.accessor((row) => `${row.lastName} ${row.firstName}`, {
        id: 'name',
        header: t('columns.name'),
        enableHiding: false,
        sortFn: 'text',
        cell: ({ row }) => (
          <div className="min-w-40">
            <p className="font-medium">
              {row.original.firstName} {row.original.lastName}
            </p>
            <p className="text-xs text-ink-muted">
              {t(`booking:guests.group.${row.original.ageGroup}`)}
            </p>
          </div>
        ),
      }),
      col.accessor('gender', {
        header: t('columns.gender'),
        cell: ({ row }) => t(`domain:gender.${row.original.gender}`),
      }),
      col.accessor('birthDate', {
        header: t('columns.birthDate'),
        meta: { nowrap: true },
        cell: ({ row }) => (
          <span className="tabular">{formatNumericDate(row.original.birthDate)}</span>
        ),
      }),
      col.accessor('nationality', { header: t('columns.nationality') }),
      col.accessor('passportNumber', {
        header: t('columns.passport'),
        meta: { nowrap: true },
        cell: ({ row }) => <span className="font-mono text-xs">{row.original.passportNumber}</span>,
      }),
      col.accessor('passportExpiry', {
        header: t('columns.expiry'),
        meta: { nowrap: true },
        cell: ({ row }) =>
          row.original.passportWarning ? (
            <span className="flex flex-col text-warning">
              <span className="inline-flex items-center gap-1 font-medium tabular">
                <TriangleAlert aria-hidden className="size-3.5" />
                {formatNumericDate(row.original.passportExpiry)}
              </span>
              <span className="text-xs">
                {t('passportWarning', {
                  date: formatNumericDate(passportValidUntilRequired(returnDate)),
                })}
              </span>
            </span>
          ) : (
            <span className="tabular">{formatNumericDate(row.original.passportExpiry)}</span>
          ),
      }),
      col.accessor((row) => (row.room ? row.room.key : '~'), {
        id: 'room',
        header: t('columns.room'),
        meta: { nowrap: true },
        cell: ({ row }) =>
          row.original.room ? (
            roomLabel(row.original.room)
          ) : (
            <span className="text-ink-muted">{t('unplaced')}</span>
          ),
      }),
      col.accessor((row) => row.booking.reference, {
        id: 'booking',
        header: t('columns.booking'),
        meta: { nowrap: true },
        cell: ({ row }) => (
          <div className="flex flex-col items-start gap-1">
            <AdminLink
              to="bookingDetail"
              params={{ reference: row.original.booking.reference }}
              className="font-medium tabular underline-offset-4 hover:underline"
            >
              {row.original.booking.reference}
            </AdminLink>
            <StatusBadge status={row.original.booking.status} />
          </div>
        ),
      }),
      col.accessor((row) => row.booking.contact.fullName, {
        id: 'contact',
        header: t('columns.contact'),
        cell: ({ row }) => (
          <div className="min-w-32">
            <p>{row.original.booking.contact.fullName}</p>
            <p className="text-xs whitespace-nowrap text-ink-muted tabular">
              {formatPhone(row.original.booking.contact.phone)}
            </p>
          </div>
        ),
      }),
    ],
    [t, roomLabel, returnDate],
  )
}
