import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams, useSearchParams } from 'react-router'
import { ApiError, useSessionQuery, useTourQuery, type TourWithAvailability } from '@/entities/api'
import {
  allocateFixed,
  priceBooking,
  seatedGuests,
  validateAgainstAvailability,
} from '@/entities/booking'
import { isBookable } from '@/entities/tour'
import { parseSearch } from '@/features/tours'
import { formatDateRange, todayISO } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { formatTrMobile } from '@/shared/lib/phone'
import { LocalizedLink } from '@/shared/routing'
import { PageMeta } from '@/shared/seo'
import { Button, Container, NotFound, Sheet, Stepper } from '@/shared/ui'
import type { ContactInput, ContactValues } from '../model/contact'
import { parseStep, STEPS, useSelection, type Step } from '../model/draft'
import { clampExtras } from '../model/extras'
import { guestSlots, reconcileGuests, type GuestDraft } from '../model/guests'
import { PriceSummary } from '../ui/PriceSummary'
import { ContactStep } from '../ui/steps/ContactStep'
import { ExtrasStep } from '../ui/steps/ExtrasStep'
import { GuestsStep } from '../ui/steps/GuestsStep'
import { ReviewStep } from '../ui/steps/ReviewStep'
import { RoomsStep } from '../ui/steps/RoomsStep'

const FORM_ID: Partial<Record<Step, string>> = {
  guests: 'booking-guests-form',
  contact: 'booking-contact-form',
}

export function BookingPage() {
  const { t } = useTranslation(['booking', 'common'])
  const { tourSlug = '' } = useParams()
  const { data: tour, error, isPending } = useTourQuery(tourSlug)

  if (error instanceof ApiError && error.code === 'not_found') return <NotFound />
  if (isPending || !tour) {
    return (
      <Container className="py-16">
        <div aria-busy="true" className="h-96 animate-pulse rounded-xl bg-surface" />
      </Container>
    )
  }
  if (!isBookable(tour, todayISO())) {
    return (
      <Container className="py-16">
        <h1 className="text-display-sm">{tour.title}</h1>
        <p className="mt-4">{t('closed')}</p>
        <LocalizedLink
          to="tourDetail"
          params={{ slug: tour.slug }}
          className="mt-6 inline-block underline"
        >
          {t('nav.toTour')}
        </LocalizedLink>
      </Container>
    )
  }
  return (
    <>
      <PageMeta
        title={`${t('common:pages.booking')}: ${tour.title}`}
        description={tour.summary}
        noindex
      />
      <BookingFlow tour={tour} />
    </>
  )
}

function BookingFlow({ tour }: { tour: TourWithAvailability }) {
  const { t } = useTranslation(['booking', 'common'])
  const [params, setParams] = useSearchParams()
  const step = parseStep(params.get('step'))
  const party = parseSearch(params)
  const { data: user = null } = useSessionQuery()
  const [summaryOpen, setSummaryOpen] = useState(false)

  // Rooms and extras persist per tour; guest identity and contact live in memory only.
  const { selection, setSelection, clear } = useSelection(tour.slug, () => ({
    rooms: tour.roomMode === 'fixed' ? allocateFixed(tour, party) : [],
    extras: [],
  }))
  const [guests, setGuests] = useState<{ drafts: GuestDraft[]; savedFor: string | null }>({
    drafts: [],
    savedFor: null,
  })
  const [contact, setContact] = useState<ContactValues | null>(null)

  const seated = seatedGuests(selection.rooms)
  const extras = useMemo(
    () => clampExtras(tour, selection.extras, seated),
    [tour, selection.extras, seated],
  )
  const price = useMemo(
    () => priceBooking(tour, selection.rooms, extras),
    [tour, selection.rooms, extras],
  )
  const slots = useMemo(() => guestSlots(selection.rooms), [selection.rooms])
  const slotsKey = JSON.stringify(slots)
  const guestDrafts = reconcileGuests(guests.drafts, slots)

  const done: Record<Step, boolean> = {
    rooms:
      selection.rooms.length > 0 &&
      validateAgainstAvailability(tour, tour.availability, selection.rooms).length === 0,
    extras: true,
    // Guest details count only for the room selection they were entered for.
    guests: guests.savedFor === slotsKey,
    contact: contact !== null,
    review: false,
  }
  // Later steps open only after the earlier ones are complete.
  const firstOpen = STEPS.find((candidate) => !done[candidate]) ?? 'review'
  const reachable = STEPS.indexOf(step) <= STEPS.indexOf(firstOpen)

  const goTo = (next: Step, replace = false) => {
    const nextParams = new URLSearchParams(params)
    nextParams.set('step', next)
    setParams(nextParams, { replace })
  }

  useEffect(() => {
    if (!reachable) goTo(firstOpen, true)
    // Redirect only when reachability changes.
  }, [reachable, firstOpen]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [step])

  const index = STEPS.indexOf(step)
  const next = STEPS[index + 1]
  const previous = STEPS[index - 1]
  const formId = FORM_ID[step]

  const firstAdult = guestDrafts.find((_, i) => slots[i]?.ageGroup === 'adult')
  const contactInitial: ContactInput = contact
    ? { ...contact, phone: formatTrMobile(contact.phone) }
    : {
        fullName:
          user?.fullName ??
          (firstAdult?.firstName ? `${firstAdult.firstName} ${firstAdult.lastName}`.trim() : ''),
        phone: user ? formatTrMobile(user.phone) : '',
        email: user?.email ?? '',
        createAccount: false,
        password: '',
        dataProtection: false,
        distanceSales: false,
      }

  return (
    <Container className="pt-8 pb-28 md:pt-12 lg:pb-16">
      <header className="flex flex-col gap-6">
        <div>
          <LocalizedLink
            to="tourDetail"
            params={{ slug: tour.slug }}
            className="text-sm text-ink-muted hover:text-ink"
          >
            {t('nav.toTour')}
          </LocalizedLink>
          <h1 className="mt-3 text-display-sm">{t('common:pages.booking')}</h1>
          <p className="mt-2 text-ink-muted tabular">
            {tour.title}, {formatDateRange(tour.startDate, tour.endDate)}
          </p>
        </div>
        <Stepper
          label={t('steps.label')}
          currentId={step}
          onSelect={(id) => goTo(id as Step)}
          steps={STEPS.map((id) => ({ id, label: t(`steps.${id}`) }))}
        />
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <section aria-labelledby="step-title">
          <h2 id="step-title" className="text-3xl">
            {t(`steps.${step}`)}
          </h2>
          <div className="mt-6">
            {step === 'rooms' && (
              <RoomsStep
                tour={tour}
                rooms={selection.rooms}
                searched={party}
                onChange={(rooms) => setSelection({ ...selection, rooms })}
              />
            )}
            {step === 'extras' && (
              <ExtrasStep
                tour={tour}
                extras={extras}
                seated={seated}
                onChange={(nextExtras) => setSelection({ ...selection, extras: nextExtras })}
              />
            )}
            {step === 'guests' && (
              <GuestsStep
                key={slotsKey}
                formId={FORM_ID.guests as string}
                tour={tour}
                rooms={selection.rooms}
                slots={slots}
                initial={guestDrafts}
                onDone={(drafts) => {
                  setGuests({ drafts, savedFor: slotsKey })
                  goTo('contact')
                }}
              />
            )}
            {step === 'contact' && (
              <ContactStep
                formId={FORM_ID.contact as string}
                user={user}
                initial={contactInitial}
                onDone={(values) => {
                  setContact(values)
                  goTo('review')
                }}
              />
            )}
            {step === 'review' && contact && (
              <ReviewStep
                tour={tour}
                rooms={selection.rooms}
                extras={extras}
                slots={slots}
                guests={guestDrafts}
                contact={contact}
                onEdit={(target) => goTo(target)}
                onCreated={clear}
              />
            )}
          </div>
          <div className="mt-10 flex justify-between gap-4 border-t border-border pt-6">
            {previous ? (
              <Button variant="ghost" onClick={() => goTo(previous)}>
                {t('nav.back')}
              </Button>
            ) : (
              <span />
            )}
            {next &&
              (formId ? (
                <Button type="submit" form={formId}>
                  {t('nav.continue')}
                </Button>
              ) : (
                <Button onClick={() => goTo(next)} disabled={!done[step]}>
                  {t('nav.continue')}
                </Button>
              ))}
          </div>
        </section>

        <aside aria-label={t('summary.title')} className="hidden lg:block">
          <div className="sticky top-24 rounded-xl border border-border bg-surface-raised p-6">
            <PriceSummary tour={tour} price={price} />
          </div>
        </aside>
      </div>

      <div
        data-bottom-bar
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-border bg-bg/95 px-4 py-3 backdrop-blur-sm lg:hidden"
      >
        <p className="leading-tight">
          <span className="text-xs text-ink-muted">{t('summary.total')}</span>
          <span className="block text-lg font-medium tabular">
            {formatMoney(price.total, price.currency)}
          </span>
        </p>
        <Button variant="outline" size="sm" onClick={() => setSummaryOpen(true)}>
          {t('summary.show')}
        </Button>
      </div>
      <Sheet
        open={summaryOpen}
        onClose={() => setSummaryOpen(false)}
        title={t('summary.title')}
        closeLabel={t('common:actions.close')}
      >
        <PriceSummary tour={tour} price={price} />
      </Sheet>
    </Container>
  )
}
