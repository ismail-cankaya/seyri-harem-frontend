import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { ApiError, useCreateBookingMutation, type TourWithAvailability } from '@/entities/api'
import {
  describeGuests,
  describeRooms,
  type ExtraSelection,
  type RoomAllocation,
} from '@/entities/booking'
import { formatDate, formatDateRange } from '@/shared/lib/date'
import { formatTrMobile } from '@/shared/lib/phone'
import { LocalizedLink, useLocalizedHref } from '@/shared/routing'
import { Button } from '@/shared/ui'
import type { ContactValues } from '../../model/contact'
import type { Step } from '../../model/draft'
import { toPassengers, type GuestDraft, type GuestSlot } from '../../model/guests'

function Row({
  title,
  onEdit,
  children,
}: {
  title: string
  onEdit?: () => void
  children: ReactNode
}) {
  const { t } = useTranslation('booking')
  return (
    <div className="grid gap-2 border-b border-border py-5 md:grid-cols-[10rem_1fr_auto] md:gap-6">
      <dt className="text-sm text-ink-muted">{title}</dt>
      <dd className="m-0">{children}</dd>
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={`${title}: ${t('review.edit')}`}
          className="justify-self-start text-sm underline underline-offset-4 md:justify-self-end"
        >
          {t('review.edit')}
        </button>
      )}
    </div>
  )
}

export function ReviewStep({
  tour,
  rooms,
  extras,
  slots,
  guests,
  contact,
  onEdit,
  onCreated,
}: {
  tour: TourWithAvailability
  rooms: RoomAllocation[]
  extras: ExtraSelection[]
  slots: GuestSlot[]
  guests: GuestDraft[]
  contact: ContactValues
  onEdit: (step: Step) => void
  onCreated: () => void
}) {
  const { t } = useTranslation(['booking', 'domain'])
  const navigate = useNavigate()
  const localizedHref = useLocalizedHref()
  const create = useCreateBookingMutation()

  const submit = () =>
    create.mutate(
      {
        tourId: tour.id,
        rooms,
        extras,
        passengers: toPassengers(guests, slots),
        contact: {
          fullName: contact.fullName,
          phone: contact.phone,
          email: contact.email || undefined,
        },
        createAccount: contact.createAccount ? { password: contact.password } : undefined,
      },
      {
        onSuccess: (view) => {
          onCreated()
          void navigate(localizedHref('bookingConfirmation', { reference: view.booking.reference }))
        },
      },
    )

  const code = create.error instanceof ApiError ? create.error.code : null

  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-2xl text-ink-muted">
        {t('review.intro')}{' '}
        <LocalizedLink
          to="assurance"
          hash={t('review.cancellationAnchor')}
          target="_blank"
          className="underline underline-offset-4"
        >
          {t('review.cancellation')}
        </LocalizedLink>
      </p>
      <dl className="m-0 border-t border-border">
        <Row title={t('review.tour')}>
          <p>{tour.title}</p>
          <p className="text-sm text-ink-muted tabular">
            {formatDateRange(tour.startDate, tour.endDate)}
          </p>
        </Row>
        <Row title={t('review.stay')} onEdit={() => onEdit('rooms')}>
          <p>{describeRooms(tour, rooms)}</p>
          <p className="text-sm text-ink-muted">{describeGuests(rooms)}</p>
        </Row>
        <Row title={t('review.extras')} onEdit={() => onEdit('extras')}>
          {extras.length === 0 ? (
            <p className="text-ink-muted">{t('review.noExtras')}</p>
          ) : (
            <ul>
              {extras.map((selection) => (
                <li key={selection.extraId}>
                  {tour.extras.find((extra) => extra.id === selection.extraId)?.name} ×{' '}
                  {selection.quantity}
                </li>
              ))}
            </ul>
          )}
        </Row>
        <Row title={t('review.guests')} onEdit={() => onEdit('guests')}>
          <ol className="flex flex-col gap-1">
            {guests.map((guest, index) => (
              <li key={index}>
                {guest.firstName} {guest.lastName}{' '}
                <span className="text-sm text-ink-muted">
                  {t(`guests.group.${slots[index]?.ageGroup ?? 'adult'}`)},{' '}
                  {formatDate(guest.birthDate)}
                </span>
              </li>
            ))}
          </ol>
        </Row>
        <Row title={t('review.contact')} onEdit={() => onEdit('contact')}>
          <p>{contact.fullName}</p>
          <p className="text-sm text-ink-muted tabular">
            {formatTrMobile(contact.phone)}
            {contact.email ? `, ${contact.email}` : ''}
          </p>
          {contact.createAccount && <p className="mt-1 text-sm">{t('review.account')}</p>}
        </Row>
      </dl>

      {code === 'unavailable' && (
        <div role="alert" className="rounded-sm bg-danger/10 px-4 py-3 text-sm text-danger">
          <p>{t('review.errors.unavailable')}</p>
          <button type="button" className="mt-2 underline" onClick={() => onEdit('rooms')}>
            {t('review.errors.toRooms')}
          </button>
        </div>
      )}
      {code === 'email_taken' && (
        <p role="alert" className="rounded-sm bg-danger/10 px-4 py-3 text-sm text-danger">
          {t('review.errors.emailTaken')}
        </p>
      )}
      {create.error && code !== 'unavailable' && code !== 'email_taken' && (
        <p role="alert" className="rounded-sm bg-danger/10 px-4 py-3 text-sm text-danger">
          {t('review.errors.generic')}
        </p>
      )}

      <Button
        size="lg"
        variant="accent"
        className="self-start"
        onClick={submit}
        disabled={create.isPending}
      >
        {create.isPending ? t('review.submitting') : t('review.submit')}
      </Button>
    </div>
  )
}
