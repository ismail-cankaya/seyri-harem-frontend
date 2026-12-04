import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { AdminBooking } from '@/entities/api'
import { countGuests } from '@/entities/booking'
import { formatMoney } from '@/shared/lib/money'
import { formatTrMobile } from '@/shared/lib/phone'
import { cn } from '@/shared/lib/cn'
import { durationUntil, formatShortDate } from '@/admin/shared/lib'
import { AdminLink } from '@/admin/shared/routing'
import { adminColumns, StatusBadge, type AdminColumn } from '@/admin/shared/ui'
import { istanbulDate } from '../model/filter'

const col = adminColumns<AdminBooking>()

const HOLD_WARNING_MS = 12 * 3_600_000

export const phoneLabel = (value: string) =>
  value.startsWith('+90') ? formatTrMobile(value) : value

/** Columns of the bookings list; `deadline` matters most in the payment worklist view. */
export function useBookingColumns(now: Date): AdminColumn<AdminBooking>[] {
  const { t } = useTranslation(['adminBookings', 'admin'])
  return useMemo(
    () => [
      col.accessor('reference', {
        header: t('columns.reference'),
        enableHiding: false,
        meta: { nowrap: true },
        cell: ({ row }) => (
          <AdminLink
            to="bookingDetail"
            params={{ reference: row.original.reference }}
            className="font-medium tabular underline-offset-4 hover:underline"
          >
            {row.original.reference}
          </AdminLink>
        ),
      }),
      col.accessor((booking) => booking.contact.fullName, {
        id: 'contact',
        header: t('columns.contact'),
        sortFn: 'text',
        cell: ({ row }) => (
          <div className="min-w-36">
            <p>{row.original.contact.fullName}</p>
            <p className="text-xs whitespace-nowrap text-ink-muted tabular">
              {phoneLabel(row.original.contact.phone)}
            </p>
          </div>
        ),
      }),
      col.accessor((booking) => `${booking.tour.startDate} ${booking.tour.title}`, {
        id: 'tour',
        header: t('columns.tour'),
        cell: ({ row }) => (
          <div className="min-w-40">
            <p>{row.original.tour.title}</p>
            <p className="text-xs text-ink-muted tabular">
              {formatShortDate(row.original.tour.startDate)}
            </p>
          </div>
        ),
      }),
      col.accessor('createdAt', {
        header: t('columns.createdAt'),
        meta: { nowrap: true },
        cell: ({ getValue }) => (
          <span className="tabular">{formatShortDate(istanbulDate(getValue()))}</span>
        ),
      }),
      col.accessor(
        (booking) => {
          const guests = countGuests(booking.rooms)
          return guests.adults + guests.children + guests.infants
        },
        { id: 'guests', header: t('columns.guests'), meta: { align: 'right' } },
      ),
      col.accessor('status', {
        header: t('columns.status'),
        cell: ({ getValue }) => <StatusBadge status={getValue()} />,
      }),
      col.accessor(
        (booking) =>
          booking.status === 'pending_payment' && booking.holdExpiresAt
            ? booking.holdExpiresAt
            : '',
        {
          id: 'deadline',
          header: t('columns.deadline'),
          meta: { nowrap: true },
          cell: ({ getValue }) => {
            const hold = getValue()
            if (!hold) return <span className="text-ink-muted">—</span>
            const urgent = new Date(hold).getTime() - now.getTime() < HOLD_WARNING_MS
            return (
              <span className={cn('text-xs tabular', urgent && 'font-medium text-warning')}>
                {durationUntil(hold, now)}
              </span>
            )
          },
        },
      ),
      col.accessor('total', {
        header: t('columns.total'),
        meta: { align: 'right', nowrap: true },
        cell: ({ row }) => formatMoney(row.original.total, row.original.currency),
      }),
      col.accessor('paid', {
        header: t('columns.paid'),
        meta: { align: 'right', nowrap: true },
        cell: ({ row }) => formatMoney(row.original.paid, row.original.currency),
      }),
      col.accessor((booking) => booking.total - booking.paid, {
        id: 'balance',
        header: t('columns.balance'),
        meta: { align: 'right', nowrap: true },
        cell: ({ row, getValue }) => (
          <span className={cn(getValue() > 0 ? 'font-medium' : 'text-ink-muted')}>
            {formatMoney(getValue(), row.original.currency)}
          </span>
        ),
      }),
      col.accessor('source', {
        header: t('columns.source'),
        cell: ({ row }) => t(`admin:source.${row.original.source}`),
      }),
    ],
    [t, now],
  )
}
