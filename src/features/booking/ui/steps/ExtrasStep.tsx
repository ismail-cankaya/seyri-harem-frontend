import { useTranslation } from 'react-i18next'
import type { ExtraSelection } from '@/entities/booking'
import type { Tour } from '@/entities/tour'
import { formatMoney } from '@/shared/lib/money'
import { NumberStepper } from '@/shared/ui'
import { extraMax } from '../../model/extras'

export function ExtrasStep({
  tour,
  extras,
  seated,
  onChange,
}: {
  tour: Tour
  extras: ExtraSelection[]
  seated: number
  onChange: (extras: ExtraSelection[]) => void
}) {
  const { t } = useTranslation(['booking', 'domain', 'common'])
  const quantity = (id: string) => extras.find((item) => item.extraId === id)?.quantity ?? 0
  const set = (id: string, value: number) =>
    onChange([
      ...extras.filter((item) => item.extraId !== id),
      ...(value > 0 ? [{ extraId: id, quantity: value }] : []),
    ])

  if (tour.extras.length === 0) return <p className="text-ink-muted">{t('extras.none')}</p>

  return (
    <div className="flex flex-col gap-6">
      <p className="text-ink-muted">{t('extras.intro')}</p>
      <ul className="divide-y divide-border border-y border-border">
        {tour.extras.map((extra) => {
          const what =
            extra.pricing === 'per_person'
              ? t('extras.quantityPerPerson')
              : t('extras.quantityPerBooking')
          const label = t('extras.quantityLabel', { name: extra.name, what })
          return (
            <li key={extra.id} className="grid gap-4 py-6 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <h3 className="text-xl">{extra.name}</h3>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-ink-muted">
                  {extra.description}
                </p>
                <p className="mt-2 text-sm tabular">
                  {formatMoney(extra.price, tour.currency)}{' '}
                  <span className="text-ink-muted">
                    {t(`domain:extraPricing.${extra.pricing}`)}
                  </span>
                </p>
              </div>
              <div className="flex items-center justify-between gap-4 md:flex-col md:items-end">
                <span aria-hidden className="text-sm text-ink-muted">
                  {what}
                </span>
                <NumberStepper
                  value={Math.min(quantity(extra.id), extraMax(extra, seated))}
                  min={0}
                  max={extraMax(extra, seated)}
                  onChange={(value) => set(extra.id, value)}
                  label={label}
                  decrementLabel={`${label}: ${t('common:actions.decrease')}`}
                  incrementLabel={`${label}: ${t('common:actions.increase')}`}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
