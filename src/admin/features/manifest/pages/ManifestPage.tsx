import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { BedDouble, Download, Search } from 'lucide-react'
import { ApiError, useLogExport, useRosterQuery } from '@/entities/api'
import { roomingPlan } from '@/entities/booking'
import { formatDateRange } from '@/shared/lib/date'
import { downloadFile } from '@/shared/lib/download'
import { toXlsx, XLSX_TYPE } from '@/shared/lib/xlsx'
import { Button, buttonClasses } from '@/shared/ui'
import { useCan } from '@/admin/shared/auth'
import { AdminLink } from '@/admin/shared/routing'
import {
  DataTable,
  DenseField,
  DenseInput,
  EmptyState,
  ErrorState,
  FilterBar,
  PageHeader,
  PageLoading,
  StatCard,
  useRoomLabel,
} from '@/admin/shared/ui'
import { filterManifest, manifestCounts, manifestRows, manifestSheet } from '../model/manifest'
import { useManifestColumns } from '../ui/manifestColumns'

/** Everyone on one tour: passports checked against the return date, rooms, Excel for visas. */
export function ManifestPage() {
  const { id = '' } = useParams()
  const { t } = useTranslation(['adminManifest', 'admin', 'adminTours'])
  const roster = useRosterQuery(id)
  const canExport = useCan('data.export')
  const logExport = useLogExport()
  const roomLabel = useRoomLabel()
  const [query, setQuery] = useState('')
  const [warningsOnly, setWarningsOnly] = useState(false)

  const rows = useMemo(() => {
    if (!roster.data) return []
    const { tour, bookings, assignments } = roster.data
    return manifestRows(roster.data, roomingPlan(tour, bookings, assignments))
  }, [roster.data])
  const visible = useMemo(
    () => filterManifest(rows, query, warningsOnly),
    [rows, query, warningsOnly],
  )
  const columns = useManifestColumns(roster.data?.tour.endDate ?? '')

  const crumbs = [{ label: t('admin:nav.calendar'), to: 'calendar' as const }]
  if (roster.error instanceof ApiError && roster.error.code === 'not_found') {
    return (
      <>
        <PageHeader title={t('title')} breadcrumbs={crumbs} />
        <EmptyState title={t('adminTours:notFound.title')} body={t('adminTours:notFound.body')} />
      </>
    )
  }
  if (roster.isError) {
    return (
      <>
        <PageHeader title={t('title')} breadcrumbs={crumbs} />
        <ErrorState onRetry={() => void roster.refetch()} />
      </>
    )
  }
  if (!roster.data) {
    return (
      <>
        <PageHeader title={t('title')} breadcrumbs={crumbs} />
        <PageLoading />
      </>
    )
  }

  const { tour } = roster.data
  const counts = manifestCounts(rows)
  const unplaced = rows.filter((row) => !row.room).length
  const exportXlsx = () => {
    downloadFile(
      t('filename', { slug: tour.slug }),
      toXlsx([manifestSheet(visible, t as never, roomLabel)]),
      XLSX_TYPE,
    )
    logExport({ kind: 'manifest_xlsx', tourId: tour.id, rows: visible.length })
  }

  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('description', {
          tour: tour.title,
          dates: formatDateRange(tour.startDate, tour.endDate),
        })}
        breadcrumbs={crumbs}
        actions={
          <>
            <AdminLink
              to="rooming"
              params={{ id: tour.id }}
              className={buttonClasses('outline', 'sm')}
            >
              <BedDouble aria-hidden className="size-4" />
              {t('rooming')}
            </AdminLink>
            {canExport && visible.length > 0 && (
              <Button size="sm" onClick={exportXlsx}>
                <Download aria-hidden className="size-4" />
                {t('export')}
              </Button>
            )}
          </>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          label={t('stats.total')}
          value={counts.total}
          hint={t('stats.totalHint', counts)}
        />
        <StatCard
          label={t('stats.warnings')}
          value={counts.warnings}
          hint={t('stats.warningsHint')}
          tone={counts.warnings > 0 ? 'warning' : 'neutral'}
        />
        <StatCard
          label={t('stats.unplaced')}
          value={unplaced}
          hint={t('stats.unplacedHint')}
          tone={unplaced > 0 ? 'warning' : 'neutral'}
        />
      </div>

      <FilterBar
        activeCount={warningsOnly ? 1 : 0}
        onReset={() => {
          setQuery('')
          setWarningsOnly(false)
        }}
        result={t('result', { count: visible.length })}
        primary={
          <DenseField label={t('search')} className="sm:col-span-2">
            {(field) => (
              <div className="relative">
                <Search
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-muted"
                />
                <DenseInput
                  {...field}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full pl-8"
                />
              </div>
            )}
          </DenseField>
        }
      >
        <label className="flex items-center gap-2 self-end pb-2 text-sm">
          <input
            type="checkbox"
            checked={warningsOnly}
            onChange={(event) => setWarningsOnly(event.target.checked)}
            className="size-4 accent-primary"
          />
          {t('warningsOnly')}
        </label>
      </FilterBar>

      <DataTable
        data={visible}
        columns={columns}
        getRowId={(row) => row.key}
        rowLabel={(row) => `${row.firstName} ${row.lastName}`}
        caption={t('title')}
        persistKey="manifest"
        pageSize={50}
        initiallyHidden={['nationality', 'contact']}
        resetPageOn={`${query}|${warningsOnly}`}
        empty={<EmptyState title={rows.length === 0 ? t('empty.title') : t('empty.filtered')} />}
      />
    </>
  )
}
