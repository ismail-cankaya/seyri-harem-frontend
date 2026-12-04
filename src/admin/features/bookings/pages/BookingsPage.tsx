import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, Plus } from 'lucide-react'
import {
  useAdminBookingsQuery,
  useAdminToursQuery,
  useLogExport,
  type AdminBooking,
} from '@/entities/api'
import { Button, buttonClasses } from '@/shared/ui'
import { cn } from '@/shared/lib/cn'
import { downloadFile } from '@/shared/lib/download'
import { todayISO } from '@/shared/lib/date'
import { useCan } from '@/admin/shared/auth'
import { AdminLink } from '@/admin/shared/routing'
import {
  DataTable,
  EmptyState,
  ErrorState,
  FilterBar,
  PageHeader,
  PageLoading,
} from '@/admin/shared/ui'
import { activeFilterCount, filterBookings, roomTypeIndex } from '../model/filter'
import { bookingsCsv } from '../model/exportCsv'
import { useBookingFilter } from '../model/useBookingFilter'
import { BookingFilters, BookingSearch } from '../ui/BookingFilters'
import { useBookingColumns } from '../ui/bookingColumns'

const tabClass = (active: boolean) =>
  cn(
    'inline-flex h-9 items-center rounded-full px-4 text-sm font-medium',
    active ? 'bg-ink text-surface' : 'text-ink-muted hover:bg-ink/5 hover:text-ink',
  )

export function BookingsPage() {
  const { t } = useTranslation(['adminBookings', 'admin', 'domain'])
  const { filter, update, reset } = useBookingFilter()
  const bookings = useAdminBookingsQuery()
  const tours = useAdminToursQuery()
  const canExport = useCan('data.export')
  const [now] = useState(() => new Date())
  const columns = useBookingColumns(now)
  const logExport = useLogExport()

  const roomTypes = useMemo(() => roomTypeIndex(tours.data ?? []), [tours.data])
  const rows = useMemo(
    () => filterBookings(bookings.data ?? [], filter, roomTypes),
    [bookings.data, filter, roomTypes],
  )
  const due = filter.view === 'due'
  const filterCount = activeFilterCount({ ...filter, view: undefined })

  const exportCsv = (list: AdminBooking[]) => {
    downloadFile(
      t('csv.filename', { date: todayISO() }),
      bookingsCsv(list, t as (key: string) => string),
      'text/csv;charset=utf-8',
    )
    logExport({ kind: 'bookings_csv', rows: list.length })
  }

  const header = (
    <PageHeader
      title={t('title')}
      description={t('description')}
      actions={
        <>
          {canExport && rows.length > 0 && (
            <Button variant="outline" size="sm" onClick={() => exportCsv(rows)}>
              <Download aria-hidden className="size-4" />
              {t('export', { count: rows.length })}
            </Button>
          )}
          <AdminLink to="bookingNew" className={buttonClasses('primary', 'sm')}>
            <Plus aria-hidden className="size-4" />
            {t('newButton')}
          </AdminLink>
        </>
      }
    />
  )

  if (bookings.isError || tours.isError) {
    return (
      <>
        {header}
        <ErrorState
          onRetry={() => {
            void bookings.refetch()
            void tours.refetch()
          }}
        />
      </>
    )
  }
  if (!bookings.data || !tours.data) {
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
      <nav aria-label={t('views.label')} className="mb-4 flex gap-1">
        <AdminLink
          to="bookings"
          query={{ ...filter, view: undefined }}
          aria-current={due ? undefined : 'page'}
          className={tabClass(!due)}
        >
          {t('views.all')}
        </AdminLink>
        <AdminLink
          to="bookings"
          query={{ ...filter, view: 'due' }}
          aria-current={due ? 'page' : undefined}
          className={tabClass(due)}
        >
          {t('views.due')}
        </AdminLink>
      </nav>

      <FilterBar
        activeCount={filterCount}
        onReset={reset}
        result={t('result', { count: rows.length })}
        primary={<BookingSearch filter={filter} onChange={update} />}
      >
        <BookingFilters filter={filter} tours={tours.data} onChange={update} />
      </FilterBar>

      <DataTable
        key={due ? 'due' : 'all'}
        data={rows}
        columns={columns}
        getRowId={(booking) => booking.reference}
        rowLabel={(booking) => booking.reference}
        caption={due ? t('views.due') : t('title')}
        initialSorting={due ? [] : [{ id: 'createdAt', desc: true }]}
        persistKey={due ? 'bookings-due' : 'bookings'}
        initiallyHidden={due ? ['createdAt', 'paid', 'source'] : ['deadline', 'paid']}
        resetPageOn={JSON.stringify(filter)}
        bulkActions={
          canExport
            ? (selected) => (
                <Button variant="outline" size="sm" onClick={() => exportCsv(selected)}>
                  <Download aria-hidden className="size-4" />
                  {t('exportSelected')}
                </Button>
              )
            : undefined
        }
        empty={
          <EmptyState
            title={t('empty.title')}
            body={filterCount > 0 ? t('empty.filtered') : t('empty.body')}
          />
        }
      />
    </>
  )
}
