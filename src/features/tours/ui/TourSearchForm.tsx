import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import type { PackageTier } from '@/entities/tour'
import { formatMonth } from '@/shared/lib/date'
import { useLocalizedHref } from '@/shared/routing'
import { Button, Field, Select } from '@/shared/ui'
import { searchToQuery, type TourSearch } from '../model/search'
import { GuestPicker } from './GuestPicker'

const PACKAGES: PackageTier[] = ['economy', 'comfort', 'premium']

/**
 * Month / package / guests search. Submitting opens the tour calendar with the search in the
 * URL, or calls `onSearch` when the calendar page owns the state.
 */
export function TourSearchForm({
  initial,
  months,
  onSearch,
  className,
}: {
  initial: TourSearch
  /** `YYYY-MM` keys that have bookable tours. */
  months: string[]
  onSearch?: (search: TourSearch) => void
  className?: string
}) {
  const { t } = useTranslation(['tours', 'domain'])
  const navigate = useNavigate()
  const localizedHref = useLocalizedHref()
  const [search, setSearch] = useState(initial)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    // Searching by month and party size is a date search: open the calendar.
    const next = { ...search, by: 'date' as const }
    if (onSearch) onSearch(next)
    else void navigate(localizedHref('tours', {}, { query: searchToQuery(next) }))
  }

  return (
    <search className={className}>
      <form
        onSubmit={submit}
        aria-label={t('search.label')}
        className="grid gap-4 md:grid-cols-[1fr_1fr_1.3fr_auto] md:items-end"
      >
        <Field label={t('search.month')}>
          {(props) => (
            <Select
              {...props}
              value={search.month ?? ''}
              onChange={(event) => setSearch({ ...search, month: event.target.value || null })}
            >
              <option value="">{t('search.anyMonth')}</option>
              {months.map((month) => (
                <option key={month} value={month}>
                  {formatMonth(month)}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label={t('search.package')}>
          {(props) => (
            <Select
              {...props}
              value={search.package ?? ''}
              onChange={(event) =>
                setSearch({
                  ...search,
                  package: (event.target.value || null) as PackageTier | null,
                })
              }
            >
              <option value="">{t('search.anyPackage')}</option>
              {PACKAGES.map((tier) => (
                <option key={tier} value={tier}>
                  {t(`domain:packageTier.${tier}`)}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <GuestPicker value={search} onChange={(guests) => setSearch({ ...search, ...guests })} />
        <Button type="submit" variant="accent" size="lg" className="h-12">
          {t('search.submit')}
        </Button>
      </form>
    </search>
  )
}
