import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch, type Resolver } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { RoomAllocation } from '@/entities/booking'
import { findRoom, type Tour } from '@/entities/tour'
import { addMonths, formatDate, todayISO } from '@/shared/lib/date'
import { Field, Input, Select } from '@/shared/ui'
import {
  guestsSchema,
  passportNeedsRenewal,
  type GuestDraft,
  type GuestSlot,
} from '../../model/guests'

const NATIONALITIES = ['TR', 'DE', 'NL', 'BE', 'AT', 'FR', 'GB', 'AZ', 'BA', 'MK', 'XK', 'US']
const regionNames = new Intl.DisplayNames('tr', { type: 'region' })

export function GuestsStep({
  formId,
  tour,
  rooms,
  slots,
  initial,
  onDone,
}: {
  formId: string
  tour: Pick<Tour, 'startDate' | 'endDate' | 'rooms'>
  rooms: RoomAllocation[]
  slots: GuestSlot[]
  initial: GuestDraft[]
  onDone: (guests: GuestDraft[]) => void
}) {
  const { t } = useTranslation(['booking', 'domain'])
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<{ guests: GuestDraft[] }>({
    // Drafts allow an empty gender while typing; the schema rejects it on submit.
    resolver: zodResolver(
      guestsSchema(slots, { startDate: tour.startDate, today: todayISO() }),
    ) as unknown as Resolver<{ guests: GuestDraft[] }>,
    defaultValues: { guests: initial },
  })
  const watched = useWatch({ control, name: 'guests' })

  const roomLabel = (allocationIndex: number) => {
    const allocation = rooms[allocationIndex]
    const room = allocation && findRoom(tour, allocation.roomId)
    if (!allocation || !room) return ''
    const name = t(`domain:roomType.${room.roomType}`)
    return allocation.kind === 'shared'
      ? `${name}, ${t('rooms.shared').toLowerCase()} (${t(`domain:gender.${allocation.gender}`)})`
      : `${name}, ${t('rooms.private').toLowerCase()}`
  }

  const error = (index: number, field: keyof GuestDraft) => {
    const key = errors.guests?.[index]?.[field]?.message
    if (!key) return undefined
    return translate(key, { group: translate(`guests.group.${slots[index]?.ageGroup}`) })
  }

  return (
    <form
      id={formId}
      noValidate
      onSubmit={handleSubmit(({ guests }) => onDone(guests))}
      className="flex flex-col gap-8"
    >
      <p className="max-w-2xl text-ink-muted">{t('guests.intro')}</p>
      {slots.map((slot, index) => {
        const name = (field: keyof GuestDraft) => `guests.${index}.${field}` as const
        const expiry = watched?.[index]?.passportExpiry ?? ''
        return (
          <fieldset
            key={index}
            className="m-0 grid min-w-0 gap-5 rounded-card border border-border bg-surface-raised p-6 md:grid-cols-2"
          >
            <legend className="sr-only">{`${t('guests.guestN', { n: index + 1 })}, ${t(`guests.group.${slot.ageGroup}`)}`}</legend>
            <div aria-hidden className="md:col-span-2">
              <p className="font-medium">
                {t('guests.guestN', { n: index + 1 })}{' '}
                <span className="font-normal text-ink-muted">
                  {t(`guests.group.${slot.ageGroup}`)}
                </span>
              </p>
              <p className="text-sm text-ink-muted">{roomLabel(slot.allocationIndex)}</p>
            </div>
            <Field label={t('guests.firstName')} required error={error(index, 'firstName')}>
              {(props) => (
                <Input {...props} autoComplete="given-name" {...register(name('firstName'))} />
              )}
            </Field>
            <Field label={t('guests.lastName')} required error={error(index, 'lastName')}>
              {(props) => (
                <Input {...props} autoComplete="family-name" {...register(name('lastName'))} />
              )}
            </Field>
            <Field label={t('guests.birthDate')} required error={error(index, 'birthDate')}>
              {(props) => (
                <Input {...props} type="date" max={todayISO()} {...register(name('birthDate'))} />
              )}
            </Field>
            <Field
              label={t('guests.gender')}
              required
              hint={slot.gender ? t('guests.genderFixed') : undefined}
              error={error(index, 'gender')}
            >
              {(props) => (
                // Not `disabled`: react-hook-form drops disabled values; a fixed gender is the only option.
                <Select {...props} {...register(name('gender'))}>
                  {!slot.gender && <option value="">{t('guests.choose')}</option>}
                  {(slot.gender ? [slot.gender] : (['female', 'male'] as const)).map((gender) => (
                    <option key={gender} value={gender}>
                      {t(`domain:gender.${gender}`)}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label={t('guests.nationality')} required error={error(index, 'nationality')}>
              {(props) => (
                <Select {...props} {...register(name('nationality'))}>
                  {NATIONALITIES.map((code) => (
                    <option key={code} value={code}>
                      {regionNames.of(code) ?? code}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field
              label={t('guests.passportNumber')}
              required
              error={error(index, 'passportNumber')}
            >
              {(props) => (
                <Input
                  {...props}
                  autoCapitalize="characters"
                  {...register(name('passportNumber'))}
                />
              )}
            </Field>
            <Field
              label={t('guests.passportExpiry')}
              required
              error={error(index, 'passportExpiry')}
              className="md:col-span-2 md:max-w-[calc(50%-0.625rem)]"
            >
              {(props) => <Input {...props} type="date" {...register(name('passportExpiry'))} />}
            </Field>
            {!error(index, 'passportExpiry') && passportNeedsRenewal(expiry, tour.endDate) && (
              <p className="rounded-sm bg-warning/10 px-4 py-3 text-sm text-warning md:col-span-2">
                {t('guests.passportWarning', { date: formatDate(addMonths(tour.endDate, 6)) })}
              </p>
            )}
          </fieldset>
        )
      })}
    </form>
  )
}
