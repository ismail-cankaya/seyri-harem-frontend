import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import type { PhysicalRoom } from '@/entities/booking'

/** "4 kişilik oda · 3": a room of the rooming list as staff and the hotel refer to it. */
export function useRoomLabel() {
  const { t } = useTranslation(['admin', 'domain'])
  return useCallback(
    (room: Pick<PhysicalRoom, 'roomType' | 'number'>) =>
      t('admin:roomLabel', { type: t(`domain:roomType.${room.roomType}`), number: room.number }),
    [t],
  )
}
