import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { TourWithAvailability } from '@/entities/api'
import { AvailabilityBadge, fitsParty } from '@/entities/booking'
import { startingPrice } from '@/entities/tour'
import { formatDateRange } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { LocalizedLink } from '@/shared/routing'
import { buttonClasses } from '@/shared/ui'
import type { TourSearch } from '../model/search'
import { GuestPicker } from './GuestPicker'

type Guests = Pick<TourSearch, 'adults' | 'children' | 'infants'>

/** Sticky panel on desktop; on phones the same CTA sits in a bar at the bottom. */
export function BookingPanel({
  tour,
  initialGuests,
  bookable,
}: {
  tour: TourWithAvailability
  initialGuests: Guests
  bookable: boolean
}) {
  const { t } = useTranslation(['tourDetail', 'domain'])
  const [guests, setGuests] = useState(initialGuests)
  const price = startingPrice(tour)
  const seated = guests.adults + guests.children
  const canBook = bookable && fitsParty(tour.availability, seated)

  const cta = canBook ? (
    <LocalizedLink
      to="booking"
      params={{ tourSlug: tour.slug }}
      query={{ adults: guests.adults, children: guests.children, infants: guests.infants }}
      className={buttonClasses('accent', 'lg', 'w-full')}
    >
      {t('panel.cta')}
    </LocalizedLink>
  ) : (
    <span
      aria-disabled="true"
      className={buttonClasses('accent', 'lg', 'pointer-events-none w-full opacity-45')}
    >
      {t('panel.cta')}
    </span>
  )

  return (
    <>
      <div className="hidden rounded-xl border border-border bg-surface-raised p-6 lg:block">
        {price !== null && (
          <p>
            <span className="text-sm text-ink-muted">{t('panel.from')}</span>
            <span className="block font-display text-4xl tabular">
              {formatMoney(price, tour.currency)}
            </span>
          </p>
        )}
        <p className="mt-3 tabular">{formatDateRange(tour.startDate, tour.endDate)}</p>
        <div className="mt-3">
          <AvailabilityBadge availability={tour.availability} seated={seated} />
        </div>
        <GuestPicker value={guests} onChange={setGuests} className="mt-6" />
        <div className="mt-5">{cta}</div>
        <p className="mt-4 text-sm leading-relaxed text-ink-muted">{t('panel.note')}</p>
      </div>

      <div
        data-bottom-bar
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-border bg-bg/95 px-4 py-3 backdrop-blur-sm lg:hidden"
      >
        {price !== null && (
          <p className="leading-tight">
            <span className="text-xs text-ink-muted">{t('panel.from')}</span>
            <span className="block text-lg font-medium tabular">
              {formatMoney(price, tour.currency)}
            </span>
          </p>
        )}
        <div className="w-44">{cta}</div>
      </div>
    </>
  )
}
