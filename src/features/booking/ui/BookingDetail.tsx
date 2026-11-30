import { useTranslation } from 'react-i18next'
import { MessageCircle } from 'lucide-react'
import type { BookingView } from '@/entities/api'
import { describeRooms, type BookingStatus } from '@/entities/booking'
import { ageGroupOn } from '@/entities/passenger'
import { formatDateRange } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { Badge, buttonClasses, type BadgeTone } from '@/shared/ui'
import { PriceSummary } from './PriceSummary'

const STATUS_TONE: Record<BookingStatus, BadgeTone> = {
  pending_payment: 'warning',
  deposit_paid: 'accent',
  paid: 'success',
  completed: 'neutral',
  cancelled: 'danger',
  expired: 'danger',
}

const holdFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Istanbul',
})

/**
 * A booking as its owner sees it (lookup and account pages). Passport numbers are never shown
 * here; only names and age groups.
 */
export function BookingDetail({ view }: { view: BookingView }) {
  const { t } = useTranslation(['booking', 'domain'])
  const { booking, tour, price, instruction } = view
  const money = (amount: number) => formatMoney(amount, booking.currency)
  const whatsapp =
    instruction.type === 'whatsapp'
      ? `https://wa.me/${instruction.phoneE164.replace(/\D/g, '')}?text=${encodeURIComponent(instruction.message)}`
      : null

  return (
    <article className="grid gap-10 lg:grid-cols-[1fr_22rem]">
      <div className="flex flex-col gap-8">
        <header className="flex flex-col gap-3">
          <p className="font-display text-4xl tracking-wide tabular">{booking.reference}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone={STATUS_TONE[booking.status]}>
              {t(`domain:bookingStatus.${booking.status}`)}
            </Badge>
            <span className="text-ink-muted">
              {tour.title},{' '}
              <span className="tabular">{formatDateRange(tour.startDate, tour.endDate)}</span>
            </span>
          </div>
          {booking.status === 'pending_payment' && booking.holdExpiresAt && (
            <p className="text-sm text-warning">
              {t('detail.holdUntil', {
                date: holdFormatter.format(new Date(booking.holdExpiresAt)),
              })}
            </p>
          )}
        </header>

        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-card bg-surface p-4">
            <dt className="text-sm text-ink-muted">{t('detail.paid')}</dt>
            <dd className="mt-1 text-xl tabular">{money(booking.paid)}</dd>
          </div>
          <div className="rounded-card bg-surface p-4">
            <dt className="text-sm text-ink-muted">{t('detail.remaining')}</dt>
            <dd className="mt-1 text-xl tabular">
              {money(Math.max(0, booking.total - booking.paid))}
            </dd>
          </div>
        </dl>

        <section aria-labelledby="detail-stay">
          <h2 id="detail-stay" className="text-2xl">
            {t('detail.stay')}
          </h2>
          <p className="mt-2">{describeRooms(tour, booking.rooms)}</p>
        </section>

        {booking.passengers.length > 0 && (
          <section aria-labelledby="detail-guests">
            <h2 id="detail-guests" className="text-2xl">
              {t('detail.guests')}
            </h2>
            <ol className="mt-3 divide-y divide-border border-y border-border">
              {booking.passengers.map((passenger, index) => (
                <li key={index} className="flex justify-between gap-4 py-3">
                  <span>
                    {passenger.firstName} {passenger.lastName}
                  </span>
                  <span className="text-sm text-ink-muted">
                    {t(`guests.group.${ageGroupOn(passenger.birthDate, tour.startDate)}`)}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noreferrer"
            className={buttonClasses('whatsapp', 'lg', 'self-start')}
          >
            <MessageCircle aria-hidden className="size-5" />
            {t('detail.contactUs')}
          </a>
        )}
      </div>

      <aside aria-label={t('summary.title')}>
        <div className="rounded-xl border border-border bg-surface-raised p-6 lg:sticky lg:top-24">
          <PriceSummary tour={tour} price={price} />
        </div>
      </aside>
    </article>
  )
}
