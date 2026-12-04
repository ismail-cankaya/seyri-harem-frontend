import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { AdminCustomer } from '@/entities/api'
import { formatMoney } from '@/shared/lib/money'
import { formatPhone, formatShortDate } from '@/admin/shared/lib'
import { AdminLink } from '@/admin/shared/routing'
import { adminColumns, type AdminColumn } from '@/admin/shared/ui'
import { CustomerKindBadge } from './CustomerKindBadge'

const col = adminColumns<AdminCustomer>()

export function useCustomerColumns(): AdminColumn<AdminCustomer>[] {
  const { t } = useTranslation('adminCustomers')
  return useMemo(
    () => [
      col.accessor('fullName', {
        header: t('columns.name'),
        enableHiding: false,
        sortFn: 'text',
        cell: ({ row }) => (
          <div className="flex min-w-44 items-center gap-2">
            <AdminLink
              to="customerDetail"
              params={{ id: row.original.id }}
              className="font-medium underline-offset-4 hover:underline"
            >
              {row.original.fullName}
            </AdminLink>
            <CustomerKindBadge kind={row.original.kind} />
          </div>
        ),
      }),
      col.accessor('phone', {
        header: t('columns.phone'),
        meta: { nowrap: true },
        cell: ({ row }) => <span className="tabular">{formatPhone(row.original.phone)}</span>,
      }),
      col.accessor((customer) => customer.email ?? '', {
        id: 'email',
        header: t('columns.email'),
        sortFn: 'text',
      }),
      col.accessor('bookingCount', { header: t('columns.bookings'), meta: { align: 'right' } }),
      col.accessor('activeBookings', { header: t('columns.active'), meta: { align: 'right' } }),
      col.accessor((customer) => customer.paid[0]?.amount ?? 0, {
        id: 'paid',
        header: t('columns.paid'),
        meta: { align: 'right', nowrap: true },
        cell: ({ row }) =>
          row.original.paid.length === 0 ? (
            <span className="text-ink-muted">–</span>
          ) : (
            <span className="flex flex-col tabular">
              {row.original.paid.map((entry) => (
                <span key={entry.currency}>{formatMoney(entry.amount, entry.currency)}</span>
              ))}
            </span>
          ),
      }),
      col.accessor((customer) => customer.lastBookingAt ?? '', {
        id: 'lastBooking',
        header: t('columns.lastBooking'),
        meta: { nowrap: true },
        cell: ({ row }) =>
          row.original.lastBookingAt ? (
            <span className="tabular">
              {formatShortDate(row.original.lastBookingAt.slice(0, 10))}
            </span>
          ) : (
            <span className="text-ink-muted">{t('noBookings')}</span>
          ),
      }),
    ],
    [t],
  )
}
