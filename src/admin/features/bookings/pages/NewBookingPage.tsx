import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useForm, useWatch, type Resolver } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import {
  ApiError,
  useAdminToursQuery,
  useCreateAdminBookingMutation,
  type TourWithAvailability,
} from '@/entities/api'
import {
  clampExtras,
  extraMax,
  fits,
  guestSlots,
  priceBooking,
  reconcileGuests,
  seatedGuests,
  toPassengers,
  usePriceLineLabel,
  type ExtraSelection,
  type RoomAllocation,
} from '@/entities/booking'
import { formatDateRange, todayISO } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { Button, NumberStepper } from '@/shared/ui'
import { formatShortDate, parseMoneyInput } from '@/admin/shared/lib'
import { adminHref } from '@/admin/shared/routing'
import {
  DenseField,
  DenseInput,
  DenseSelect,
  DenseTextarea,
  EmptyState,
  ErrorState,
  PageHeader,
  PageLoading,
  Panel,
} from '@/admin/shared/ui'
import { newBookingSchema, type NewBookingValues } from '../model/newBooking'
import { GuestFields } from '../ui/new/GuestFields'
import { RoomSelector } from '../ui/new/RoomSelector'

/** Tours staff can still sell: on sale or closed to the site, not yet departed. */
function sellable(tours: TourWithAvailability[], today: string) {
  return tours
    .filter(
      (tour) => (tour.status === 'published' || tour.status === 'closed') && tour.startDate > today,
    )
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
}

const EMPTY: NewBookingValues = {
  guests: [],
  contact: { fullName: '', phone: '', email: '' },
  discount: '',
  note: '',
}

export function NewBookingPage() {
  const { t } = useTranslation(['adminBookings', 'admin', 'booking'])
  const navigate = useNavigate()
  const tours = useAdminToursQuery()
  const mutation = useCreateAdminBookingMutation()
  const today = todayISO()

  const [tourId, setTourId] = useState('')
  const [rooms, setRooms] = useState<RoomAllocation[]>([])
  const [extras, setExtras] = useState<ExtraSelection[]>([])
  const [submitted, setSubmitted] = useState(false)

  const options = useMemo(() => sellable(tours.data ?? [], today), [tours.data, today])
  const tour = options.find((candidate) => candidate.id === tourId)
  const slots = useMemo(() => guestSlots(rooms), [rooms])
  const seated = seatedGuests(rooms)
  const gross = tour ? priceBooking(tour, rooms, extras).total : 0

  // The schema depends on the rooms and the price; the resolver reads the latest of both.
  const schemaInput = useRef({ slots, gross, tour })
  useEffect(() => {
    schemaInput.current = { slots, gross, tour }
  }, [slots, gross, tour])
  const resolver: Resolver<NewBookingValues> = (values, context, options_) => {
    const current = schemaInput.current
    const schema = newBookingSchema(
      current.slots,
      { startDate: current.tour?.startDate ?? today, today },
      current.gross,
    )
    // The schema's output narrows `gender`; the form holds drafts, so it is typed loosely here.
    return zodResolver(schema)(values as never, context, options_ as never) as ReturnType<
      Resolver<NewBookingValues>
    >
  }

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    control,
    formState: { errors },
  } = useForm<NewBookingValues>({ resolver, defaultValues: EMPTY })
  const discountText = useWatch({ control, name: 'discount' })
  const guestValues = useWatch({ control, name: 'guests' })

  // Keep typed guest details when the room selection changes; new beds start empty.
  useEffect(() => {
    setValue('guests', reconcileGuests(getValues('guests'), slots))
  }, [slots, setValue, getValues])

  const discount = parseMoneyInput(discountText ?? '') ?? 0
  const price = tour ? priceBooking(tour, rooms, extras, Math.min(discount, gross)) : null
  const label = usePriceLineLabel(tour ?? { rooms: [], extras: [] })
  const roomsFit = tour ? fits(tour, tour.availability, rooms) : false

  const chooseTour = (id: string) => {
    setTourId(id)
    setRooms([])
    setExtras([])
  }

  const changeRooms = (next: RoomAllocation[]) => {
    setRooms(next)
    if (tour) setExtras(clampExtras(tour, extras, seatedGuests(next)))
  }

  const setExtra = (extraId: string, quantity: number) =>
    setExtras((previous) => [
      ...previous.filter((item) => item.extraId !== extraId),
      ...(quantity > 0 ? [{ extraId, quantity }] : []),
    ])

  const submit = handleSubmit((values) => {
    setSubmitted(true)
    if (!tour || seated === 0 || !roomsFit) return
    mutation.mutate(
      {
        tourId: tour.id,
        rooms,
        extras,
        passengers: toPassengers(values.guests, slots),
        contact: {
          fullName: values.contact.fullName.trim(),
          phone: values.contact.phone,
          ...(values.contact.email ? { email: values.contact.email.trim() } : {}),
        },
        discount: parseMoneyInput(values.discount) ?? 0,
        note: values.note,
      },
      {
        onSuccess: (detail) =>
          navigate(adminHref('bookingDetail', { reference: detail.booking.reference })),
      },
    )
  })

  const header = (
    <PageHeader
      title={t('new.title')}
      description={t('new.description')}
      breadcrumbs={[{ label: t('title'), to: 'bookings' }]}
    />
  )
  if (tours.isError) {
    return (
      <>
        {header}
        <ErrorState onRetry={() => void tours.refetch()} />
      </>
    )
  }
  if (!tours.data) {
    return (
      <>
        {header}
        <PageLoading />
      </>
    )
  }
  if (options.length === 0) {
    return (
      <>
        {header}
        <EmptyState title={t('new.noTours')} />
      </>
    )
  }

  const money = (amount: number) => formatMoney(amount, tour?.currency ?? 'USD')
  const contactError = (key?: string) =>
    key ? t(`booking:${key as 'contact.errors.phone'}`) : undefined
  const roomsError =
    submitted &&
    tour &&
    (seated === 0 ? t('new.errors.noGuests') : !roomsFit ? t('new.errors.unavailable') : null)
  const apiError =
    mutation.error instanceof ApiError && mutation.error.code === 'unavailable'
      ? t('new.errors.unavailable')
      : mutation.isError
        ? t('admin:states.error')
        : null

  return (
    <>
      {header}
      <form
        noValidate
        onSubmit={(event) => {
          setSubmitted(true)
          void submit(event)
        }}
        className="grid grid-cols-1 gap-6 xl:grid-cols-3"
      >
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
          <Panel title={t('new.sections.tour')}>
            <DenseField label={t('new.tour')} required>
              {(field) => (
                <DenseSelect
                  {...field}
                  value={tourId}
                  onChange={(event) => chooseTour(event.target.value)}
                  className="w-full"
                >
                  <option value="">{t('new.chooseTour')}</option>
                  {options.map((option) => (
                    <option key={option.id} value={option.id}>
                      {t('new.tourOption', {
                        title: option.title,
                        date: formatShortDate(option.startDate),
                        count: option.availability.remaining,
                      })}
                    </option>
                  ))}
                </DenseSelect>
              )}
            </DenseField>
            {tour?.status === 'closed' && (
              <p className="mt-2 text-sm text-warning">{t('new.closedTour')}</p>
            )}
          </Panel>

          {tour && (
            <>
              <Panel title={t('new.sections.rooms')}>
                <RoomSelector tour={tour} rooms={rooms} onChange={changeRooms} />
                {roomsError && (
                  <p role="alert" className="mt-3 text-sm text-danger">
                    {roomsError}
                  </p>
                )}
              </Panel>

              {tour.extras.length > 0 && (
                <Panel title={t('new.sections.extras')}>
                  <ul className="flex flex-col gap-3">
                    {tour.extras.map((extra) => {
                      const quantity =
                        extras.find((item) => item.extraId === extra.id)?.quantity ?? 0
                      return (
                        <li key={extra.id} className="flex items-center justify-between gap-3">
                          <span className="text-sm">
                            {extra.name}
                            <span className="ml-2 text-ink-muted tabular">
                              {money(extra.price)}
                            </span>
                          </span>
                          <NumberStepper
                            value={quantity}
                            max={extraMax(extra, seated)}
                            onChange={(value) => setExtra(extra.id, value)}
                            label={extra.name}
                            decrementLabel={t('new.decrease', { item: extra.name })}
                            incrementLabel={t('new.increase', { item: extra.name })}
                          />
                        </li>
                      )
                    })}
                  </ul>
                </Panel>
              )}

              <Panel title={t('new.sections.guests')}>
                <GuestFields
                  // Rows appear once their defaults are in the form, so new inputs pick them up.
                  slots={slots.slice(0, guestValues?.length ?? 0)}
                  tour={tour}
                  register={register}
                  errors={errors}
                  values={guestValues ?? []}
                />
              </Panel>
            </>
          )}

          <Panel title={t('new.sections.contact')}>
            <div className="grid gap-3 sm:grid-cols-3">
              <DenseField
                label={t('booking:contact.fullName')}
                error={contactError(errors.contact?.fullName?.message)}
                required
              >
                {(field) => <DenseInput {...field} {...register('contact.fullName')} />}
              </DenseField>
              <DenseField
                label={t('booking:contact.phone')}
                error={contactError(errors.contact?.phone?.message)}
                required
              >
                {(field) => (
                  <DenseInput
                    {...field}
                    type="tel"
                    inputMode="tel"
                    {...register('contact.phone')}
                  />
                )}
              </DenseField>
              <DenseField
                label={t('booking:contact.email')}
                error={contactError(errors.contact?.email?.message)}
              >
                {(field) => <DenseInput {...field} type="email" {...register('contact.email')} />}
              </DenseField>
            </div>
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Panel title={t('new.sections.summary')} className="xl:sticky xl:top-20">
            {!tour || !price ? (
              <p className="text-sm text-ink-muted">{t('new.summaryEmpty')}</p>
            ) : (
              <div className="flex flex-col gap-4">
                <div>
                  <p className="font-medium">{tour.title}</p>
                  <p className="text-sm text-ink-muted tabular">
                    {formatDateRange(tour.startDate, tour.endDate)}
                  </p>
                </div>
                {price.lines.length > 0 && (
                  <ul className="flex flex-col gap-1.5 text-sm">
                    {price.lines.map((line) => (
                      <li key={`${line.kind}-${line.refId}`} className="flex justify-between gap-3">
                        <span>{label(line)}</span>
                        <span className="tabular">{money(line.total)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <DenseField
                  label={t('new.discount')}
                  hint={t('new.discountHint')}
                  error={
                    errors.discount?.message
                      ? t(errors.discount.message as 'new.errors.discount', { max: money(gross) })
                      : undefined
                  }
                >
                  {(field) => (
                    <DenseInput {...field} inputMode="decimal" {...register('discount')} />
                  )}
                </DenseField>
                <dl className="flex flex-col gap-1 border-t border-border pt-3 text-sm">
                  <div className="flex justify-between font-semibold">
                    <dt>{t('new.total')}</dt>
                    <dd className="tabular">{money(price.total)}</dd>
                  </div>
                  <div className="flex justify-between text-ink-muted">
                    <dt>{t('new.deposit', { rate: Math.round(tour.depositRate * 100) })}</dt>
                    <dd className="tabular">{money(price.deposit)}</dd>
                  </div>
                </dl>
              </div>
            )}
            <DenseField
              label={t('new.note')}
              hint={t('new.noteHint')}
              error={errors.note?.message ? t('new.errors.note') : undefined}
              className="mt-4"
            >
              {(field) => <DenseTextarea {...field} rows={3} {...register('note')} />}
            </DenseField>
            {apiError && (
              <p role="alert" className="mt-3 text-sm text-danger">
                {apiError}
              </p>
            )}
            <Button type="submit" className="mt-4 w-full" disabled={mutation.isPending}>
              {t('new.submit')}
            </Button>
          </Panel>
        </div>
      </form>
    </>
  )
}
