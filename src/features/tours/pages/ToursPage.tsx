import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { useToursQuery, type TourWithAvailability } from '@/entities/api'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery'
import { cn } from '@/shared/lib/cn'
import { monthKey as toMonthKey, todayISO } from '@/shared/lib/date'
import { useLocalizedHref } from '@/shared/routing'
import { Button, Container, QueryError, Sheet } from '@/shared/ui'
import {
  parseSearch,
  searchToQuery,
  seatedOf,
  type ToursBy,
  type TourSearch,
} from '../model/search'
import { monthsWithTours, upcomingTours } from '../model/upcoming'
import { AvailabilityCalendar } from '../ui/AvailabilityCalendar'
import { PackagesView } from '../ui/PackagesView'
import { TourSearchForm } from '../ui/TourSearchForm'
import { NotifyDatesForm } from '../ui/NotifyDatesForm'
import { ToursList } from '../ui/ToursList'
import { TourSummary } from '../ui/TourSummary'

export function ToursPage() {
  const { t } = useTranslation(['tours', 'common'])
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const localizedHref = useLocalizedHref()
  const search = parseSearch(params)
  const { data, isPending, isError, refetch } = useToursQuery()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  const upcoming = upcomingTours(data ?? [])
  const byPackage = search.package
    ? upcoming.filter((tour) => tour.packageTier === search.package)
    : upcoming
  const seated = seatedOf(search)
  const months = monthsWithTours(upcoming)
  const firstMonth = toMonthKey(todayISO())
  const calendarMonth = search.month ?? months[0] ?? firstMonth

  const update = (next: Partial<TourSearch>) =>
    void navigate(localizedHref('tours', {}, { query: searchToQuery({ ...search, ...next }) }), {
      replace: true,
      preventScrollReset: true,
    })

  const selected =
    byPackage.find((tour) => tour.id === selectedId) ??
    byPackage.find((tour) => toMonthKey(tour.startDate) >= calendarMonth)

  const select = (tour: TourWithAvailability) => {
    setSelectedId(tour.id)
    // The summary sits beside the calendar on desktop; phones get it in a bottom sheet.
    if (!isDesktop) setSheetOpen(true)
  }

  const listed = search.month
    ? byPackage.filter((tour) => toMonthKey(tour.startDate) === search.month)
    : byPackage
  const sameDay = selected ? byPackage.filter((tour) => tour.startDate === selected.startDate) : []

  const summary = selected && (
    <>
      {sameDay.length > 1 && (
        <div className="mb-6">
          <p className="text-sm text-ink-muted">{t('page.sameDay')}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {sameDay.map((tour) => (
              <button
                key={tour.id}
                type="button"
                aria-pressed={tour.id === selected.id}
                onClick={() => setSelectedId(tour.id)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-sm',
                  tour.id === selected.id
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-border',
                )}
              >
                {tour.title}
              </button>
            ))}
          </div>
        </div>
      )}
      <TourSummary tour={selected} search={search} />
    </>
  )

  return (
    <Container className="py-12 md:py-16">
      <h1 className="text-display-sm md:text-display-md">{t('common:pages.tours')}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">{t('page.intro')}</p>

      <fieldset className="m-0 mt-8 inline-flex gap-1 rounded-full border border-border bg-surface-raised p-1.5">
        <legend className="sr-only">{t('page.by.label')}</legend>
        {(['package', 'date'] as const satisfies ToursBy[]).map((by) => (
          <button
            key={by}
            type="button"
            aria-pressed={search.by === by}
            onClick={() => update({ by })}
            className={cn(
              'rounded-full px-5 py-2.5 text-sm font-medium transition-colors md:px-7 md:text-base',
              search.by === by ? 'bg-primary text-on-primary' : 'text-ink-muted hover:text-ink',
            )}
          >
            {t(`page.by.${by}`)}
          </button>
        ))}
      </fieldset>

      {isError ? (
        <QueryError onRetry={() => void refetch()} className="mt-10" />
      ) : search.by === 'package' ? (
        <div className="mt-10">
          <PackagesView tours={upcoming} />
        </div>
      ) : (
        <>
          <div className="mt-8 rounded-xl bg-surface p-5 md:p-6">
            <TourSearchForm
              key={params.toString()}
              initial={search}
              months={months}
              onSearch={(next) => update({ ...next, view: search.view, by: 'date' })}
            />
          </div>

          <div className="mt-10 flex items-center justify-between gap-4">
            <p className="text-sm text-ink-muted tabular">
              {t('page.count', { count: listed.length })}
            </p>
            <fieldset className="m-0 flex gap-1 rounded-full border border-border p-1">
              <legend className="sr-only">{t('page.views')}</legend>
              {(['calendar', 'list'] as const).map((view) => (
                <button
                  key={view}
                  type="button"
                  aria-pressed={search.view === view}
                  onClick={() => update({ view })}
                  className={cn(
                    'rounded-full px-4 py-1.5 text-sm',
                    search.view === view
                      ? 'bg-primary text-on-primary'
                      : 'text-ink-muted hover:text-ink',
                  )}
                >
                  {t(`page.${view}`)}
                </button>
              ))}
            </fieldset>
          </div>

          <div className="mt-6">
            {isPending ? (
              <div aria-busy="true" className="h-96 animate-pulse rounded-xl bg-surface" />
            ) : listed.length === 0 && search.view === 'list' ? (
              <EmptyState onClear={() => update({ month: null, package: null })} />
            ) : search.view === 'list' ? (
              <ToursList tours={listed} search={search} />
            ) : (
              <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
                <AvailabilityCalendar
                  monthKey={calendarMonth}
                  onMonthChange={(month) => update({ month })}
                  minMonth={firstMonth}
                  tours={byPackage}
                  selected={selected}
                  seated={seated}
                  onSelect={select}
                />
                <aside aria-label={t('page.selectedTitle')} className="hidden lg:block">
                  <div className="sticky top-24 rounded-xl border border-border bg-surface-raised p-6">
                    {summary ?? <p className="text-ink-muted">{t('page.selectHint')}</p>}
                  </div>
                </aside>
              </div>
            )}
          </div>
        </>
      )}

      <Sheet
        open={sheetOpen && !isDesktop && Boolean(selected)}
        onClose={() => setSheetOpen(false)}
        title={t('page.summarySheet')}
        closeLabel={t('common:actions.close')}
      >
        {summary}
      </Sheet>
    </Container>
  )
}

function EmptyState({ onClear }: { onClear: () => void }) {
  const { t } = useTranslation('tours')
  return (
    <div className="rounded-xl border border-dashed border-border p-6 text-center md:p-10">
      <p>{t('page.noTours')}</p>
      <Button variant="outline" className="mt-4" onClick={onClear}>
        {t('page.clearFilters')}
      </Button>
      <div className="mx-auto mt-10 max-w-2xl border-t border-border pt-8">
        <h2 className="text-2xl">{t('page.notifyTitle')}</h2>
        <p className="mt-2 text-ink-muted">{t('page.notifyLead')}</p>
        <NotifyDatesForm className="mt-6" />
      </div>
    </div>
  )
}
