import { useTranslation } from 'react-i18next'
import type { TourWithAvailability } from '@/entities/api'
import { AvailabilityBadge } from '@/entities/booking'
import { startingPrice } from '@/entities/tour'
import { parseISODate } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { LocalizedLink } from '@/shared/routing'
import { QueryError } from '@/shared/ui'

const monthShort = new Intl.DateTimeFormat('tr-TR', { month: 'short', timeZone: 'UTC' })

/**
 * "Sıradaki kalkışlar": the next departures at a glance, like an airport board. The one bold
 * element of the home page (design plan, phase 1).
 */
export function DepartureBoard({
  tours,
  loading,
  error = false,
  onRetry,
}: {
  tours: TourWithAvailability[]
  loading: boolean
  error?: boolean
  onRetry?: () => void
}) {
  const { t } = useTranslation(['home', 'domain'])

  return (
    <div className="rounded-xl bg-bg p-5 text-ink shadow-card md:p-7">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-2xl">{t('board.title')}</h3>
        <LocalizedLink
          to="tours"
          className="text-sm text-accent-ink underline-offset-4 hover:underline"
        >
          {t('board.all')}
        </LocalizedLink>
      </div>

      {error ? (
        <QueryError onRetry={onRetry} className="mt-5" />
      ) : loading ? (
        <ul aria-label={t('board.loading')} aria-busy="true" className="mt-5 flex flex-col gap-3">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="h-16 animate-pulse rounded-sm bg-surface" />
          ))}
        </ul>
      ) : tours.length === 0 ? (
        <p className="mt-5 text-ink-muted">{t('board.empty')}</p>
      ) : (
        <ol className="mt-4 divide-y divide-border">
          {tours.map((tour) => {
            const start = parseISODate(tour.startDate)
            const price = startingPrice(tour)
            return (
              <li key={tour.id}>
                <LocalizedLink
                  to="tourDetail"
                  params={{ slug: tour.slug }}
                  className="group grid grid-cols-[3.5rem_1fr] items-center gap-4 py-4"
                >
                  <span className="flex flex-col items-center rounded-sm bg-surface py-2 leading-none">
                    <span className="font-display text-2xl tabular">{start.getUTCDate()}</span>
                    <span className="mt-1 text-xs text-ink-muted">{monthShort.format(start)}</span>
                  </span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-medium group-hover:underline group-hover:underline-offset-4">
                        {tour.title}
                      </span>
                      <AvailabilityBadge availability={tour.availability} />
                    </span>
                    <span className="text-sm text-ink-muted">
                      {t('domain:nightsSplit', {
                        madinah: tour.madinahNights,
                        makkah: tour.makkahNights,
                      })}
                    </span>
                    {price !== null && (
                      <span className="text-sm tabular">
                        {t('domain:fromPrice', { price: formatMoney(price, tour.currency) })}
                      </span>
                    )}
                  </span>
                </LocalizedLink>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
