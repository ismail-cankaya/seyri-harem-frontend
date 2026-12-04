import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { MessageCircle, Phone } from 'lucide-react'
import { ApiError, useCustomerQuery } from '@/entities/api'
import { countGuests } from '@/entities/booking'
import { telHrefTo, whatsappHrefTo } from '@/shared/config/site'
import { formatMoney } from '@/shared/lib/money'
import { buttonClasses } from '@/shared/ui'
import { formatPhone, formatShortDate } from '@/admin/shared/lib'
import { AdminLink } from '@/admin/shared/routing'
import {
  EmptyState,
  ErrorState,
  PageHeader,
  PageLoading,
  Panel,
  StatCard,
  StatusBadge,
} from '@/admin/shared/ui'
import { CustomerKindBadge } from '../ui/CustomerKindBadge'

/** One customer: contact, what they booked and paid, every booking and payment. */
export function CustomerDetailPage() {
  const { id = '' } = useParams()
  const { t } = useTranslation(['adminCustomers', 'admin'])
  const query = useCustomerQuery(id)
  const crumbs = [{ label: t('title'), to: 'customers' as const }]

  if (query.error instanceof ApiError && query.error.code === 'not_found') {
    return (
      <>
        <PageHeader title={t('detail.notFound')} breadcrumbs={crumbs} />
        <EmptyState title={t('detail.notFound')} body={t('detail.notFoundBody')} />
      </>
    )
  }
  if (query.isError) {
    return (
      <>
        <PageHeader title={t('title')} breadcrumbs={crumbs} />
        <ErrorState onRetry={() => void query.refetch()} />
      </>
    )
  }
  if (!query.data) {
    return (
      <>
        <PageHeader title={t('title')} breadcrumbs={crumbs} />
        <PageLoading />
      </>
    )
  }

  const { customer, bookings, payments } = query.data
  const th = 'px-3 pb-2 font-medium first:pl-5 last:pr-5'
  const td = 'px-3 py-2.5 first:pl-5 last:pr-5'

  return (
    <>
      <PageHeader
        title={customer.fullName}
        description={t(`kindHint.${customer.kind}`)}
        breadcrumbs={crumbs}
        actions={<CustomerKindBadge kind={customer.kind} />}
      />

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard
          label={t('detail.stats.bookings')}
          value={customer.bookingCount}
          hint={t('detail.stats.bookingsHint', { count: customer.activeBookings })}
        />
        <StatCard
          label={t('detail.stats.paid')}
          value={
            customer.paid.length === 0
              ? '–'
              : customer.paid.map((entry) => formatMoney(entry.amount, entry.currency)).join(' · ')
          }
          hint={t('detail.stats.paidHint', { count: payments.length })}
          tone={customer.paid.length > 0 ? 'success' : 'neutral'}
        />
        <StatCard
          label={t('detail.stats.last')}
          value={
            customer.lastBookingAt ? formatShortDate(customer.lastBookingAt.slice(0, 10)) : '–'
          }
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
          <Panel title={t('detail.history')} bodyClassName="px-0 py-3">
            {bookings.length === 0 ? (
              <p className="px-5 text-sm text-ink-muted">{t('noBookings')}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <caption className="sr-only">{t('detail.history')}</caption>
                  <thead>
                    <tr className="text-left text-xs text-ink-muted">
                      <th scope="col" className={th}>
                        {t('detail.historyColumns.reference')}
                      </th>
                      <th scope="col" className={th}>
                        {t('detail.historyColumns.tour')}
                      </th>
                      <th scope="col" className={`${th} text-right`}>
                        {t('detail.historyColumns.guests')}
                      </th>
                      <th scope="col" className={th}>
                        {t('detail.historyColumns.status')}
                      </th>
                      <th scope="col" className={`${th} text-right`}>
                        {t('detail.historyColumns.total')}
                      </th>
                      <th scope="col" className={`${th} text-right`}>
                        {t('detail.historyColumns.paid')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => {
                      const guests = countGuests(booking.rooms)
                      return (
                        <tr key={booking.reference} className="border-t border-border">
                          <td className={`${td} whitespace-nowrap`}>
                            <AdminLink
                              to="bookingDetail"
                              params={{ reference: booking.reference }}
                              className="font-medium tabular underline-offset-4 hover:underline"
                            >
                              {booking.reference}
                            </AdminLink>
                            <span className="block text-xs text-ink-muted tabular">
                              {formatShortDate(booking.createdAt.slice(0, 10))}
                            </span>
                          </td>
                          <td className={`${td} min-w-40`}>
                            {booking.tour.title}
                            <span className="block text-xs text-ink-muted tabular">
                              {formatShortDate(booking.tour.startDate)}
                            </span>
                          </td>
                          <td className={`${td} text-right tabular`}>
                            {guests.adults + guests.children + guests.infants}
                          </td>
                          <td className={td}>
                            <StatusBadge status={booking.status} />
                          </td>
                          <td className={`${td} text-right whitespace-nowrap tabular`}>
                            {formatMoney(booking.total, booking.currency)}
                          </td>
                          <td className={`${td} text-right whitespace-nowrap tabular`}>
                            {formatMoney(booking.paid, booking.currency)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel title={t('detail.payments')} bodyClassName="px-0 py-3">
            {payments.length === 0 ? (
              <p className="px-5 text-sm text-ink-muted">{t('detail.noPayments')}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <caption className="sr-only">{t('detail.payments')}</caption>
                  <thead>
                    <tr className="text-left text-xs text-ink-muted">
                      <th scope="col" className={th}>
                        {t('detail.paymentColumns.paidAt')}
                      </th>
                      <th scope="col" className={`${th} text-right`}>
                        {t('detail.paymentColumns.amount')}
                      </th>
                      <th scope="col" className={th}>
                        {t('detail.paymentColumns.method')}
                      </th>
                      <th scope="col" className={th}>
                        {t('detail.paymentColumns.reference')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment) => (
                      <tr key={payment.id} className="border-t border-border">
                        <td className={`${td} whitespace-nowrap tabular`}>
                          {formatShortDate(payment.paidAt)}
                        </td>
                        <td className={`${td} text-right font-medium whitespace-nowrap tabular`}>
                          {formatMoney(payment.amount, payment.currency)}
                        </td>
                        <td className={td}>{t(`admin:paymentMethod.${payment.method}`)}</td>
                        <td className={`${td} tabular`}>{payment.bookingReference}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>

        <Panel title={t('detail.contact')} className="xl:self-start">
          <dl className="flex flex-col gap-3 text-sm">
            <div>
              <dt className="text-xs text-ink-muted">{t('detail.phone')}</dt>
              <dd className="mt-0.5 tabular">{formatPhone(customer.phone)}</dd>
            </div>
            {customer.email && (
              <div>
                <dt className="text-xs text-ink-muted">{t('detail.email')}</dt>
                <dd className="mt-0.5 break-all">{customer.email}</dd>
              </div>
            )}
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={whatsappHrefTo(customer.phone)}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses('primary', 'sm')}
            >
              <MessageCircle aria-hidden className="size-4" />
              {t('detail.whatsapp')}
            </a>
            <a href={telHrefTo(customer.phone)} className={buttonClasses('outline', 'sm')}>
              <Phone aria-hidden className="size-4" />
              {t('detail.call')}
            </a>
          </div>
        </Panel>
      </div>
    </>
  )
}
