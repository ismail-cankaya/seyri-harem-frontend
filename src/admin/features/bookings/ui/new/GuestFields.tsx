import { useTranslation } from 'react-i18next'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { TriangleAlert } from 'lucide-react'
import { passportNeedsRenewal, type GuestDraft, type GuestSlot } from '@/entities/booking'
import type { Tour } from '@/entities/tour'
import { addMonths, formatDate } from '@/shared/lib/date'
import { DenseField, DenseInput, DenseSelect } from '@/admin/shared/ui'
import type { NewBookingValues } from '../../model/newBooking'

/** One compact row of passport details per guest slot; genders of shared beds are fixed. */
export function GuestFields({
  slots,
  tour,
  register,
  errors,
  values,
}: {
  slots: GuestSlot[]
  tour: Pick<Tour, 'startDate' | 'endDate'>
  register: UseFormRegister<NewBookingValues>
  errors: FieldErrors<NewBookingValues>
  values: GuestDraft[]
}) {
  const { t } = useTranslation(['booking', 'adminBookings', 'domain'])

  const error = (index: number, field: keyof GuestDraft) => {
    const key = errors.guests?.[index]?.[field]?.message
    if (!key) return undefined
    return t(key as 'guests.errors.required', {
      group: t(`guests.group.${slots[index]?.ageGroup ?? 'adult'}`),
    })
  }

  if (slots.length === 0) {
    return <p className="text-sm text-ink-muted">{t('adminBookings:new.guestsEmpty')}</p>
  }

  return (
    <ol className="flex flex-col gap-4">
      {slots.map((slot, index) => {
        const name = <F extends keyof GuestDraft>(field: F) => `guests.${index}.${field}` as const
        const expiry = values[index]?.passportExpiry ?? ''
        return (
          <li key={index} className="rounded-sm border border-border p-4">
            <fieldset>
              <legend className="mb-3 text-sm font-semibold">
                {t('guests.guestN', { n: index + 1 })}
                <span className="ml-2 font-normal text-ink-muted">
                  {t(`guests.group.${slot.ageGroup}`)}
                  {slot.gender && ` · ${t(`domain:gender.${slot.gender}`)}`}
                </span>
              </legend>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <DenseField
                  label={t('guests.firstName')}
                  error={error(index, 'firstName')}
                  required
                >
                  {(field) => <DenseInput {...field} {...register(name('firstName'))} />}
                </DenseField>
                <DenseField label={t('guests.lastName')} error={error(index, 'lastName')} required>
                  {(field) => <DenseInput {...field} {...register(name('lastName'))} />}
                </DenseField>
                <DenseField
                  label={t('guests.birthDate')}
                  error={error(index, 'birthDate')}
                  required
                >
                  {(field) => (
                    <DenseInput {...field} type="date" {...register(name('birthDate'))} />
                  )}
                </DenseField>
                <DenseField label={t('guests.gender')} error={error(index, 'gender')} required>
                  {(field) =>
                    slot.gender ? (
                      <>
                        {/* Shared beds fix the gender; the value still travels with the form. */}
                        <input type="hidden" {...register(name('gender'))} />
                        <DenseInput {...field} readOnly value={t(`domain:gender.${slot.gender}`)} />
                      </>
                    ) : (
                      <DenseSelect {...field} {...register(name('gender'))}>
                        <option value="">{t('guests.choose')}</option>
                        {(['female', 'male'] as const).map((gender) => (
                          <option key={gender} value={gender}>
                            {t(`domain:gender.${gender}`)}
                          </option>
                        ))}
                      </DenseSelect>
                    )
                  }
                </DenseField>
                <DenseField
                  label={t('guests.nationality')}
                  error={error(index, 'nationality')}
                  required
                >
                  {(field) => (
                    <DenseInput {...field} maxLength={2} {...register(name('nationality'))} />
                  )}
                </DenseField>
                <DenseField
                  label={t('guests.passportNumber')}
                  error={error(index, 'passportNumber')}
                  required
                >
                  {(field) => (
                    <DenseInput
                      {...field}
                      autoCapitalize="characters"
                      {...register(name('passportNumber'))}
                    />
                  )}
                </DenseField>
                <DenseField
                  label={t('guests.passportExpiry')}
                  error={error(index, 'passportExpiry')}
                  hint={
                    passportNeedsRenewal(expiry, tour.endDate) ? (
                      <span className="inline-flex items-center gap-1 text-warning">
                        <TriangleAlert aria-hidden className="size-3.5" />
                        {t('adminBookings:new.passportWarning', {
                          date: formatDate(addMonths(tour.endDate, 6)),
                        })}
                      </span>
                    ) : undefined
                  }
                  required
                  className="sm:col-span-2"
                >
                  {(field) => (
                    <DenseInput {...field} type="date" {...register(name('passportExpiry'))} />
                  )}
                </DenseField>
              </div>
            </fieldset>
          </li>
        )
      })}
    </ol>
  )
}
