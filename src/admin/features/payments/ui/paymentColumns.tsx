import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Paperclip } from 'lucide-react'
import type { AdminPayment } from '@/entities/api'
import { formatMoney } from '@/shared/lib/money'
import { formatShortDate } from '@/admin/shared/lib'
import { AdminLink } from '@/admin/shared/routing'
import { adminColumns, type AdminColumn } from '@/admin/shared/ui'

const col = adminColumns<AdminPayment>()

export function usePaymentColumns(): AdminColumn<AdminPayment>[] {
  const { t } = useTranslation(['adminPayments', 'admin'])
  return useMemo(
    () => [
      col.accessor('paidAt', {
        header: t('columns.paidAt'),
        meta: { nowrap: true },
        cell: ({ row }) => <span className="tabular">{formatShortDate(row.original.paidAt)}</span>,
      }),
      col.accessor('amount', {
        header: t('columns.amount'),
        enableHiding: false,
        meta: { align: 'right', nowrap: true },
        cell: ({ row }) => (
          <span className="font-medium tabular">
            {formatMoney(row.original.amount, row.original.currency)}
          </span>
        ),
      }),
      col.accessor('method', {
        header: t('columns.method'),
        cell: ({ row }) => t(`admin:paymentMethod.${row.original.method}`),
      }),
      col.accessor('bookingReference', {
        header: t('columns.booking'),
        meta: { nowrap: true },
        cell: ({ row }) => (
          <AdminLink
            to="bookingDetail"
            params={{ reference: row.original.bookingReference }}
            className="font-medium tabular underline-offset-4 hover:underline"
          >
            {row.original.bookingReference}
          </AdminLink>
        ),
      }),
      col.accessor('contactName', { header: t('columns.contact'), sortFn: 'text' }),
      col.accessor('tourTitle', { header: t('columns.tour'), sortFn: 'text' }),
      col.accessor('recordedBy', { header: t('columns.recordedBy'), sortFn: 'text' }),
      col.accessor((payment) => payment.note ?? '', {
        id: 'note',
        header: t('columns.note'),
        enableSorting: false,
        cell: ({ row }) => (
          <div className="max-w-64 text-ink-muted">
            {row.original.note}
            {row.original.receiptName && (
              <span className="mt-0.5 flex items-center gap-1 text-xs">
                <Paperclip aria-hidden className="size-3" />
                {row.original.receiptName}
              </span>
            )}
          </div>
        ),
      }),
    ],
    [t],
  )
}
