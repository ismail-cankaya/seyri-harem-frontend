import { useTranslation } from 'react-i18next'
import type { BookingStatus } from '@/entities/booking'
import { Badge, type BadgeTone } from '@/shared/ui'

const TONES: Record<BookingStatus, BadgeTone> = {
  pending_payment: 'warning',
  deposit_paid: 'accent',
  paid: 'success',
  completed: 'neutral',
  cancelled: 'danger',
  expired: 'neutral',
}

/** ADR-0003 booking status with a colour per stage of the lifecycle. */
export function StatusBadge({ status }: { status: BookingStatus }) {
  const { t } = useTranslation('domain')
  return (
    <Badge tone={TONES[status]} className="whitespace-nowrap">
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {t(`bookingStatus.${status}`)}
    </Badge>
  )
}
