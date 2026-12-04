import { useTranslation } from 'react-i18next'
import type { Activity } from '@/entities/activity'
import type { ExportRecord } from '@/entities/api'
import type { BookingStatus } from '@/entities/booking'
import type { TourStatus } from '@/entities/tour'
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
      case 'tour_updated':
        return data.status
          ? t('activity.tour_status', {
              detail: String(data.detail ?? ''),
              status: t(`tourStatus.${data.status as TourStatus}`),
            })
          : t('activity.tour_updated', { detail: String(data.detail ?? '') })
      case 'rooming_updated':
        return data.count
          ? t('activity.rooming_auto', { count: Number(data.count) })
          : t('activity.rooming_updated', { detail: String(data.detail ?? '') })
      case 'data_exported':
        return data.kind
          ? t('activity.data_exported', {
              detail: t('activity.exportDetail', {
                kind: t(`exportKind.${data.kind as ExportRecord['kind']}`),
                rows: Number(data.rows ?? 0),
              }),
            })
          : t('activity.data_exported', { detail: String(data.detail ?? '') })
      case 'content_updated': {
        const action = data.action as 'created' | 'updated' | 'deleted' | undefined
        const detail = String(data.detail ?? '')
        if (!action) return t('activity.content_updated', { detail })
        if (data.section === 'announcement') return t(`activity.announcement.${action}`, { detail })
        return t(`activity.content.${action}`, {
          section: t(`contentSection.${data.section as 'faq' | 'guide' | 'testimonial'}`),
          detail,
        })
      }
      case 'settings_updated': {
        const user = String(data.user ?? '')
        if (data.action === 'removed') return t('activity.settings.removed', { user })
        if (data.action === 'invited' || data.action === 'role') {
          return t(`activity.settings.${data.action}`, {
            user,
            role: t(`roles.${data.role as 'staff' | 'admin'}`),
          })
        }
        if (!data.changed) return t('activity.settings_updated', { detail: '' })
        const sections = String(data.changed)
          .split(',')
          .map((section) =>
            t(
              `activity.settings.sections.${section as 'contact' | 'holdHours' | 'paymentMethods'}`,
              {
                hours: Number(data.holdHours ?? 0),
              },
            ),
          )
          .join(', ')
        return t('activity.settings.changed', { sections })
      }
      default:
        return t(`activity.${entry.type}`, { detail: String(data.detail ?? '') })
    }
  }
}
