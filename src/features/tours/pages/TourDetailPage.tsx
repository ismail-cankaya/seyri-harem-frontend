import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams, useSearchParams } from 'react-router'
import { Check, Minus } from 'lucide-react'
import { ApiError, useTourQuery } from '@/entities/api'
import { AvailabilityBadge } from '@/entities/booking'
import { isBookable, startingPrice } from '@/entities/tour'
import { formatDateRange, todayISO } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { Breadcrumbs, Container, NotFound, PhotoPlaceholder, type Crumb } from '@/shared/ui'
import { site } from '@/shared/config/site'
import { href } from '@/shared/routing'
import { breadcrumbJsonLd, crumbsToSchema, PageMeta, touristTripJsonLd } from '@/shared/seo'
import { PACKAGE_PHOTOS } from '../model/packages'
import { photos } from '@/shared/config/photos'
import { parseSearch } from '../model/search'
import { BookingPanel } from '../ui/BookingPanel'
import { NotifyDatesForm } from '../ui/NotifyDatesForm'
import { QuoteRequest } from '../ui/QuoteRequest'
import { RoomCards } from '../ui/RoomCards'

function Block({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <section aria-labelledby={id} className="border-t border-border py-10">
      <h2 id={id} className="text-3xl">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  )
}

export function TourDetailPage() {
  const { t } = useTranslation(['tourDetail', 'domain', 'common'])
  const { slug = '' } = useParams()
  const [params] = useSearchParams()
  const { data: tour, error, isPending } = useTourQuery(slug)

  if (error instanceof ApiError && error.code === 'not_found') return <NotFound />
  if (isPending || !tour) {
    return (
      <Container className="py-16">
        <div aria-busy="true" className="h-96 animate-pulse rounded-xl bg-surface" />
      </Container>
    )
  }

  const bookable = isBookable(tour, todayISO())
  const price = startingPrice(tour)
  // Worked example for one guest at the starting price.
  const deposit = price !== null ? Math.round(price * tour.depositRate) : 0
  const installment = price !== null ? Math.round((price - deposit) / tour.installmentCount) : 0
  const search = parseSearch(params)
  const path = href('tourDetail', { slug: tour.slug })
  const crumbs: Crumb[] = [
    { label: t('common:pages.home'), to: 'home' },
    { label: t('common:pages.tours'), to: 'tours' },
    { label: tour.title },
  ]

  return (
    <article className="pb-24 lg:pb-0">
      <PageMeta
        title={`${tour.title}, ${formatDateRange(tour.startDate, tour.endDate)}`}
        description={tour.summary}
        image={photos[PACKAGE_PHOTOS[tour.packageTier]].src}
        jsonLd={[
          breadcrumbJsonLd(crumbsToSchema(crumbs, path)),
          touristTripJsonLd({
            name: tour.title,
            description: tour.summary,
            url: `${site.url}${path}`,
            startDate: tour.startDate,
            endDate: tour.endDate,
            lowPrice: price,
            currency: tour.currency,
            soldOut: tour.availability.status === 'full',
          }),
        ]}
      />
      <Container className="pt-8 md:pt-12">
        <Breadcrumbs items={crumbs} />

        <header className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="text-accent-ink">{t(`domain:packageTier.${tour.packageTier}`)}</p>
            <h1 className="mt-2 text-display-sm md:text-display-lg">{tour.title}</h1>
            <p className="mt-4 text-xl tabular">{formatDateRange(tour.startDate, tour.endDate)}</p>
            <p className="mt-1 text-ink-muted">
              {t('domain:nightsSplit', { makkah: tour.makkahNights, madinah: tour.madinahNights })}.{' '}
              {t('departure', { city: tour.departureCity, airline: tour.airline })}
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <AvailabilityBadge availability={tour.availability} />
          </div>
        </header>

        {!bookable && (
          <p className="mt-6 rounded-card bg-surface p-4">
            {tour.status === 'completed' ? t('completed') : t('closed')}
          </p>
        )}

        <PhotoPlaceholder caption={tour.photoCaption} ratio="16/9" className="mt-8 rounded-xl" />
      </Container>

      <Container className="grid gap-12 py-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="max-w-2xl text-xl leading-relaxed">{tour.summary}</p>
          {tour.highlights.length > 0 && (
            <ul aria-label={t('highlights')} className="mt-6 flex flex-wrap gap-2">
              {tour.highlights.map((item) => (
                <li key={item} className="rounded-full bg-surface px-3 py-1 text-sm">
                  {item}
                </li>
              ))}
            </ul>
          )}

          <Block title={t('rooms.title')} id="rooms">
            <p className="mb-6 max-w-2xl text-ink-muted">
              {tour.roomMode === 'fixed' ? t('rooms.fixedIntro') : t('rooms.intro')}
            </p>
            <RoomCards tour={tour} />
          </Block>

          <Block title={t('payment.title')} id="payment">
            <p className="max-w-2xl leading-relaxed">
              {t('payment.body', {
                deposit: Math.round(tour.depositRate * 100),
                count: tour.installmentCount,
              })}
            </p>
            {price !== null && (
              <p className="mt-3 text-ink-muted tabular">
                {t('payment.example', {
                  price: formatMoney(price, tour.currency),
                  deposit: formatMoney(deposit, tour.currency),
                  count: tour.installmentCount,
                  installment: formatMoney(installment, tour.currency),
                })}
              </p>
            )}
          </Block>

          <Block title={t('hotels')} id="hotels">
            <ul className="grid gap-4 md:grid-cols-2">
              {tour.hotels.map((hotel) => (
                <li key={hotel.name} className="rounded-card bg-surface p-5">
                  <p className="text-sm text-ink-muted">{t(`domain:city.${hotel.city}`)}</p>
                  <p className="mt-1 text-lg">{hotel.name}</p>
                  <p className="mt-1 text-sm">
                    {t('domain:stars', { count: hotel.stars })},{' '}
                    {t('domain:distanceToHaram', { distance: hotel.distanceToHaramM })}
                  </p>
                </li>
              ))}
            </ul>
          </Block>

          <Block title={t('includes')} id="includes">
            <div className="grid gap-8 md:grid-cols-2">
              <ul className="flex flex-col gap-2">
                {tour.includes.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Check aria-hidden className="mt-1 size-4 shrink-0 text-success" />
                    {item}
                  </li>
                ))}
              </ul>
              <div>
                <h3 className="text-lg">{t('excludes')}</h3>
                <ul className="mt-3 flex flex-col gap-2 text-ink-muted">
                  {tour.excludes.map((item) => (
                    <li key={item} className="flex gap-3">
                      <Minus aria-hidden className="mt-1 size-4 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Block>

          <Block title={t('itinerary')} id="itinerary">
            <ol className="flex flex-col gap-6">
              {tour.itinerary.map((day) => (
                <li key={day.day} className="grid gap-2 md:grid-cols-[6rem_1fr]">
                  <p className="text-sm text-accent-ink tabular">{t('day', { day: day.day })}</p>
                  <div>
                    <h3 className="text-xl">{day.title}</h3>
                    <p className="mt-1 leading-relaxed text-ink-muted">{day.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Block>

          <Block title={t('visits')} id="visits">
            <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
              {tour.visits.map((visit) => (
                <li key={visit} className="border-b border-border py-2">
                  {visit}
                </li>
              ))}
            </ul>
          </Block>

          {tour.extras.length > 0 && (
            <Block title={t('extras.title')} id="extras">
              <p className="mb-4 text-ink-muted">{t('extras.intro')}</p>
              <ul className="divide-y divide-border border-y border-border">
                {tour.extras.map((extra) => (
                  <li key={extra.id} className="flex items-start justify-between gap-6 py-4">
                    <div>
                      <p className="font-medium">{extra.name}</p>
                      <p className="text-sm text-ink-muted">{extra.description}</p>
                    </div>
                    <p className="shrink-0 text-right tabular">
                      {formatMoney(extra.price, tour.currency)}
                      <span className="block text-xs text-ink-muted">
                        {t(`domain:extraPricing.${extra.pricing}`)}
                      </span>
                    </p>
                  </li>
                ))}
              </ul>
            </Block>
          )}
        </div>

        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <BookingPanel tour={tour} initialGuests={search} bookable={bookable} />
            {bookable && tour.availability.status !== 'full' ? (
              <QuoteRequest tourSlug={tour.slug} className="mt-6" />
            ) : (
              <section
                aria-labelledby="notify-title"
                className="mt-6 rounded-xl border border-border p-6"
              >
                <h2
                  id="notify-title"
                  className="font-body text-lg font-medium tracking-normal normal-case"
                >
                  {t('notify.title')}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t('notify.lead')}</p>
                <NotifyDatesForm
                  tourSlug={tour.slug}
                  packageTier={tour.packageTier}
                  className="mt-5 sm:grid-cols-1"
                />
              </section>
            )}
          </div>
        </aside>
      </Container>
    </article>
  )
}
