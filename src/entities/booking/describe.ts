import { findRoom, type Tour } from '@/entities/tour'
import { i18n } from '@/shared/i18n'
import { countGuests, type RoomAllocation } from './model'

/** "2 × 2 kişilik oda (özel), 1 yatak, 4 kişilik oda (Kadın, paylaşımlı)" */
export function describeRooms(
  tour: Pick<Tour, 'rooms' | 'roomMode'>,
  rooms: RoomAllocation[],
): string {
  const parts: string[] = []
  const privateCounts = new Map<string, number>()
  const sharedCounts = new Map<string, number>()

  for (const allocation of rooms) {
    if (allocation.kind === 'private') {
      privateCounts.set(allocation.roomId, (privateCounts.get(allocation.roomId) ?? 0) + 1)
    } else {
      const key = `${allocation.roomId}|${allocation.gender}`
      sharedCounts.set(key, (sharedCounts.get(key) ?? 0) + allocation.adults)
    }
  }

  for (const [roomId, count] of privateCounts) {
    const room = findRoom(tour, roomId)
    if (!room) continue
    const roomName = i18n.t(`domain:roomType.${room.roomType}`)
    parts.push(
      i18n.t(
        tour.roomMode === 'fixed' ? 'booking:roomSummary.fixed' : 'booking:roomSummary.private',
        {
          count,
          room: roomName,
        },
      ),
    )
  }
  for (const [key, count] of sharedCounts) {
    const [roomId, gender] = key.split('|') as [string, 'male' | 'female']
    const room = findRoom(tour, roomId)
    if (!room) continue
    parts.push(
      i18n.t('booking:roomSummary.shared', {
        count,
        room: i18n.t(`domain:roomType.${room.roomType}`),
        gender: i18n.t(`domain:gender.${gender}`),
      }),
    )
  }
  return parts.join(', ')
}

/** "2 yetişkin, 1 bebek" */
export function describeGuests(rooms: RoomAllocation[]): string {
  const guests = countGuests(rooms)
  return (['adults', 'children', 'infants'] as const)
    .filter((key) => guests[key] > 0)
    .map((key) => i18n.t(`domain:guests.${key}`, { count: guests[key] }))
    .join(', ')
}
