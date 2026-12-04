import { useTranslation } from 'react-i18next'
import {
  useActivityQuery,
  useAdminBookingsQuery,
  useAdminPaymentsQuery,
  useAdminToursQuery,
} from '@/entities/api'
import { formatMoney } from '@/shared/lib/money'
import { formatNumber, formatPercent } from '@/admin/shared/lib'
import { AdminLink } from '@/admin/shared/routing'
import {
  ActivityFeed,
  ErrorState,
  PageHeader,
  PageLoading,
  Panel,
  StatCard,
} from '@/admin/shared/ui'
import {
  dashboardStats,
  monthlyCollections,
  pendingWorklist,
  upcomingOccupancy,
} from '../model/stats'
import { CollectionsChart } from '../ui/CollectionsChart'
import { PendingWorklist } from '../ui/PendingWorklist'
import { UpcomingOccupancy } from '../ui/UpcomingOccupancy'

const linkClass = 'text-ink-muted underline-offset-4 hover:text-ink hover:underline'

export function DashboardPage() {
  const { t } = useTranslation('adminDashboard')
  const tours = useAdminToursQuery()
  const bookings = useAdminBookingsQuery()
  const payments = useAdminPaymentsQuery()
  const activity = useActivityQuery(8)

  const queries = [tours, bookings, payments]
  if (queries.some((query) => query.isError)) {
    return (
      <>
        <PageHeader title={t('title')} />
        <ErrorState onRetry={() => queries.forEach((query) => void query.refetch())} />
      </>
    )
  }
  if (!tours.data || !bookings.data || !payments.data) {
    return (
      <>
        <PageHeader title={t('title')} />
        <PageLoading />
      </>
    )
  }

  const stats = dashboardStats(tours.data, bookings.data, payments.data)
  const worklist = pendingWorklist(bookings.data)
  const upcoming = upcomingOccupancy(tours.data, bookings.data)
  const collections = monthlyCollections(payments.data, stats.currency)

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('cards.active')}
          value={formatNumber(stats.activeBookings)}
          hint={t('cards.activeHint')}
          to="bookings"
          query={{ status: 'active' }}
        />
        <StatCard
          label={t('cards.pending')}
          value={formatMoney(stats.pendingAmount, stats.currency)}
          hint={t('cards.pendingHint', { count: stats.pendingCount })}
          tone={stats.pendingCount > 0 ? 'warning' : 'neutral'}
          to="bookings"
          query={{ view: 'due' }}
        />
        <StatCard
          label={t('cards.collected')}
          value={formatMoney(stats.collectedThisMonth, stats.currency)}
          hint={t('cards.collectedHint', { count: stats.paymentsThisMonth })}
          to="payments"
          query={{ range: 'thisMonth' }}
        />
        <StatCard
          label={t('cards.occupancy')}
          value={formatPercent(stats.occupancy)}
          hint={t('cards.occupancyHint', { taken: stats.seatsTaken, capacity: stats.seatCapacity })}
          to="calendar"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel
          title={t('worklist.title')}
          className="xl:col-span-2"
          actions={
            <AdminLink to="bookings" query={{ view: 'due' }} className={linkClass}>
              {t('viewAll')}
            </AdminLink>
          }
        >
          <PendingWorklist bookings={worklist} />
        </Panel>

        <Panel
          title={t('upcoming.title')}
          actions={
            <AdminLink to="calendar" className={linkClass}>
              {t('upcoming.calendar')}
            </AdminLink>
          }
        >
          <UpcomingOccupancy items={upcoming} />
        </Panel>

        <Panel
          title={t('chart.title')}
          className="flex flex-col xl:col-span-2"
          bodyClassName="flex flex-1 flex-col px-5 py-4"
        >
          <CollectionsChart data={collections} currency={stats.currency} />
        </Panel>

        <Panel title={t('activity.title')} bodyClassName="px-5 py-1">
          <ActivityFeed entries={activity.data ?? []} />
        </Panel>
      </div>
    </>
  )
}
