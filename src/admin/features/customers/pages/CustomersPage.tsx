import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { Search } from 'lucide-react'
import { useCustomersQuery } from '@/entities/api'
import { cn } from '@/shared/lib/cn'
import { AdminLink } from '@/admin/shared/routing'
import {
  DataTable,
  DenseField,
  DenseInput,
  EmptyState,
  ErrorState,
  PageHeader,
  PageLoading,
} from '@/admin/shared/ui'
import { filterCustomers, parseCustomerView, type CustomerView } from '../model/filter'
import { useCustomerColumns } from '../ui/customerColumns'

const VIEWS: CustomerView[] = ['all', 'member', 'guest']

const tabClass = (active: boolean) =>
  cn(
    'inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium',
    active ? 'bg-ink text-surface' : 'text-ink-muted hover:bg-ink/5 hover:text-ink',
  )

export function CustomersPage() {
  const { t } = useTranslation('adminCustomers')
  const [params, setParams] = useSearchParams()
  const view = parseCustomerView(params.get('kind'))
  const query = params.get('q') ?? ''
  const customers = useCustomersQuery()
  const columns = useCustomerColumns()
  const rows = useMemo(
    () => filterCustomers(customers.data ?? [], view, query),
    [customers.data, view, query],
  )
  const counts = useMemo(
    () => ({
      all: customers.data?.length ?? 0,
      member: customers.data?.filter((customer) => customer.kind === 'member').length ?? 0,
      guest: customers.data?.filter((customer) => customer.kind === 'guest').length ?? 0,
    }),
    [customers.data],
  )

  const header = <PageHeader title={t('title')} description={t('description')} />
  if (customers.isError) {
    return (
      <>
        {header}
        <ErrorState onRetry={() => void customers.refetch()} />
      </>
    )
  }
  if (!customers.data) {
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
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <nav aria-label={t('views.label')} className="-mx-1 flex gap-1 overflow-x-auto px-1">
          {VIEWS.map((option) => (
            <AdminLink
              key={option}
              to="customers"
              query={{ kind: option === 'all' ? undefined : option, q: query || undefined }}
              aria-current={view === option ? 'page' : undefined}
              className={tabClass(view === option)}
            >
              {t(`views.${option}`)}
              <span className="text-xs tabular opacity-70">{counts[option]}</span>
            </AdminLink>
          ))}
        </nav>
        <DenseField label={t('search')} className="md:w-80">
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
                onChange={(event) =>
                  setParams(
                    (previous) => {
                      const next = new URLSearchParams(previous)
                      if (event.target.value) next.set('q', event.target.value)
                      else next.delete('q')
                      return next
                    },
                    { replace: true },
                  )
                }
                placeholder={t('searchPlaceholder')}
                className="w-full pl-8"
              />
            </div>
          )}
        </DenseField>
      </div>
      <p className="mb-3 text-sm text-ink-muted" aria-live="polite">
        {t('result', { count: rows.length })}
      </p>
      <DataTable
        key={view}
        data={rows}
        columns={columns}
        getRowId={(customer) => customer.id}
        rowLabel={(customer) => customer.fullName}
        caption={t(`views.${view}`)}
        persistKey="customers"
        initialSorting={[{ id: 'lastBooking', desc: true }]}
        initiallyHidden={['email']}
        resetPageOn={`${view}|${query}`}
        empty={<EmptyState title={t('empty.title')} body={t('empty.body')} />}
      />
    </>
  )
}
