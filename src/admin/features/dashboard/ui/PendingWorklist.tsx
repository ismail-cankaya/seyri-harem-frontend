import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { AdminBooking } from '@/entities/api'
import { formatMoney } from '@/shared/lib/money'
import { cn } from '@/shared/lib/cn'
import { durationUntil, formatShortDate } from '@/admin/shared/lib'
import { AdminLink } from '@/admin/shared/routing'
import { EmptyState, StatusBadge } from '@/admin/shared/ui'

const HOLD_WARNING_MS = 12 * 3_600_000

type Row = { booking: AdminBooking; balance: string; deadline: string; urgent: boolean }

function ReferenceLink({ booking }: { booking: AdminBooking }) {
  return (
    <AdminLink
      to="bookingDetail"
      params={{ reference: booking.reference }}
      className="font-medium whitespace-nowrap tabular hover:underline"
    >
      {booking.reference}
    </AdminLink>
  )
}

/**
 * Bookings owing money, most urgent first; each links to its booking. A table from tablet width
 * up, a stacked list on phones.
 */
export function PendingWorklist({
  bookings,
  limit = 8,
}: {
  bookings: AdminBooking[]
  limit?: number
}) {
  const { t } = useTranslation('adminDashboard')
  // One clock for the list while it is on screen.
  const [now] = useState(() => new Date())
  if (bookings.length === 0) {
    return <EmptyState title={t('worklist.empty')} body={t('worklist.emptyBody')} />
  }

  const rows: Row[] = bookings.slice(0, limit).map((booking) => {
    const hold = booking.status === 'pending_payment' ? booking.holdExpiresAt : null
    return {
      booking,
      balance: formatMoney(booking.total - booking.paid, booking.currency),
      deadline: hold
        ? t('worklist.holdLeft', { time: durationUntil(hold, now) })
        : t('worklist.beforeDeparture', { date: formatShortDate(booking.tour.startDate) }),
      urgent: hold !== null && new Date(hold).getTime() - now.getTime() < HOLD_WARNING_MS,
    }
  })
  const deadlineClass = (urgent: boolean) =>
    cn('text-xs tabular', urgent ? 'font-medium text-warning' : 'text-ink-muted')

  return (
    <div>
      <ul className="-mx-5 sm:hidden">
        {rows.map(({ booking, balance, deadline, urgent }) => (
          <li key={booking.reference} className="border-t border-border px-5 py-3 first:border-t-0">
            <div className="flex items-baseline justify-between gap-3">
              <ReferenceLink booking={booking} />
              <span className="font-medium tabular">{balance}</span>
            </div>
            <p className="mt-0.5 text-sm">
              {booking.contact.fullName} · {booking.tour.title}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
              <StatusBadge status={booking.status} />
              <span className={deadlineClass(urgent)}>{deadline}</span>
            </div>
          </li>
        ))}
      </ul>

      <div className="-mx-5 hidden overflow-x-auto sm:block">
        <table className="w-full text-sm">
          <caption className="sr-only">{t('worklist.title')}</caption>
          <thead>
            <tr className="text-left text-xs text-ink-muted">
              <th scope="col" className="px-5 pb-2 font-medium">
                {t('worklist.booking')}
              </th>
              <th scope="col" className="px-3 pb-2 font-medium">
                {t('worklist.tour')}
              </th>
              <th scope="col" className="px-3 pb-2 font-medium">
                {t('worklist.status')}
              </th>
              <th scope="col" className="px-3 pb-2 text-right font-medium">
                {t('worklist.balance')}
              </th>
              <th scope="col" className="px-5 pb-2 font-medium">
                {t('worklist.deadline')}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ booking, balance, deadline, urgent }) => (
              <tr key={booking.reference} className="border-t border-border">
                <td className="px-5 py-2.5">
                  <ReferenceLink booking={booking} />
                  <p className="text-xs text-ink-muted">{booking.contact.fullName}</p>
                </td>
                <td className="px-3 py-2.5">
                  <p>{booking.tour.title}</p>
                  <p className="text-xs text-ink-muted tabular">
                    {formatShortDate(booking.tour.startDate)}
                  </p>
                </td>
                <td className="px-3 py-2.5">
                  <StatusBadge status={booking.status} />
                </td>
                <td className="px-3 py-2.5 text-right font-medium whitespace-nowrap tabular">
                  {balance}
                </td>
                <td className={cn('px-5 py-2.5', deadlineClass(urgent))}>{deadline}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {bookings.length > limit && (
        <p className="pt-3 text-sm">
          <AdminLink to="bookings" query={{ view: 'due' }} className="underline underline-offset-4">
            {t('worklist.all', { count: bookings.length })}
          </AdminLink>
        </p>
      )}
    </div>
  )
}
