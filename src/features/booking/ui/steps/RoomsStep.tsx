import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import type { TourWithAvailability } from '@/entities/api'
import {
  allocateFixed,
  countGuests,
  describeGuests,
  describeRooms,
  validateAgainstAvailability,
  type GuestCount,
  type RoomAllocation,
} from '@/entities/booking'
import type { TourRoom } from '@/entities/tour'
import { formatMoney } from '@/shared/lib/money'
import { NumberStepper } from '@/shared/ui'
import {
  fits,
  privateRoomsOf,
  setPrivateCount,
  setPrivateOccupancy,
  setSharedBeds,
  sharedBedsOf,
  type SharedGender as Gender,
} from '@/entities/booking'

type Props = {
  tour: TourWithAvailability
  rooms: RoomAllocation[]
  onChange: (rooms: RoomAllocation[]) => void
  searched: GuestCount
}

function Steppers({
  value,
  onChange,
  max,
  min,
  label,
  text = label,
}: {
  value: number
  onChange: (value: number) => void
  max: number
  min: number
  /** Accessible name, with context ("4 kişilik oda, Erkek yatağı"). */
  label: string
  /** Visible text when the surrounding card already gives the context. */
  text?: string
}) {
  const { t } = useTranslation('common')
  return (
    <div className="flex items-center justify-between gap-4">
      <span aria-hidden className="text-sm">
        {text}
      </span>
      <NumberStepper
        value={value}
        onChange={onChange}
        min={min}
        max={max}
        label={label}
        decrementLabel={`${label}: ${t('actions.decrease')}`}
        incrementLabel={`${label}: ${t('actions.increase')}`}
      />
    </div>
  )
}

function RoomOption({ tour, room, rooms, onChange }: Omit<Props, 'searched'> & { room: TourRoom }) {
  const { t } = useTranslation(['booking', 'domain'])
  const money = (amount: number) => formatMoney(amount, tour.currency)
  const roomName = t(`domain:roomType.${room.roomType}`)
  const privateRooms = privateRoomsOf(rooms, room.id)
  const canFit = (next: RoomAllocation[]) => fits(tour, tour.availability, next)

  const privateMax = canFit(setPrivateCount(rooms, room, privateRooms.length + 1))
    ? privateRooms.length + 1
    : privateRooms.length
  const bedMax = (gender: Gender) => {
    const beds = sharedBedsOf(rooms, room.id, gender)
    return canFit(setSharedBeds(rooms, room.id, gender, beds + 1)) ? beds + 1 : beds
  }

  return (
    <li className="rounded-card border border-border bg-surface-raised p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-2xl">{roomName}</h3>
        <p className="text-sm text-ink-muted">{t('rooms.capacity', { count: room.capacity })}</p>
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-muted">
        {room.features.map((feature) => (
          <li key={feature} className="flex items-center gap-1.5">
            <Check aria-hidden className="size-3.5 text-accent" />
            {feature}
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {room.privatePrice !== null && (
          <fieldset className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
            <legend className="font-medium">{t('rooms.private')}</legend>
            <p className="-mt-2 text-sm text-ink-muted tabular">
              {t('rooms.privateHint', { price: money(room.privatePrice) })}
            </p>
            <Steppers
              label={t('rooms.privateCount', { room: roomName })}
              text={t('rooms.privateCountShort')}
              value={privateRooms.length}
              min={0}
              max={privateMax}
              onChange={(count) => onChange(setPrivateCount(rooms, room, count))}
            />
            {privateRooms.map((allocation, n) => {
              const set = (patch: Partial<typeof allocation>) => {
                const next = { ...allocation, ...patch }
                next.infants = Math.min(next.infants, next.adults)
                onChange(setPrivateOccupancy(rooms, room.id, n, next))
              }
              return (
                <fieldset
                  key={n}
                  className="m-0 flex min-w-0 flex-col gap-2 rounded-sm bg-surface p-4"
                >
                  <legend className="sr-only">{t('rooms.roomN', { n: n + 1 })}</legend>
                  <p aria-hidden className="text-sm font-medium">
                    {t('rooms.roomN', { n: n + 1 })}
                  </p>
                  <Steppers
                    label={`${t('rooms.roomN', { n: n + 1 })}, ${t('rooms.adults')}`}
                    text={t('rooms.adults')}
                    value={allocation.adults}
                    min={1}
                    max={room.capacity - allocation.children}
                    onChange={(adults) => set({ adults })}
                  />
                  <Steppers
                    label={`${t('rooms.roomN', { n: n + 1 })}, ${t('rooms.children')}`}
                    text={t('rooms.children')}
                    value={allocation.children}
                    min={0}
                    max={room.capacity - allocation.adults}
                    onChange={(children) => set({ children })}
                  />
                  <Steppers
                    label={`${t('rooms.roomN', { n: n + 1 })}, ${t('rooms.infants')}`}
                    text={t('rooms.infants')}
                    value={allocation.infants}
                    min={0}
                    max={allocation.adults}
                    onChange={(infants) => set({ infants })}
                  />
                </fieldset>
              )
            })}
          </fieldset>
        )}

        {room.sharedPrice !== null && (
          <fieldset className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
            <legend className="font-medium">{t('rooms.shared')}</legend>
            <p className="-mt-2 text-sm text-ink-muted tabular">
              {t('rooms.sharedHint', { price: money(room.sharedPrice) })}
            </p>
            {(['male', 'female'] as const).map((gender) => (
              <Steppers
                key={gender}
                label={`${roomName}, ${t(`rooms.${gender}`)}`}
                text={t(`rooms.${gender}`)}
                value={sharedBedsOf(rooms, room.id, gender)}
                min={0}
                max={bedMax(gender)}
                onChange={(beds) => onChange(setSharedBeds(rooms, room.id, gender, beds))}
              />
            ))}
          </fieldset>
        )}
      </div>
    </li>
  )
}

function FixedParty({ tour, rooms, onChange }: Omit<Props, 'searched'>) {
  const { t } = useTranslation(['booking', 'domain'])
  const party = countGuests(rooms)
  const room = tour.rooms[0]
  const update = (patch: Partial<GuestCount>) => {
    const next = { ...party, ...patch }
    next.infants = Math.min(next.infants, next.adults)
    onChange(allocateFixed(tour, next))
  }
  const canAdd = fits(
    tour,
    tour.availability,
    allocateFixed(tour, { ...party, adults: party.adults + 1 }),
  )

  return (
    <div className="rounded-card border border-border bg-surface-raised p-6">
      <h3 className="text-2xl">{t(`domain:roomType.${room.roomType}`)}</h3>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-muted">
        {room.features.map((feature) => (
          <li key={feature} className="flex items-center gap-1.5">
            <Check aria-hidden className="size-3.5 text-accent" />
            {feature}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex max-w-sm flex-col gap-3">
        <Steppers
          label={t('rooms.adults')}
          value={party.adults}
          min={1}
          max={canAdd ? party.adults + 1 : party.adults}
          onChange={(adults) => update({ adults })}
        />
        <Steppers
          label={t('rooms.children')}
          value={party.children}
          min={0}
          max={canAdd ? party.children + 1 : party.children}
          onChange={(children) => update({ children })}
        />
        <Steppers
          label={t('rooms.infants')}
          value={party.infants}
          min={0}
          max={party.adults}
          onChange={(infants) => update({ infants })}
        />
      </div>
      {rooms.length > 0 && (
        <p className="mt-4 text-sm text-ink-muted">
          {t('rooms.fixedRooms', { rooms: describeRooms(tour, rooms) })}
        </p>
      )}
    </div>
  )
}

export function RoomsStep({ tour, rooms, onChange, searched }: Props) {
  const { t } = useTranslation(['booking', 'domain'])
  const errors = rooms.length > 0 ? validateAgainstAvailability(tour, tour.availability, rooms) : []
  const searchedText = (['adults', 'children', 'infants'] as const)
    .filter((key) => searched[key] > 0)
    .map((key) => t(`domain:guests.${key}`, { count: searched[key] }))
    .join(', ')
  const errorKey = (code: string) =>
    (['empty', 'noAdult', 'roomCapacity', 'infantWithoutAdult', 'unavailable'] as const).find(
      (known) => known === code,
    ) ?? 'other'

  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-2xl leading-relaxed text-ink-muted">
        {tour.roomMode === 'fixed' ? t('rooms.fixedIntro') : t('rooms.intro')}
      </p>
      <p className="text-sm">
        {searchedText && (
          <span className="text-ink-muted">{t('rooms.searched', { guests: searchedText })}. </span>
        )}
        <output aria-live="polite" className="font-medium">
          {rooms.length > 0
            ? t('rooms.selected', { guests: describeGuests(rooms) })
            : t('rooms.nothingSelected')}
        </output>
      </p>

      {tour.roomMode === 'fixed' ? (
        <FixedParty tour={tour} rooms={rooms} onChange={onChange} />
      ) : (
        <ul className="flex flex-col gap-4">
          {tour.rooms.map((room) => (
            <RoomOption key={room.id} tour={tour} room={room} rooms={rooms} onChange={onChange} />
          ))}
        </ul>
      )}

      {errors.length > 0 && (
        <ul
          role="alert"
          className="flex flex-col gap-1 rounded-sm bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          {[...new Set(errors.map((error) => errorKey(error.code)))].map((key) => (
            <li key={key}>{t(`rooms.errors.${key}`)}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
