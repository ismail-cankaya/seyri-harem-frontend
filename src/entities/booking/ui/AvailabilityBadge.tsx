import { useTranslation } from 'react-i18next'
import { Badge } from '@/shared/ui'
import type { TourAvailability } from '../availability'

/** "Müsait" / "Son 8 yer" / "Kontenjan doldu" / "Kişi sayınıza uygun değil" */
export function AvailabilityBadge({
  availability,
  seated,
}: {
  availability: TourAvailability
  /** Party size to check against; omit to show the tour's own state. */
  seated?: number
}) {
  const { t } = useTranslation('domain')

  if (availability.status === 'full') return <Badge tone="danger">{t('availability.full')}</Badge>
  if (seated !== undefined && seated > availability.remaining) {
    return <Badge tone="neutral">{t('availability.unsuitable')}</Badge>
  }
  if (availability.status === 'limited') {
    return (
      <Badge tone="warning">{t('availability.limited', { count: availability.remaining })}</Badge>
    )
  }
  return <Badge tone="success">{t('availability.available')}</Badge>
}
