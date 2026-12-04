import { useTranslation } from 'react-i18next'
import { usePackagesQuery, type TourWithAvailability } from '@/entities/api'
import { useScrollToHash } from '@/shared/hooks/useScrollToHash'
import { QueryError } from '@/shared/ui'
import { PackageCard } from './PackageCard'
import { PackageComparison } from './PackageComparison'

const MODES = ['private', 'shared', 'fixed'] as const

/** Tours page, package view: each package with its upcoming dates, then how rooms work. */
export function PackagesView({ tours }: { tours: TourWithAvailability[] }) {
  const { t } = useTranslation('tours')
  const { data: packages, isPending, isError, refetch } = usePackagesQuery()
  useScrollToHash(packages !== undefined)

  return (
    <>
      {isError ? (
        <QueryError onRetry={() => void refetch()} />
      ) : isPending ? (
        <div aria-busy="true" className="grid gap-6 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[40rem] animate-pulse rounded-xl bg-surface" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {(packages ?? []).map((pkg) => (
            <PackageCard
              key={pkg.tier}
              pkg={pkg}
              tours={tours.filter((tour) => tour.packageTier === pkg.tier)}
              detailed
              headingLevel={2}
            />
          ))}
        </div>
      )}

      {packages && packages.length > 1 && (
        <PackageComparison packages={packages} tours={tours} id={t('compare.anchor')} />
      )}

      <section aria-labelledby="room-modes" className="mt-16 rounded-xl bg-surface p-6 md:p-10">
        <h2 id="room-modes" className="text-3xl md:text-4xl">
          {t('packages.roomsTitle')}
        </h2>
        <dl className="mt-8 grid gap-8 md:grid-cols-3">
          {MODES.map((mode) => (
            <div key={mode} className="border-t-2 border-accent pt-5">
              <dt className="font-display text-xl font-bold uppercase">
                {t(`packages.modes.${mode}.title`)}
              </dt>
              <dd className="mt-3 leading-relaxed text-ink-muted">
                {t(`packages.modes.${mode}.body`)}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  )
}
