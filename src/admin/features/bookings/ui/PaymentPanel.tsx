import { useTranslation } from 'react-i18next'
import { Check, Paperclip, Plus } from 'lucide-react'
import type { AdminBookingDetail } from '@/entities/api'
import { usePriceLineLabel } from '@/entities/booking'
import { cn } from '@/shared/lib/cn'
import { formatDate } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { Button } from '@/shared/ui'
import { Panel } from '@/admin/shared/ui'
import { paymentPlan } from '../model/plan'

/**
 * Price, the deposit-and-installments plan with what is covered, and every recorded payment.
 * "Ödeme ekle" is offered while the booking still owes money and holds its places.
 */
export function PaymentPanel({
  detail,
  canRecord,
  onRecord,
}: {
  detail: AdminBookingDetail
  canRecord: boolean
  onRecord: () => void
}) {
  const { t } = useTranslation(['adminBookings', 'admin'])
  const { booking, price, payments, tour } = detail
  const label = usePriceLineLabel(tour)
  const money = (amount: number) => formatMoney(amount, booking.currency)
  const balance = booking.total - booking.paid
  const plan = paymentPlan(price, booking.paid)
  const takesPayments =
    (booking.status === 'pending_payment' || booking.status === 'deposit_paid') && balance > 0

  return (
    <Panel
      title={t('payment.title')}
      actions={
        canRecord && takesPayments ? (
          <Button size="sm" onClick={onRecord}>
            <Plus aria-hidden className="size-4" />
            {t('payment.add')}
          </Button>
        ) : undefined
      }
    >
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {(
          [
            ['total', booking.total],
            ['paid', booking.paid],
            ['balance', balance],
            ['deposit', booking.deposit],
          ] as const
        ).map(([key, amount]) => (
          <div key={key}>
            <dt className="text-xs text-ink-muted">{t(`payment.summary.${key}`)}</dt>
            <dd
              className={cn(
                'mt-1 text-lg font-semibold tabular',
                key === 'balance' && balance > 0 && 'text-warning',
              )}
            >
              {money(amount)}
            </dd>
          </div>
        ))}
      </dl>
      <progress
        aria-label={t('payment.progress')}
        value={booking.paid}
        max={Math.max(booking.total, 1)}
        className="mt-4 block h-2 w-full appearance-none overflow-hidden rounded-full bg-surface [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-surface [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary"
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="payment-plan">
          <h3 id="payment-plan" className="mb-2 text-xs font-medium tracking-wide text-ink-muted">
            {t('payment.plan')}
          </h3>
          <ol className="flex flex-col">
            {plan.map((step) => (
              <li
                key={step.index}
                className="flex items-center justify-between gap-3 border-b border-border py-2 text-sm last:border-b-0"
              >
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className={cn(
                      'grid size-5 place-items-center rounded-full border',
                      step.state === 'paid' && 'border-primary bg-primary text-on-primary',
                      step.state === 'partial' && 'border-primary',
                      step.state === 'open' && 'border-border',
                    )}
                  >
                    {step.state === 'paid' && <Check className="size-3" />}
                  </span>
                  {step.kind === 'deposit'
                    ? t('payment.depositStep', { rate: Math.round(tour.depositRate * 100) })
                    : t('payment.installmentStep', { index: step.index })}
                </span>
                <span className="text-right tabular">
                  {money(step.amount)}
                  <span className="block text-xs text-ink-muted">
                    {t(`payment.stepState.${step.state}`, { amount: money(step.covered) })}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="price-lines">
          <h3 id="price-lines" className="mb-2 text-xs font-medium tracking-wide text-ink-muted">
            {t('payment.lines')}
          </h3>
          <ul className="flex flex-col">
            {price.lines.map((line) => (
              <li
                key={`${line.kind}-${line.refId}`}
                className="flex justify-between gap-3 border-b border-border py-2 text-sm last:border-b-0"
              >
                <span>{label(line)}</span>
                <span className="tabular">{money(line.total)}</span>
              </li>
            ))}
            {price.total !== booking.total && (
              <li className="flex justify-between gap-3 py-2 text-sm">
                <span>{t('payment.adjustment')}</span>
                <span className="tabular">{money(booking.total - price.total)}</span>
              </li>
            )}
          </ul>
        </section>
      </div>

      <section aria-labelledby="payment-history" className="mt-6">
        <h3 id="payment-history" className="mb-2 text-xs font-medium tracking-wide text-ink-muted">
          {t('payment.history')}
        </h3>
        {payments.length === 0 ? (
          <p className="text-sm text-ink-muted">{t('payment.noPayments')}</p>
        ) : (
          <div className="-mx-5 overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">{t('payment.history')}</caption>
              <thead>
                <tr className="text-left text-xs text-ink-muted">
                  <th scope="col" className="px-5 pb-2 font-medium">
                    {t('payment.date')}
                  </th>
                  <th scope="col" className="px-3 pb-2 text-right font-medium">
                    {t('payment.amount')}
                  </th>
                  <th scope="col" className="px-3 pb-2 font-medium">
                    {t('payment.method')}
                  </th>
                  <th scope="col" className="px-3 pb-2 font-medium">
                    {t('payment.recordedBy')}
                  </th>
                  <th scope="col" className="px-5 pb-2 font-medium">
                    {t('payment.note')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="border-t border-border">
                    <td className="px-5 py-2 whitespace-nowrap tabular">
                      {formatDate(payment.paidAt)}
                    </td>
                    <td className="px-3 py-2 text-right font-medium whitespace-nowrap tabular">
                      {money(payment.amount)}
                    </td>
                    <td className="px-3 py-2">{t(`admin:paymentMethod.${payment.method}`)}</td>
                    <td className="px-3 py-2">{payment.recordedBy}</td>
                    <td className="px-5 py-2 text-ink-muted">
                      {payment.note}
                      {payment.receiptName && (
                        <span className="mt-0.5 flex items-center gap-1 text-xs">
                          <Paperclip aria-hidden className="size-3" />
                          {payment.receiptName}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </Panel>
  )
}
