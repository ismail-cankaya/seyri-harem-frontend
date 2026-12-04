import { useTranslation } from 'react-i18next'
import type { TourWithAvailability } from '@/entities/api'
import {
  allocateFixed,
  countGuests,
  privateRoomsOf,
  setPrivateCount,
  setPrivateOccupancy,
  setSharedBeds,
  sharedBedsOf,
  type RoomAllocation,
} from '@/entities/booking'
import type { TourRoom } from '@/entities/tour'
import { formatMoney } from '@/shared/lib/money'
import { NumberStepper } from '@/shared/ui'
import { DenseSelect } from '@/admin/shared/ui'

const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i)

function Stepper({
  label,
  value,
  max,
  onChange,
}: {
  label: string
  value: number
  max: number
  onChange: (value: number) => void
}) {
  const { t } = useTranslation('adminBookings')
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm">{label}</span>
      <NumberStepper
        value={value}
        max={max}
        onChange={onChange}
        label={label}
        decrementLabel={t('new.decrease', { item: label })}
        incrementLabel={t('new.increase', { item: label })}
      />
    </div>
  )
}

function SelectableRoom({
  tour,
  room,
  rooms,
  onChange,
}: {
  tour: TourWithAvailability
  room: TourRoom
  rooms: RoomAllocation[]
  onChange: (rooms: RoomAllocation[]) => void
}) {
  const { t } = useTranslation(['adminBookings', 'domain'])
  const free = tour.availability.rooms.find((entry) => entry.roomId === room.id)
  const own = privateRoomsOf(rooms, room.id)
  const name = t(`domain:roomType.${room.roomType}`)
  const money = (amount: number) => formatMoney(amount, tour.currency)

  return (
    <fieldset className="rounded-sm border border-border p-4">
      <legend className="px-1 text-sm font-semibold">{name}</legend>
      <p className="mb-3 text-xs text-ink-muted tabular">
        {t('new.roomFree', {
          rooms: Math.max(0, free?.roomsFree ?? 0),
          beds: free?.bedsFree ?? 0,
        })}
      </p>
      <div className="flex flex-col gap-3">
        {room.privatePrice !== null && (
          <>
            <Stepper
              label={t('new.privateRooms', { price: money(room.privatePrice) })}
              value={own.length}
              max={own.length + Math.max(0, free?.roomsFree ?? 0)}
              onChange={(count) => onChange(setPrivateCount(rooms, room, count))}
            />
            {own.map((allocation, n) => (
              <div
                key={n}
                className="grid grid-cols-[auto_1fr_1fr_1fr] items-center gap-2 pl-3 text-xs"
              >
                <span className="text-ink-muted">{t('new.roomN', { n: n + 1 })}</span>
                {(['adults', 'children', 'infants'] as const).map((field) => {
                  const options =
                    field === 'adults'
                      ? range(1, room.capacity - allocation.children)
                      : field === 'children'
                        ? range(0, room.capacity - allocation.adults)
                        : range(0, 2)
                  return (
                    <label key={field} className="flex flex-col gap-0.5">
                      <span className="text-ink-muted">{t(`new.occupancy.${field}`)}</span>
                      <DenseSelect
                        value={allocation[field]}
                        onChange={(event) =>
                          onChange(
                            setPrivateOccupancy(rooms, room.id, n, {
                              ...allocation,
                              [field]: Number(event.target.value),
                            }),
                          )
                        }
                      >
                        {options.map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </DenseSelect>
                    </label>
                  )
                })}
              </div>
            ))}
          </>
        )}
        {room.sharedPrice !== null &&
          (['male', 'female'] as const).map((gender) => (
            <Stepper
              key={gender}
              label={t('new.sharedBeds', {
                gender: t(`domain:gender.${gender}`),
                price: money(room.sharedPrice ?? 0),
              })}
              value={sharedBedsOf(rooms, room.id, gender)}
              max={sharedBedsOf(rooms, room.id, gender) + (free?.sharedBedsFree[gender] ?? 0)}
              onChange={(beds) => onChange(setSharedBeds(rooms, room.id, gender, beds))}
            />
          ))}
      </div>
    </fieldset>
  )
}

/** Rooms and guests for a phone booking, with the same building blocks as the site. */
export function RoomSelector({
  tour,
  rooms,
  onChange,
}: {
  tour: TourWithAvailability
  rooms: RoomAllocation[]
  onChange: (rooms: RoomAllocation[]) => void
}) {
  const { t } = useTranslation('adminBookings')

  if (tour.roomMode === 'fixed') {
    const party = countGuests(rooms)
    const set = (patch: Partial<typeof party>) => {
      const next = { ...party, ...patch }
      onChange(next.adults > 0 ? allocateFixed(tour, next) : [])
    }
    return (
      <div className="flex max-w-md flex-col gap-3">
        <p className="text-sm text-ink-muted">{t('new.fixedIntro')}</p>
        <Stepper
          label={t('new.occupancy.adults')}
          value={party.adults}
          max={Math.max(party.adults, tour.availability.remaining)}
          onChange={(adults) => set({ adults })}
        />
        <Stepper
          label={t('new.occupancy.children')}
          value={party.children}
          max={Math.max(party.children, tour.availability.remaining - party.adults)}
          onChange={(children) => set({ children })}
        />
        <Stepper
          label={t('new.occupancy.infants')}
          value={party.infants}
          max={Math.max(party.infants, party.adults)}
          onChange={(infants) => set({ infants })}
        />
      </div>
    )
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {tour.rooms.map((room) => (
        <SelectableRoom key={room.id} tour={tour} room={room} rooms={rooms} onChange={onChange} />
      ))}
    </div>
  )
}
