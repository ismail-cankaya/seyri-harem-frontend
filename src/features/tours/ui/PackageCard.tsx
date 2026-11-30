import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import type { TourWithAvailability } from '@/entities/api'
import { AvailabilityBadge } from '@/entities/booking'
import type { PackageInfo } from '@/entities/content'
import { startingPrice } from '@/entities/tour'
import { cn } from '@/shared/lib/cn'
import { formatDate } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { LocalizedLink } from '@/shared/routing'
import { buttonClasses, Photo } from '@/shared/ui'
import { PACKAGE_PHOTOS } from '../model/packages'

/** Rows shown on the card face; the rest stay for the detailed view. */
const FACE_ROWS = 3

function lowestPrice(tours: TourWithAvailability[]) {
  const priced = tours
    .map((tour) => ({ tour, price: startingPrice(tour) }))
    .filter((entry): entry is { tour: TourWithAvailability; price: number } => entry.price !== null)
  if (priced.length === 0) return null
  return priced.reduce((low, entry) => (entry.price < low.price ? entry : low))
}

/**
 * A package as a photo-led card: the photograph carries the name, the face lists the
 * deciding facts and the lowest current price. `detailed` adds every comparison row and the
 * package's upcoming departures (tours page); the compact card links to them (home page).
 */
export function PackageCard({
  pkg,
  tours,
  detailed = false,
  headingLevel = 3,
}: {
  pkg: PackageInfo
  /** Upcoming tours of this package, soonest first. */
  tours: TourWithAvailability[]
  detailed?: boolean
  headingLevel?: 2 | 3
}) {
  const { t } = useTranslation(['tours', 'domain'])
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const low = lowestPrice(tours)
  const next = tours[0]
  const rows = detailed ? pkg.rows : pkg.rows.slice(0, FACE_ROWS)

  return (
    <article
      aria-labelledby={`package-${pkg.tier}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl bg-surface-raised',
        pkg.recommended ? 'shadow-featured' : 'shadow-card',
      )}
    >
      <div className="relative isolate aspect-[4/3] overflow-hidden">
        <Photo
          name={PACKAGE_PHOTOS[pkg.tier]}
          className="absolute inset-0 -z-10"
          imgClassName="transition-transform duration-[1200ms] ease-out group-hover:scale-105"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent"
        />
        {pkg.recommended && (
          <span className="absolute top-4 left-4 rounded-full bg-accent px-3 py-1 text-xs font-medium text-on-accent">
            {t('packages.recommended')}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 p-6 text-on-primary">
          <Heading id={`package-${pkg.tier}`} className="text-4xl md:text-5xl">
            {pkg.name}
          </Heading>
          {low && (
            <p className="mt-2 text-sm text-on-primary/85 tabular">
              {t('packages.from')}{' '}
              <span className="text-2xl font-bold text-on-primary">
                {formatMoney(low.price, low.tour.currency)}
              </span>
              {t('packages.perPerson')}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="leading-relaxed text-ink-muted">{pkg.summary}</p>
        <dl className="mt-5 divide-y divide-border border-y border-border text-sm">
          {rows.map((row) => (
            <div key={row.label} className="grid grid-cols-[8rem_1fr] gap-3 py-3">
              <dt className="text-ink-muted">{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>

        {detailed ? (
          <div className="mt-6">
            <h4 className="text-sm font-medium tracking-normal text-ink-muted normal-case">
              {t('packages.departures')}
            </h4>
            {tours.length === 0 ? (
              <p className="mt-3 text-sm text-ink-muted">{t('packages.noDepartures')}</p>
            ) : (
              <ul className="mt-3 flex flex-col gap-2">
                {tours.slice(0, 4).map((tour) => {
                  const price = startingPrice(tour)
                  return (
                    <li key={tour.id}>
                      <LocalizedLink
                        to="tourDetail"
                        params={{ slug: tour.slug }}
                        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-sm border border-border px-4 py-3 transition-colors hover:border-primary"
                      >
                        <span className="flex flex-col">
                          <span className="font-medium">{formatDate(tour.startDate)}</span>
                          <span className="text-xs text-ink-muted">
                            {t('domain:nightsSplit', {
                              madinah: tour.madinahNights,
                              makkah: tour.makkahNights,
                            })}
                          </span>
                        </span>
                        <span className="flex items-center gap-3">
                          <AvailabilityBadge availability={tour.availability} />
                          {price !== null && (
                            <span className="text-sm font-medium tabular">
                              {formatMoney(price, tour.currency)}
                            </span>
                          )}
                        </span>
                      </LocalizedLink>
                    </li>
                  )
                })}
              </ul>
            )}
            <LocalizedLink
              to="tours"
              query={{ by: 'date', package: pkg.tier }}
              className={buttonClasses(
                pkg.recommended ? 'primary' : 'outline',
                'md',
                'mt-5 w-full',
              )}
            >
              {t('packages.allDates', { name: pkg.name })}
            </LocalizedLink>
          </div>
        ) : (
          <div className="mt-auto pt-6">
            {next && (
              <p className="mb-4 text-sm text-ink-muted">
                {t('packages.next', { date: formatDate(next.startDate) })}
              </p>
            )}
            <LocalizedLink
              to="tours"
              query={{ by: 'date', package: pkg.tier }}
              className={buttonClasses(pkg.recommended ? 'primary' : 'outline', 'md', 'w-full')}
            >
              {t('packages.seeTours', { name: pkg.name })}
              <ArrowRight aria-hidden className="size-4" />
            </LocalizedLink>
          </div>
        )}
      </div>
    </article>
  )
}
