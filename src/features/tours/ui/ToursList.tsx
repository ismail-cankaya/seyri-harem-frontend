import { useTranslation } from 'react-i18next'
import type { TourWithAvailability } from '@/entities/api'
import { AvailabilityBadge } from '@/entities/booking'
import { startingPrice, totalNights } from '@/entities/tour'
import { formatDateRange } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { LocalizedLink } from '@/shared/routing'
import { buttonClasses } from '@/shared/ui'
import type { TourSearch } from '../model/search'

/** Tours as rows: the date leads, because the date is what visitors choose by. */
export function ToursList({
  tours,
  search,
}: {
  tours: TourWithAvailability[]
  search: Pick<TourSearch, 'adults' | 'children' | 'infants'>
}) {
  const { t } = useTranslation(['tours', 'domain'])
  const seated = search.adults + search.children

  return (
    <ul className="divide-y divide-border border-y border-border">
      {tours.map((tour) => {
        const price = startingPrice(tour)
        return (
          <li
            key={tour.id}
            className="grid gap-4 py-6 md:grid-cols-[13rem_1fr_auto] md:items-center md:gap-8"
          >
            <p className="font-display text-xl tabular">
              {formatDateRange(tour.startDate, tour.endDate)}
            </p>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-xl">
                  <LocalizedLink
                    to="tourDetail"
                    params={{ slug: tour.slug }}
                    className="hover:underline"
                  >
                    {tour.title}
                  </LocalizedLink>
                </h3>
                <span className="text-sm text-accent-ink">
                  {t(`domain:packageTier.${tour.packageTier}`)}
                </span>
                <AvailabilityBadge availability={tour.availability} seated={seated} />
              </div>
              <p className="mt-1 text-sm text-ink-muted">
                {t('domain:nights', { count: totalNights(tour) })}:{' '}
                {t('domain:nightsSplit', {
                  makkah: tour.makkahNights,
                  madinah: tour.madinahNights,
                })}
              </p>
              {price !== null && (
                <p className="mt-1 text-sm tabular">
                  {t('domain:fromPrice', { price: formatMoney(price, tour.currency) })}
                </p>
              )}
            </div>
            <LocalizedLink
              to="tourDetail"
              params={{ slug: tour.slug }}
              query={{
                adults: search.adults,
                children: search.children || undefined,
                infants: search.infants || undefined,
              }}
              className={buttonClasses('outline', 'md')}
            >
              {t('card.details')}
            </LocalizedLink>
          </li>
        )
      })}
    </ul>
  )
}
