import { useTranslation } from 'react-i18next'
import { usePackagesQuery, useToursQuery } from '@/entities/api'
import { PackageCard, upcomingTours } from '@/features/tours'
import { LocalizedLink } from '@/shared/routing'
import { buttonClasses, QueryError, Section } from '@/shared/ui'

/** The three packages as photo-led cards with their current lowest price. */
export function PackagesShowcase() {
  const { t } = useTranslation(['home', 'tours'])
  const { data: packages = [], isError, refetch } = usePackagesQuery()
  const { data: tours } = useToursQuery()
  if (isError)
    return (
      <Section id="packages" title={t('packages.title')}>
        <QueryError onRetry={() => void refetch()} />
      </Section>
    )
  if (packages.length === 0) return null
  const upcoming = upcomingTours(tours ?? [])

  return (
    <Section
      id="packages"
      title={t('packages.title')}
      intro={t('packages.intro')}
      actions={
        <LocalizedLink
          to="tours"
          hash={t('tours:compare.anchor')}
          className={buttonClasses('outline', 'md')}
        >
          {t('packages.compare')}
        </LocalizedLink>
      }
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {packages.map((pkg) => (
          <PackageCard
            key={pkg.tier}
            pkg={pkg}
            tours={upcoming.filter((tour) => tour.packageTier === pkg.tier)}
          />
        ))}
      </div>
      <p className="mt-8 text-sm text-ink-muted">{t('packages.fixedNote')}</p>
    </Section>
  )
}
