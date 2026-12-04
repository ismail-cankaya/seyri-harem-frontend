import { useTranslation } from 'react-i18next'
import { GripVertical } from 'lucide-react'
import {
  moveError,
  type PhysicalRoom,
  type RoomingGuest,
  type RoomingPlan,
} from '@/entities/booking'
import { cn } from '@/shared/lib/cn'
import { DenseSelect } from '@/admin/shared/ui'

const WAITING = '__waiting'

/**
 * One guest in a bed. Shared guests can be dragged (mouse) or moved with the select below the
 * name (keyboard, touch, screen readers); the select offers only rooms that take them.
 */
export function GuestChip({
  guest,
  plan,
  current,
  roomLabel,
  disabled,
  onMove,
  onDragStart,
  onDragEnd,
}: {
  guest: RoomingGuest
  plan: RoomingPlan
  /** Room the guest is in; null in the waiting list. */
  current: PhysicalRoom | null
  roomLabel: (room: PhysicalRoom) => string
  disabled: boolean
  onMove: (guest: RoomingGuest, roomKey: string | null) => void
  onDragStart: (guest: RoomingGuest) => void
  onDragEnd: () => void
}) {
  const { t } = useTranslation(['adminRooming', 'booking', 'domain'])
  const name = `${guest.firstName} ${guest.lastName}`
  const movable = guest.kind === 'shared'
  const targets = movable
    ? plan.rooms.filter((room) => room.key !== current?.key && moveError(guest, room) === null)
    : []

  return (
    <div
      draggable={movable && !disabled}
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', guest.key)
        event.dataTransfer.effectAllowed = 'move'
        onDragStart(guest)
      }}
      onDragEnd={onDragEnd}
      className={cn(
        'flex flex-col gap-1.5 rounded-sm border border-border bg-surface-raised px-2.5 py-2',
        movable && !disabled && 'cursor-grab active:cursor-grabbing',
      )}
    >
      <div className="flex items-start gap-1.5">
        {movable && <GripVertical aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-muted" />}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{name}</p>
          <p className="text-xs text-ink-muted">
            <span className="tabular">{guest.reference}</span>
            {' · '}
            {t(`domain:gender.${guest.gender}`)}
            {guest.ageGroup !== 'adult' && ` · ${t(`booking:guests.group.${guest.ageGroup}`)}`}
          </p>
        </div>
      </div>
      {movable && (
        <DenseSelect
          aria-label={t('moveLabel', { name })}
          value=""
          disabled={disabled}
          onChange={(event) => {
            const value = event.target.value
            if (value) onMove(guest, value === WAITING ? null : value)
          }}
          className="h-8 text-xs"
        >
          <option value="">{t('moveTo')}</option>
          {current && <option value={WAITING}>{t('toWaiting')}</option>}
          {targets.map((room) => (
            <option key={room.key} value={room.key}>
              {roomLabel(room)}
              {room.use === 'shared' ? ` (${room.guests.length}/${room.capacity})` : ''}
            </option>
          ))}
        </DenseSelect>
      )}
    </div>
  )
}
