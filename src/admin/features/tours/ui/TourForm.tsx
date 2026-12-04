import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, type ReactNode } from 'react'
import { useForm, useWatch, type Resolver } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Lock } from 'lucide-react'
import type { SoldInventory } from '@/entities/booking'
import type { Hotel } from '@/entities/tour'
import { href } from '@/shared/routing'
import { Button } from '@/shared/ui'
import { DenseField, DenseInput, DenseSelect, DenseTextarea, Panel } from '@/admin/shared/ui'
import { slugify } from '@/shared/lib/slug'
import { nightsBetween, tourFormSchema, type TourFormValues } from '../model/tourForm'
import { ExtraFields } from './form/ExtraFields'
import { ProgramFields } from './form/ProgramFields'
import { RoomFields } from './form/RoomFields'
import { useErrorText } from './form/useErrorText'

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * Create and edit form of a tour. `sold` is null for a new tour; otherwise it sets the floor of
 * seats and rooms (the API refuses the same edits). `aside` renders next to the form on wide
 * screens (sales summary); the submit button sits at the end of it.
 */
export function TourForm({
  initialValues,
  sold,
  hotels,
  isNew,
  readOnly,
  pending,
  message,
  aside,
  onSubmit,
}: {
  initialValues: TourFormValues
  sold: SoldInventory | null
  hotels: Hotel[]
  isNew: boolean
  readOnly: boolean
  pending: boolean
  /** Saved / API error line under the submit button. */
  message?: ReactNode
  aside?: ReactNode
  onSubmit: (values: TourFormValues) => void
}) {
  const { t } = useTranslation(['adminTours', 'domain', 'admin'])

  // The sold floor can move while the form is open; the resolver always reads the latest.
  const soldRef = useRef(sold)
  useEffect(() => {
    soldRef.current = sold
  }, [sold])
  const resolver: Resolver<TourFormValues> = (values, context, options) =>
    zodResolver(tourFormSchema(soldRef.current))(values, context, options as never) as ReturnType<
      Resolver<TourFormValues>
    >

  const form = useForm<TourFormValues>({ resolver, defaultValues: initialValues })
  const { register, handleSubmit, getValues, setValue, control, formState } = form
  const error = useErrorText(formState.errors)
  const [roomMode, startDate, endDate, slug] = useWatch({
    control,
    name: ['roomMode', 'startDate', 'endDate', 'slug'],
  })
  const nights = nightsBetween(startDate, endDate)
  const modeLocked = (sold?.seats ?? 0) > 0
  const invalid = formState.submitCount > 0 && Object.keys(formState.errors).length > 0

  const hotelSelect = (city: Hotel['city']) => {
    const name = city === 'makkah' ? 'makkahHotelId' : 'madinahHotelId'
    return (
      <DenseField label={t(`form.hotels.${city}`)} error={error(name)} required>
        {(props) => (
          <DenseSelect {...props} {...register(name)}>
            <option value="">{t('form.hotels.choose')}</option>
            {hotels
              .filter((hotel) => hotel.city === city)
              .map((hotel) => (
                <option key={hotel.id} value={hotel.id}>
                  {t('form.hotels.option', {
                    name: hotel.name,
                    stars: hotel.stars,
                    distance: hotel.distanceToHaramM,
                  })}
                </option>
              ))}
          </DenseSelect>
        )}
      </DenseField>
    )
  }

  const listField = (name: 'includes' | 'excludes' | 'highlights' | 'visits') => (
    <DenseField label={t(`form.content.${name}`)} hint={t('form.linesHint')}>
      {(props) => <DenseTextarea {...props} rows={5} {...register(name)} />}
    </DenseField>
  )

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="grid grid-cols-1 gap-6 xl:grid-cols-3"
    >
      <fieldset disabled={readOnly} className="flex min-w-0 flex-col gap-6 xl:col-span-2">
        <Panel title={t('form.sections.general')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <DenseField
              label={t('form.title')}
              error={error('title')}
              required
              className="sm:col-span-2"
            >
              {(props) => (
                <DenseInput
                  {...props}
                  {...register('title', {
                    onBlur: () => {
                      if (isNew && !getValues('slug')) {
                        setValue('slug', slugify(getValues('title')))
                      }
                    },
                  })}
                />
              )}
            </DenseField>
            <DenseField
              label={t('form.slug')}
              error={error('slug')}
              hint={
                SLUG.test(slug)
                  ? t('form.slugHint', { path: href('tourDetail', { slug }) })
                  : undefined
              }
              required
              className="sm:col-span-2"
            >
              {(props) => <DenseInput {...props} spellCheck={false} {...register('slug')} />}
            </DenseField>
            <DenseField
              label={t('form.summary')}
              error={error('summary')}
              required
              className="sm:col-span-2"
            >
              {(props) => <DenseTextarea {...props} rows={3} {...register('summary')} />}
            </DenseField>
            <DenseField label={t('form.packageTier')} required>
              {(props) => (
                <DenseSelect {...props} {...register('packageTier')}>
                  {(['economy', 'comfort', 'premium'] as const).map((tier) => (
                    <option key={tier} value={tier}>
                      {t(`domain:packageTier.${tier}`)}
                    </option>
                  ))}
                </DenseSelect>
              )}
            </DenseField>
            <DenseField label={t('form.currency')} required>
              {(props) => (
                <DenseSelect {...props} {...register('currency')}>
                  {(['USD', 'EUR', 'TRY'] as const).map((currency) => (
                    <option key={currency} value={currency}>
                      {currency}
                    </option>
                  ))}
                </DenseSelect>
              )}
            </DenseField>
            <DenseField label={t('form.departureCity')} error={error('departureCity')} required>
              {(props) => <DenseInput {...props} {...register('departureCity')} />}
            </DenseField>
            <DenseField label={t('form.airline')} error={error('airline')} required>
              {(props) => <DenseInput {...props} {...register('airline')} />}
            </DenseField>
          </div>
        </Panel>

        <Panel title={t('form.sections.dates')}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <DenseField label={t('form.startDate')} error={error('startDate')} required>
              {(props) => <DenseInput {...props} type="date" {...register('startDate')} />}
            </DenseField>
            <DenseField label={t('form.endDate')} error={error('endDate')} required>
              {(props) => <DenseInput {...props} type="date" {...register('endDate')} />}
            </DenseField>
            <DenseField
              label={t('form.madinahNights')}
              error={error('madinahNights', { count: nights ?? 0 })}
              required
            >
              {(props) => (
                <DenseInput
                  {...props}
                  inputMode="numeric"
                  className="tabular"
                  {...register('madinahNights')}
                />
              )}
            </DenseField>
            <DenseField
              label={t('form.makkahNights')}
              error={error('makkahNights')}
              hint={nights === null ? undefined : t('form.nightsHint', { count: nights })}
              required
            >
              {(props) => (
                <DenseInput
                  {...props}
                  inputMode="numeric"
                  className="tabular"
                  {...register('makkahNights')}
                />
              )}
            </DenseField>
            <DenseField
              label={t('form.seatCapacity')}
              error={error('seatCapacity', { min: sold?.seats ?? 0 })}
              hint={sold ? t('form.soldSeats', { count: sold.seats }) : undefined}
              required
            >
              {(props) => (
                <DenseInput
                  {...props}
                  inputMode="numeric"
                  className="tabular"
                  {...register('seatCapacity')}
                />
              )}
            </DenseField>
            <DenseField label={t('form.depositPercent')} error={error('depositPercent')} required>
              {(props) => (
                <DenseInput
                  {...props}
                  inputMode="numeric"
                  className="tabular"
                  {...register('depositPercent')}
                />
              )}
            </DenseField>
            <DenseField
              label={t('form.installmentCount')}
              error={error('installmentCount')}
              required
            >
              {(props) => (
                <DenseInput
                  {...props}
                  inputMode="numeric"
                  className="tabular"
                  {...register('installmentCount')}
                />
              )}
            </DenseField>
          </div>
        </Panel>

        <Panel title={t('form.sections.rooms')}>
          <fieldset className="mb-5">
            <legend className="mb-2 text-xs font-medium text-ink-muted">
              {t('form.roomMode')}
            </legend>
            {modeLocked ? (
              <>
                <input type="hidden" {...register('roomMode')} />
                <p className="flex items-center gap-1.5 text-sm">
                  <Lock aria-hidden className="size-3.5 text-ink-muted" />
                  <span className="font-medium">{t(`roomMode.${roomMode}`)}</span>
                  <span className="text-ink-muted">· {t('form.roomModeLocked')}</span>
                </p>
              </>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {(['selectable', 'fixed'] as const).map((mode) => (
                  <label
                    key={mode}
                    className="flex cursor-pointer gap-3 rounded-sm border border-border p-3 has-checked:border-primary has-checked:bg-primary/5"
                  >
                    <input
                      type="radio"
                      value={mode}
                      className="mt-1 accent-primary"
                      {...register('roomMode')}
                    />
                    <span>
                      <span className="block text-sm font-medium">{t(`roomMode.${mode}`)}</span>
                      <span className="block text-xs text-ink-muted">
                        {t(`form.roomModeHelp.${mode}`)}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </fieldset>
          <RoomFields form={form} sold={sold} roomMode={roomMode} />
        </Panel>

        <Panel title={t('form.sections.hotels')}>
          <div className="grid gap-4 sm:grid-cols-2">
            {hotelSelect('madinah')}
            {hotelSelect('makkah')}
          </div>
        </Panel>

        <Panel title={t('form.sections.extras')}>
          <ExtraFields form={form} />
        </Panel>

        <Panel title={t('form.sections.content')}>
          <div className="grid gap-4 sm:grid-cols-2">
            {listField('includes')}
            {listField('excludes')}
            {listField('highlights')}
            {listField('visits')}
          </div>
        </Panel>

        <Panel title={t('form.sections.program')}>
          <ProgramFields form={form} />
        </Panel>
      </fieldset>

      {/* Below xl the wrapper dissolves: the sales summary leads the form and the save bar
          stays at the bottom of the screen while the long form scrolls. */}
      <div className="contents xl:sticky xl:top-20 xl:flex xl:flex-col xl:gap-4 xl:self-start">
        {aside && <div className="order-first xl:order-none">{aside}</div>}
        {!readOnly && (
          <div className="sticky bottom-0 z-10 flex flex-col gap-2 rounded-card border border-border bg-surface-raised p-3 xl:static xl:border-0 xl:bg-transparent xl:p-0">
            <Button type="submit" disabled={pending} className="w-full">
              {pending ? t('form.saving') : isNew ? t('form.create') : t('form.save')}
            </Button>
            {invalid && (
              <p role="alert" className="text-sm text-danger">
                {t('form.invalid')}
              </p>
            )}
            {message}
          </div>
        )}
      </div>
    </form>
  )
}
