import { useTranslation } from 'react-i18next'
import { usePackagesQuery } from '@/entities/api'
import type { PackageInfo } from '@/entities/content'
import { cn } from '@/shared/lib/cn'
import { LocalizedLink } from '@/shared/routing'
import { Badge, buttonClasses, Section } from '@/shared/ui'

function SeeTours({ pkg, primary }: { pkg: PackageInfo; primary: boolean }) {
  const { t } = useTranslation('home')
  return (
    <LocalizedLink
      to="tours"
      query={{ package: pkg.tier }}
      className={buttonClasses(primary ? 'primary' : 'outline', 'md', 'w-full')}
    >
      {t('packages.seeTours', { name: pkg.name })}
    </LocalizedLink>
  )
}

/** A comparison table, not three look-alike cards (design principles). */
export function PackagesComparison() {
  const { t } = useTranslation('home')
  const { data: packages = [] } = usePackagesQuery()
  if (packages.length === 0) return null
  const rowLabels = packages[0].rows.map((row) => row.label)

  return (
    <Section id="packages" title={t('packages.title')} intro={t('packages.intro')}>
      {/* Desktop: one table, packages as columns */}
      <div className="hidden md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">{t('packages.title')}</caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="w-1/4 pb-6 align-bottom text-sm font-normal text-ink-muted"
              >
                {t('packages.feature')}
              </th>
              {packages.map((pkg) => (
                <th
                  key={pkg.tier}
                  scope="col"
                  className={cn(
                    'rounded-t-card px-6 pt-6 pb-6 align-bottom font-normal',
                    pkg.recommended && 'bg-surface-raised',
                  )}
                >
                  {pkg.recommended && (
                    <Badge tone="accent" className="mb-3">
                      {t('packages.recommended')}
                    </Badge>
                  )}
                  <span className="block font-display text-3xl">{pkg.name}</span>
                  <span className="mt-2 block text-sm leading-relaxed text-ink-muted">
                    {pkg.summary}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowLabels.map((label, rowIndex) => (
              <tr key={label} className="border-t border-border">
                <th scope="row" className="py-4 pr-4 text-sm font-normal text-ink-muted">
                  {label}
                </th>
                {packages.map((pkg) => (
                  <td
                    key={pkg.tier}
                    className={cn('px-6 py-4', pkg.recommended && 'bg-surface-raised')}
                  >
                    {pkg.rows[rowIndex]?.value}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row">
                <span className="sr-only">{t('packages.title')}</span>
              </th>
              {packages.map((pkg) => (
                <td
                  key={pkg.tier}
                  className={cn(
                    'rounded-b-card px-6 pt-4 pb-6',
                    pkg.recommended && 'bg-surface-raised',
                  )}
                >
                  <SeeTours pkg={pkg} primary={pkg.recommended} />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Mobile: the same rows, one package after another */}
      <div className="flex flex-col gap-6 md:hidden">
        {packages.map((pkg) => (
          <article
            key={pkg.tier}
            className={cn(
              'rounded-card p-6',
              pkg.recommended ? 'bg-surface-raised shadow-featured' : 'border border-border',
            )}
          >
            {pkg.recommended && (
              <Badge tone="accent" className="mb-3">
                {t('packages.recommended')}
              </Badge>
            )}
            <h3 className="text-3xl">{pkg.name}</h3>
            <p className="mt-2 text-ink-muted">{pkg.summary}</p>
            <dl className="mt-5 divide-y divide-border border-y border-border">
              {pkg.rows.map((row) => (
                <div key={row.label} className="grid grid-cols-[7rem_1fr] gap-3 py-3 text-sm">
                  <dt className="text-ink-muted">{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5">
              <SeeTours pkg={pkg} primary={pkg.recommended} />
            </div>
          </article>
        ))}
      </div>

      <p className="mt-6 text-sm text-ink-muted">{t('packages.fixedNote')}</p>
    </Section>
  )
}
