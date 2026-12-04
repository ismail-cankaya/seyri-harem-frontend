import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { Plus } from 'lucide-react'
import { useAdminBookingsQuery, useAdminToursQuery } from '@/entities/api'
import { cn } from '@/shared/lib/cn'
import { todayISO } from '@/shared/lib/date'
import { buttonClasses } from '@/shared/ui'
import { AdminLink } from '@/admin/shared/routing'
import { DataTable, EmptyState, ErrorState, PageHeader, PageLoading } from '@/admin/shared/ui'
import { parseTourView, tourRows, TOUR_VIEWS } from '../model/views'
import { useTourColumns } from '../ui/tourColumns'

const tabClass = (active: boolean) =>
  cn(
    'inline-flex h-9 shrink-0 items-center rounded-full px-4 text-sm font-medium',
    active ? 'bg-ink text-surface' : 'text-ink-muted hover:bg-ink/5 hover:text-ink',
  )

export function ToursPage() {
  const { t } = useTranslation(['adminTours', 'admin'])
  const [params] = useSearchParams()
  const view = parseTourView(params.get('view'))
  const tours = useAdminToursQuery()
  const bookings = useAdminBookingsQuery()
  const columns = useTourColumns()
  const rows = useMemo(
    () => tourRows(tours.data ?? [], bookings.data ?? [], view, todayISO()),
    [tours.data, bookings.data, view],
  )

  const header = (
    <PageHeader
      title={t('title')}
      description={t('description')}
      actions={
        <AdminLink to="tourNew" className={buttonClasses('primary', 'sm')}>
          <Plus aria-hidden className="size-4" />
          {t('newButton')}
        </AdminLink>
      }
    />
  )

  if (tours.isError || bookings.isError) {
    return (
      <>
        {header}
        <ErrorState
          onRetry={() => {
            void tours.refetch()
            void bookings.refetch()
          }}
        />
      </>
    )
  }
  if (!tours.data || !bookings.data) {
    return (
      <>
        {header}
        <PageLoading />
      </>
    )
  }

  return (
    <>
      {header}
      <nav aria-label={t('views.label')} className="-mx-1 mb-4 flex gap-1 overflow-x-auto px-1">
        {TOUR_VIEWS.map((option) => (
          <AdminLink
            key={option}
            to="tours"
            query={{ view: option === 'upcoming' ? undefined : option }}
            aria-current={view === option ? 'page' : undefined}
            className={tabClass(view === option)}
          >
            {t(`views.${option}`)}
          </AdminLink>
        ))}
      </nav>
      <p className="mb-3 text-sm text-ink-muted" aria-live="polite">
        {t('result', { count: rows.length })}
      </p>
      <DataTable
        key={view}
        data={rows}
        columns={columns}
        getRowId={(tour) => tour.id}
        rowLabel={(tour) => tour.title}
        caption={t(`views.${view}`)}
        persistKey="tours"
        initialSorting={[]}
        empty={<EmptyState title={t('empty.title')} body={t('empty.body')} />}
      />
    </>
  )
}
