import { useTranslation } from 'react-i18next'
import { useTourStatusMutation, type AdminTourDetail } from '@/entities/api'
import { tourStatusTargets, type TourStatus } from '@/entities/tour'
import { todayISO } from '@/shared/lib/date'
import { Button } from '@/shared/ui'

/** Publish, close, reopen, back to draft or complete: only the moves the tour allows now. */
export function TourStatusActions({ detail }: { detail: AdminTourDetail }) {
  const { t } = useTranslation(['adminTours', 'admin'])
  const mutation = useTourStatusMutation(detail.tour.id)
  const targets = tourStatusTargets(detail.tour, detail.activeBookings > 0, todayISO())
  if (targets.length === 0) return null

  const label = (status: TourStatus) => {
    if (status === 'published') {
      return detail.tour.status === 'draft' ? t('status.publish') : t('status.reopen')
    }
    if (status === 'closed') return t('status.close')
    if (status === 'draft') return t('status.draft')
    return t('status.complete')
  }

  return (
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className="sr-only">{t('status.label')}</legend>
      {targets.map((status) => (
        <Button
          key={status}
          type="button"
          size="sm"
          variant={status === 'published' ? 'primary' : 'outline'}
          disabled={mutation.isPending}
          onClick={() => mutation.mutate(status)}
        >
          {label(status)}
        </Button>
      ))}
      <output className="w-full text-xs text-ink-muted empty:hidden md:w-auto">
        {mutation.isError
          ? t('status.error')
          : mutation.isSuccess
            ? t('status.changed', { status: t(`admin:tourStatus.${mutation.data.tour.status}`) })
            : ''}
      </output>
    </fieldset>
  )
}
