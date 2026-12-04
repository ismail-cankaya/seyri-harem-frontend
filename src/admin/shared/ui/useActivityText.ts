import { useTranslation } from 'react-i18next'
import type { Activity } from '@/entities/activity'
import type { BookingStatus } from '@/entities/booking'
import { formatMoney, type Currency } from '@/shared/lib/money'
import { formatDateTime } from '@/admin/shared/lib'

/** One sentence per log entry: what happened, then who and when. */
export function useActivityText() {
  const { t } = useTranslation(['admin', 'domain'])
  return (entry: Activity): string => {
    const data = entry.data ?? {}
    switch (entry.type) {
      case 'payment_recorded':
        return t('activity.payment_recorded', {
          amount: formatMoney(Number(data.amount ?? 0), (data.currency as Currency) ?? 'USD'),
        })
      case 'status_changed':
        return t('activity.status_changed', {
          from: t(`domain:bookingStatus.${data.from as BookingStatus}`),
          to: t(`domain:bookingStatus.${data.to as BookingStatus}`),
        })
      case 'hold_extended':
        return t('activity.hold_extended', { until: formatDateTime(String(data.until ?? '')) })
      case 'note_added':
        return t('activity.note_added', { text: String(data.text ?? '') })
      case 'booking_created':
        return t(
          data.source === 'admin' ? 'activity.booking_created_admin' : 'activity.booking_created',
        )
      default:
        return t(`activity.${entry.type}`, { detail: String(data.detail ?? '') })
    }
  }
}
