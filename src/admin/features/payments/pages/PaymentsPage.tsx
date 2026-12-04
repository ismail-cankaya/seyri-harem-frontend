import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, Search } from 'lucide-react'
import {
  useAdminPaymentsQuery,
  useAdminToursQuery,
  useLogExport,
  type AdminPayment,
} from '@/entities/api'
import { cn } from '@/shared/lib/cn'
import { todayISO } from '@/shared/lib/date'
import { downloadFile } from '@/shared/lib/download'
import { formatMoney } from '@/shared/lib/money'
import { Button } from '@/shared/ui'
import { useCan } from '@/admin/shared/auth'
import { formatShortDate } from '@/admin/shared/lib'
import { AdminLink } from '@/admin/shared/routing'
import {
  DataTable,
  DateRangePicker,
  DenseField,
  DenseInput,
  DenseSelect,
  EmptyState,
  ErrorState,
  FilterBar,
  PageHeader,
  PageLoading,
  Panel,
  StatCard,
} from '@/admin/shared/ui'
import { paymentsCsv } from '../model/exportCsv'
import {
  activeRange,
  filterPayments,
  PAYMENT_METHODS,
  paymentTotals,
  RANGE_PRESETS,
  resolveRange,
} from '../model/filter'
import { usePaymentFilter } from '../model/usePaymentFilter'
import { usePaymentColumns } from '../ui/paymentColumns'

const tabClass = (active: boolean) =>
  cn(
    'inline-flex h-9 shrink-0 items-center rounded-full px-4 text-sm font-medium',
    active ? 'bg-ink text-surface' : 'text-ink-muted hover:bg-ink/5 hover:text-ink',
  )

export function PaymentsPage() {
  const { t } = useTranslation(['adminPayments', 'admin'])
  const { filter, update, reset } = usePaymentFilter()
  const payments = useAdminPaymentsQuery()
  const tours = useAdminToursQuery()
  const canExport = useCan('data.export')
  const logExport = useLogExport()
  const columns = usePaymentColumns()
  const today = todayISO()

  const rows = useMemo(
    () => filterPayments(payments.data ?? [], filter, today),
    [payments.data, filter, today],
  )
  const totals = useMemo(() => paymentTotals(rows), [rows])
  const range = resolveRange(filter, today)
  const current = activeRange(filter)
  const filterCount = [filter.q, filter.method, filter.tour].filter(Boolean).length

  const exportCsv = (list: AdminPayment[]) => {
    downloadFile(
      t('csv.filename', { date: today }),
      paymentsCsv(list, t as (key: string) => string),
      'text/csv;charset=utf-8',
    )
    logExport({ kind: 'payments_csv', rows: list.length })
  }

  const header = (
    <PageHeader
      title={t('title')}
      description={t('description')}
      actions={
        canExport &&
        rows.length > 0 && (
          <Button variant="outline" size="sm" onClick={() => exportCsv(rows)}>
            <Download aria-hidden className="size-4" />
            {t('export', { count: rows.length })}
          </Button>
        )
      }
    />
  )

  if (payments.isError || tours.isError) {
    return (
      <>
        {header}
        <ErrorState
          onRetry={() => {
            void payments.refetch()
            void tours.refetch()
          }}
        />
      </>
    )
  }
  if (!payments.data || !tours.data) {
    return (
      <>
        {header}
        <PageLoading />
      </>
    )
  }

  const tourOptions = [...tours.data].sort((a, b) => b.startDate.localeCompare(a.startDate))

  return (
    <>
      {header}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <nav aria-label={t('periods.label')} className="-mx-1 flex gap-1 overflow-x-auto px-1">
          {[...RANGE_PRESETS, 'all' as const].map((preset) => (
            <AdminLink
              key={preset}
              to="payments"
              query={{ ...filter, range: preset, from: undefined, to: undefined }}
              aria-current={current === preset ? 'page' : undefined}
              className={tabClass(current === preset)}
            >
              {t(`periods.${preset}`)}
            </AdminLink>
          ))}
        </nav>
        <p className="text-sm text-ink-muted tabular">
          {range.from || range.to
            ? t('period', {
                from: range.from ? formatShortDate(range.from) : '…',
                to: range.to ? formatShortDate(range.to) : '…',
              })
            : t('periodAll')}
        </p>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {totals.length === 0 ? (
          <StatCard
            label={t('totals.label', { currency: 'USD' })}
            value="–"
            hint={t('totals.empty')}
          />
        ) : (
          totals.map((total) => (
            <StatCard
              key={total.currency}
              label={t('totals.label', { currency: total.currency })}
              value={formatMoney(total.total, total.currency)}
              hint={t('totals.hint', { count: total.count })}
              tone="success"
            />
          ))
        )}
        {totals.length > 0 && (
          <Panel title={t('byMethod')}>
            <ul className="flex flex-col gap-2 text-sm">
              {totals.flatMap((total) =>
                total.byMethod.map((method) => (
                  <li key={`${total.currency}-${method.method}`} className="flex flex-col gap-1">
                    <span className="flex justify-between gap-3">
                      <span>{t(`admin:paymentMethod.${method.method}`)}</span>
                      <span className="text-ink-muted tabular">
                        {t('byMethodRow', {
                          amount: formatMoney(method.total, total.currency),
                          count: method.count,
                        })}
                      </span>
                    </span>
                    <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-surface">
                      <span
                        className="block h-full rounded-full bg-primary"
                        style={{ width: `${(method.total / total.total) * 100}%` }}
                      />
                    </span>
                  </li>
                )),
              )}
            </ul>
          </Panel>
        )}
      </div>

      <FilterBar
        activeCount={filterCount}
        onReset={reset}
        result={t('result', { count: rows.length })}
        primary={
          <DenseField label={t('filters.search')} className="sm:col-span-2">
            {(field) => (
              <div className="relative">
                <Search
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-muted"
                />
                <DenseInput
                  {...field}
                  type="search"
                  value={filter.q ?? ''}
                  onChange={(event) => update({ q: event.target.value })}
                  placeholder={t('filters.searchPlaceholder')}
                  className="w-full pl-8"
                />
              </div>
            )}
          </DenseField>
        }
      >
        <DenseField label={t('filters.method')}>
          {(field) => (
            <DenseSelect
              {...field}
              value={filter.method ?? ''}
              onChange={(event) =>
                update({ method: (event.target.value || undefined) as typeof filter.method })
              }
            >
              <option value="">{t('admin:filters.all')}</option>
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {t(`admin:paymentMethod.${method}`)}
                </option>
              ))}
            </DenseSelect>
          )}
        </DenseField>
        <DenseField label={t('filters.tour')}>
          {(field) => (
            <DenseSelect
              {...field}
              value={filter.tour ?? ''}
              onChange={(event) => update({ tour: event.target.value || undefined })}
            >
              <option value="">{t('admin:filters.all')}</option>
              {tourOptions.map((tour) => (
                <option key={tour.id} value={tour.id}>
                  {tour.title} · {formatShortDate(tour.startDate)}
                </option>
              ))}
            </DenseSelect>
          )}
        </DenseField>
        <DateRangePicker
          label={t('filters.range')}
          value={range}
          onChange={(next) => update({ range: undefined, from: next.from, to: next.to })}
          showPresets={false}
          className="sm:col-span-2"
        />
      </FilterBar>

      <DataTable
        data={rows}
        columns={columns}
        getRowId={(payment) => payment.id}
        rowLabel={(payment) => `${payment.bookingReference} ${formatShortDate(payment.paidAt)}`}
        caption={t('title')}
        initialSorting={[{ id: 'paidAt', desc: true }]}
        persistKey="payments"
        initiallyHidden={['recordedBy']}
        resetPageOn={JSON.stringify(filter)}
        bulkActions={
          canExport
            ? (selected) => (
                <Button variant="outline" size="sm" onClick={() => exportCsv(selected)}>
                  <Download aria-hidden className="size-4" />
                  {t('export', { count: selected.length })}
                </Button>
              )
            : undefined
        }
        empty={<EmptyState title={t('empty.title')} body={t('empty.body')} />}
      />
    </>
  )
}
