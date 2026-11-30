import { useTranslation } from 'react-i18next'
import type { PriceLine } from '@/entities/booking'
import { findRoom, type Tour } from '@/entities/tour'

/** Human label of a price line, e.g. "2 × 2 kişilik oda, özel". */
export function usePriceLineLabel(tour: Pick<Tour, 'rooms' | 'extras'>) {
  const { t } = useTranslation(['booking', 'domain'])
  return (line: PriceLine) => {
    if (line.kind === 'extra') {
      const extra = tour.extras.find((item) => item.id === line.refId)
      return t('summary.lines.extra', { name: extra?.name ?? '', count: line.quantity })
    }
    const room = findRoom(tour, line.refId)
    const roomName = room ? t(`domain:roomType.${room.roomType}`) : ''
    return t(`summary.lines.${line.kind}`, { count: line.quantity, room: roomName })
  }
}
