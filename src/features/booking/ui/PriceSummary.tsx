import { useTranslation } from 'react-i18next'
import type { PriceBreakdown } from '@/entities/booking'
import type { Tour } from '@/entities/tour'
import { formatDateRange } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { usePriceLineLabel } from './usePriceLineLabel'

/** Running total shown beside every step (and in a sheet on phones). */
export function PriceSummary({ tour, price }: { tour: Tour; price: PriceBreakdown }) {
  const { t } = useTranslation('booking')
  const label = usePriceLineLabel(tour)
  const money = (amount: number) => formatMoney(amount, price.currency)

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="font-display text-xl">{tour.title}</p>
        <p className="text-sm text-ink-muted tabular">
          {formatDateRange(tour.startDate, tour.endDate)}
        </p>
      </div>

      {price.lines.length === 0 ? (
        <p className="text-sm text-ink-muted">{t('summary.empty')}</p>
      ) : (
        <>
          <ul className="flex flex-col gap-2 text-sm">
            {price.lines.map((line) => (
              <li key={`${line.kind}-${line.refId}`} className="flex justify-between gap-4">
                <span>{label(line)}</span>
                <span className="shrink-0 tabular">{money(line.total)}</span>
              </li>
            ))}
          </ul>
          <dl className="flex flex-col gap-2 border-t border-border pt-4">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="font-medium">{t('summary.total')}</dt>
              <dd className="font-display text-2xl tabular">{money(price.total)}</dd>
            </div>
            <div className="flex justify-between gap-4 text-sm">
              <dt>
                {t('summary.deposit', { rate: Math.round((price.deposit / price.total) * 100) })}
              </dt>
              <dd className="tabular">{money(price.deposit)}</dd>
            </div>
            <div className="flex justify-between gap-4 text-sm text-ink-muted">
              <dt>{t('summary.installments', { count: price.installments.length })}</dt>
              <dd className="tabular">
                {price.installments.length} × {money(price.installments[0] ?? 0)}
              </dd>
            </div>
          </dl>
        </>
      )}
      <p className="text-xs leading-relaxed text-ink-muted">{t('summary.noPaymentNow')}</p>
    </div>
  )
}
