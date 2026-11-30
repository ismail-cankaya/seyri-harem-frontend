import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import type { TourWithAvailability } from '@/entities/api'
import { formatMoney } from '@/shared/lib/money'
import { Badge } from '@/shared/ui'

/** Room types with their features, prices and what is left (ADR-0005). */
export function RoomCards({ tour }: { tour: TourWithAvailability }) {
  const { t } = useTranslation(['tourDetail', 'domain'])
  const money = (amount: number) => formatMoney(amount, tour.currency)
  const fixed = tour.roomMode === 'fixed'

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {tour.rooms.map((room) => {
        const left = tour.availability.rooms.find((item) => item.roomId === room.id)
        const soldOut = !left || left.bedsFree <= 0
        return (
          <li
            key={room.id}
            className="flex flex-col rounded-card border border-border bg-surface-raised p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-2xl">{t(`domain:roomType.${room.roomType}`)}</h3>
                <p className="text-sm text-ink-muted">
                  {t('rooms.capacity', { count: room.capacity })}
                </p>
              </div>
              {soldOut ? (
                <Badge tone="danger">{t('rooms.soldOut')}</Badge>
              ) : (
                left.roomsFree > 0 &&
                left.roomsFree <= 3 && (
                  <Badge tone="warning">{t('rooms.roomsLeft', { count: left.roomsFree })}</Badge>
                )
              )}
            </div>

            <ul className="mt-4 flex flex-col gap-1.5 text-sm">
              {room.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2">
                  <Check aria-hidden className="size-4 shrink-0 text-accent" />
                  {feature}
                </li>
              ))}
            </ul>

            <dl className="mt-6 flex flex-col divide-y divide-border border-t border-border text-sm">
              {fixed ? (
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt>
                    {t('rooms.package')}{' '}
                    <span className="text-ink-muted">({t('rooms.packageNote')})</span>
                  </dt>
                  <dd className="text-lg font-medium tabular">{money(room.sharedPrice ?? 0)}</dd>
                </div>
              ) : (
                <>
                  {room.privatePrice !== null && (
                    <div className="flex items-baseline justify-between gap-4 py-3">
                      <dt>
                        {t('rooms.private')}
                        <span className="block text-ink-muted">
                          {t('rooms.privateNote', {
                            perPerson: money(Math.round(room.privatePrice / room.capacity)),
                          })}
                        </span>
                      </dt>
                      <dd className="text-lg font-medium tabular">{money(room.privatePrice)}</dd>
                    </div>
                  )}
                  {room.sharedPrice !== null && (
                    <div className="flex items-baseline justify-between gap-4 py-3">
                      <dt>
                        {t('rooms.shared')}
                        <span className="block text-ink-muted">{t('rooms.sharedNote')}</span>
                      </dt>
                      <dd className="text-lg font-medium tabular">{money(room.sharedPrice)}</dd>
                    </div>
                  )}
                </>
              )}
              <div className="flex justify-between gap-4 py-2 text-ink-muted">
                <dt>{t('rooms.child')}</dt>
                <dd className="tabular">{money(room.childPrice)}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2 text-ink-muted">
                <dt>{t('rooms.infant')}</dt>
                <dd className="tabular">{money(room.infantPrice)}</dd>
              </div>
            </dl>
          </li>
        )
      })}
    </ul>
  )
}
