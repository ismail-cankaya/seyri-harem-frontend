import { useTranslation } from 'react-i18next'
import type { TourWithAvailability } from '@/entities/api'
import { AvailabilityBadge, fitsParty } from '@/entities/booking'
import { startingPrice } from '@/entities/tour'
import { formatDateRange } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { LocalizedLink } from '@/shared/routing'
import { buttonClasses } from '@/shared/ui'
import type { TourSearch } from '../model/search'

/** The selected tour next to the calendar: dates, nights, hotels, price and the booking CTA. */
export function TourSummary({
  tour,
  search,
}: {
  tour: TourWithAvailability
  search: Pick<TourSearch, 'adults' | 'children' | 'infants'>
}) {
  const { t } = useTranslation(['tours', 'domain'])
  const seated = search.adults + search.children
  const price = startingPrice(tour)
  const bookable = fitsParty(tour.availability, seated)
  const guests = (['adults', 'children', 'infants'] as const)
    .filter((key) => search[key] > 0)
    .map((key) => t(`domain:guests.${key}`, { count: search[key] }))
    .join(', ')

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-sm text-accent-ink">{t(`domain:packageTier.${tour.packageTier}`)}</p>
        <h3 className="mt-1 text-2xl">{tour.title}</h3>
        <p className="mt-2 tabular">{formatDateRange(tour.startDate, tour.endDate)}</p>
        <p className="text-sm text-ink-muted">
          {t('domain:nightsSplit', { makkah: tour.makkahNights, madinah: tour.madinahNights })}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <AvailabilityBadge availability={tour.availability} seated={seated} />
        {price !== null && (
          <span className="text-sm tabular">
            {t('domain:fromPrice', { price: formatMoney(price, tour.currency) })}
          </span>
        )}
      </div>

      <div>
        <p className="text-sm text-ink-muted">{t('page.hotels')}</p>
        <ul className="mt-1 flex flex-col gap-1 text-sm">
          {tour.hotels.map((hotel) => (
            <li key={hotel.name}>
              {t(`domain:city.${hotel.city}`)}: {hotel.name},{' '}
              {t('domain:distanceToHaram', { distance: hotel.distanceToHaramM })}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-2">
        {bookable ? (
          <LocalizedLink
            to="booking"
            params={{ tourSlug: tour.slug }}
            query={{ adults: search.adults, children: search.children, infants: search.infants }}
            className={buttonClasses('accent', 'lg')}
          >
            {t('card.book')}
          </LocalizedLink>
        ) : (
          <span
            className={buttonClasses('accent', 'lg', 'pointer-events-none opacity-45')}
            aria-disabled="true"
          >
            {t('card.book')}
          </span>
        )}
        <p className="text-center text-sm text-ink-muted">{t('page.partyFor', { guests })}</p>
        <LocalizedLink
          to="tourDetail"
          params={{ slug: tour.slug }}
          className={buttonClasses('ghost', 'md')}
        >
          {t('card.details')}
        </LocalizedLink>
      </div>
    </div>
  )
}
