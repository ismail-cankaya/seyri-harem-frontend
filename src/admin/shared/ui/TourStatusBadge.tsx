import { useTranslation } from 'react-i18next'
import type { TourStatus } from '@/entities/tour'
import { Badge, type BadgeTone } from '@/shared/ui'

const TONES: Record<TourStatus, BadgeTone> = {
  draft: 'warning',
  published: 'success',
  closed: 'neutral',
  completed: 'neutral',
}

/** Where a tour is in its life: draft, on sale, closed to sales or departed. */
export function TourStatusBadge({ status }: { status: TourStatus }) {
  const { t } = useTranslation('admin')
  return (
    <Badge tone={TONES[status]} className="whitespace-nowrap">
      {t(`tourStatus.${status}`)}
    </Badge>
  )
}
