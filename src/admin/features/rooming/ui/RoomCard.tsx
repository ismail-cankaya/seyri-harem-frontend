import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { bedsUsed, moveError, type PhysicalRoom, type RoomingGuest } from '@/entities/booking'
import { cn } from '@/shared/lib/cn'
import { Badge } from '@/shared/ui'

/**
 * A room of the rooming list and a drop target. While a guest is dragged, rooms that cannot
 * take them say why (other gender, full, private) instead of accepting the drop.
 */
export function RoomCard({
  room,
  label,
  dragging,
  onDrop,
  children,
}: {
  room: PhysicalRoom
  label: string
  dragging: RoomingGuest | null
  onDrop: (room: PhysicalRoom) => void
  children: ReactNode
}) {
  const { t } = useTranslation('adminRooming')
  const [over, setOver] = useState(false)
  const blocked = dragging ? moveError(dragging, room) : null
  const sameRoom = dragging !== null && room.guests.some((guest) => guest.key === dragging.key)
  const accepts = dragging !== null && blocked === null && !sameRoom
  const beds = bedsUsed(room)
  const emptyBeds = Math.max(0, room.capacity - beds)

  return (
    // A drop target for the mouse; the move select on each guest is the keyboard and touch path.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <section
      aria-label={label}
      onDragOver={(event) => {
        if (!accepts) return
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        if (accepts) onDrop(room)
      }}
      className={cn(
        'flex flex-col gap-2 rounded-card border bg-surface-raised p-3 transition-colors',
        over ? 'border-primary bg-primary/5' : 'border-border',
        dragging && !accepts && !sameRoom && 'opacity-55',
        accepts && !over && 'border-dashed border-primary/60',
      )}
    >
      <header className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{label}</h3>
        <span className="flex items-center gap-2">
          {room.use === 'empty' ? (
            <span className="text-xs text-ink-muted">{t('use.empty')}</span>
          ) : (
            <Badge
              tone={room.use === 'private' ? 'neutral' : 'accent'}
              className="whitespace-nowrap"
            >
              {room.use === 'private'
                ? t('use.private', { reference: room.reference })
                : t(`use.${room.gender ?? 'male'}`)}
            </Badge>
          )}
          <span className="text-xs text-ink-muted tabular">
            {t('beds', { used: beds, capacity: room.capacity })}
          </span>
        </span>
      </header>
      {dragging && blocked && !sameRoom && (
        <p className="text-xs text-ink-muted">{t(`blocked.${blocked}`)}</p>
      )}
      <ul className="flex flex-col gap-1.5">
        {children}
        {Array.from({ length: room.use === 'private' ? 0 : emptyBeds }, (_, n) => (
          <li
            key={`empty-${n}`}
            className="rounded-sm border border-dashed border-border px-2.5 py-2 text-xs text-ink-muted"
          >
            {t('emptyBed')}
          </li>
        ))}
      </ul>
    </section>
  )
}
