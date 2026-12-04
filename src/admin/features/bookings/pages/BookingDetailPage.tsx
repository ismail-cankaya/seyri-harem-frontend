import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { Clock, RefreshCw } from 'lucide-react'
import { ApiError, useAdminBookingQuery } from '@/entities/api'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui'
import { useCan } from '@/admin/shared/auth'
import { durationUntil, formatDateTime } from '@/admin/shared/lib'
import { EmptyState, ErrorState, PageHeader, PageLoading, StatusBadge } from '@/admin/shared/ui'
import { ContactPanel } from '../ui/ContactPanel'
import { ExtendHoldDialog } from '../ui/ExtendHoldDialog'
import { NotesPanel } from '../ui/NotesPanel'
import { PaymentPanel } from '../ui/PaymentPanel'
import { RecordPaymentDialog } from '../ui/RecordPaymentDialog'
import { RoomsPanel } from '../ui/RoomsPanel'
import { StatusDialog } from '../ui/StatusDialog'

type Overlay = 'payment' | 'status' | 'hold' | null

export function BookingDetailPage() {
  const { t } = useTranslation(['adminBookings', 'admin'])
  const { reference = '' } = useParams()
  const query = useAdminBookingQuery(reference)
  const canRecord = useCan('payments.record')
  const [overlay, setOverlay] = useState<Overlay>(null)
  const [now] = useState(() => new Date())
  const close = () => setOverlay(null)
  const crumbs = [{ label: t('title'), to: 'bookings' as const }]

  if (query.isError) {
    const missing = query.error instanceof ApiError && query.error.code === 'not_found'
    return (
      <>
        <PageHeader title={reference} breadcrumbs={crumbs} />
        {missing ? (
          <EmptyState title={t('detail.notFound')} body={t('detail.notFoundBody')} />
        ) : (
          <ErrorState onRetry={() => void query.refetch()} />
        )}
      </>
    )
  }
  if (!query.data) {
    return (
      <>
        <PageHeader title={reference} breadcrumbs={crumbs} />
        <PageLoading />
      </>
    )
  }

  const detail = query.data
  const { booking } = detail
  const hold = booking.status === 'pending_payment' ? booking.holdExpiresAt : null
  const holdUrgent = hold !== null && new Date(hold).getTime() - now.getTime() < 12 * 3_600_000

  return (
    <>
      <PageHeader
        title={booking.reference}
        breadcrumbs={crumbs}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <StatusBadge status={booking.status} />
            <span>{t('detail.created', { date: formatDateTime(booking.createdAt) })}</span>
            {hold && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 tabular',
                  holdUrgent && 'font-medium text-warning',
                )}
              >
                <Clock aria-hidden className="size-3.5" />
                {t('detail.holdLeft', { time: durationUntil(hold, now) })}
              </span>
            )}
          </span>
        }
        actions={
          <>
            {booking.status === 'pending_payment' && (
              <Button variant="outline" size="sm" onClick={() => setOverlay('hold')}>
                <Clock aria-hidden className="size-4" />
                {t('hold.open')}
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => setOverlay('status')}>
              <RefreshCw aria-hidden className="size-4" />
              {t('status.open')}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
          <PaymentPanel
            detail={detail}
            canRecord={canRecord}
            onRecord={() => setOverlay('payment')}
          />
          <RoomsPanel detail={detail} />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <ContactPanel detail={detail} />
          <NotesPanel detail={detail} />
        </div>
      </div>

      <RecordPaymentDialog booking={booking} open={overlay === 'payment'} onClose={close} />
      <StatusDialog booking={booking} open={overlay === 'status'} onClose={close} />
      <ExtendHoldDialog booking={booking} open={overlay === 'hold'} onClose={close} />
    </>
  )
}
