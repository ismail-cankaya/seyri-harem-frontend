import { useTranslation } from 'react-i18next'
import type { TourWithAvailability } from '@/entities/api'
import type { PackageInfo } from '@/entities/content'
import { cn } from '@/shared/lib/cn'
import { formatMoney } from '@/shared/lib/money'
import { LocalizedLink } from '@/shared/routing'
import { Badge } from '@/shared/ui'
import { lowestPrice } from '../model/packages'

/**
 * The packages side by side, one column each. On phones the table scrolls sideways while the
 * row labels stay put.
 */
export function PackageComparison({
  packages,
  tours,
  id,
}: {
  packages: PackageInfo[]
  tours: TourWithAvailability[]
  id: string
}) {
  const { t } = useTranslation('tours')
  const labels = packages[0]?.rows.map((row) => row.label) ?? []
  const cell = (recommended: boolean) =>
    cn('border-b border-border px-4 py-4 align-top', recommended && 'bg-accent/8')

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mt-16 scroll-mt-28">
      <h2 id={`${id}-title`} className="text-3xl md:text-4xl">
        {t('compare.title')}
      </h2>
      <p className="mt-3 max-w-2xl text-ink-muted">{t('compare.intro')}</p>
      <div className="-mx-4 mt-8 overflow-x-auto px-4 md:mx-0 md:px-0">
        <table className="w-full min-w-[40rem] border-separate border-spacing-0 text-left">
          <caption className="sr-only">{t('compare.title')}</caption>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 border-b-2 border-ink bg-bg">
                <span className="sr-only">{t('compare.feature')}</span>
              </th>
              {packages.map((pkg) => (
                <th
                  key={pkg.tier}
                  scope="col"
                  className={cn(
                    'border-b-2 border-ink px-4 pt-4 pb-3 align-bottom',
                    pkg.recommended && 'rounded-t-lg bg-accent/8',
                  )}
                >
                  {pkg.recommended && (
                    <Badge tone="accent" className="mb-2">
                      {t('packages.recommended')}
                    </Badge>
                  )}
                  <span className="block font-display text-2xl font-bold uppercase">
                    {pkg.name}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {labels.map((label, index) => (
              <tr key={label}>
                <th
                  scope="row"
                  className="sticky left-0 z-10 w-36 border-b border-border bg-bg py-4 pr-4 align-top text-sm font-medium text-ink-muted md:w-48"
                >
                  {label}
                </th>
                {packages.map((pkg) => (
                  <td key={pkg.tier} className={cell(pkg.recommended)}>
                    {pkg.rows[index]?.value ?? '–'}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th
                scope="row"
                className="sticky left-0 z-10 w-36 bg-bg py-4 pr-4 align-top text-sm font-medium text-ink-muted md:w-48"
              >
                {t('compare.price')}
              </th>
              {packages.map((pkg) => {
                const low = lowestPrice(tours.filter((tour) => tour.packageTier === pkg.tier))
                return (
                  <td
                    key={pkg.tier}
                    className={cn(
                      'px-4 py-4 align-top',
                      pkg.recommended && 'rounded-b-lg bg-accent/8',
                    )}
                  >
                    {low ? (
                      <span className="block text-xl font-medium tabular">
                        {formatMoney(low.price, low.tour.currency)}
                        <span className="text-sm font-normal text-ink-muted">
                          {t('packages.perPerson')}
                        </span>
                      </span>
                    ) : (
                      <span className="block text-sm text-ink-muted">{t('compare.noDates')}</span>
                    )}
                    <LocalizedLink
                      to="tours"
                      query={{ by: 'date', package: pkg.tier }}
                      className="mt-2 inline-block text-sm text-accent-ink underline underline-offset-4"
                    >
                      {t('compare.dates', { name: pkg.name })}
                    </LocalizedLink>
                  </td>
                )
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}
