import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { useConfirmationQuery, useSessionQuery } from '@/entities/api'
import { describeGuests, describeRooms } from '@/entities/booking'
import { LocalizedLink } from '@/shared/routing'
import { Badge, buttonClasses, Container, NotFound } from '@/shared/ui'
import { PageMeta } from '@/shared/seo'
import { CopyButton } from '../ui/CopyButton'
import { PaymentInstructionView } from '../ui/instructions/registry'
import { PriceSummary } from '../ui/PriceSummary'

const holdFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Istanbul',
})

export function BookingConfirmationPage() {
  const { t } = useTranslation(['booking', 'domain', 'common'])
  const { reference = '' } = useParams()
  const { data: view, isPending, isError } = useConfirmationQuery(reference)
  const { data: user } = useSessionQuery()

  if (isError) return <NotFound />
  if (isPending || !view) {
    return (
      <Container className="py-16">
        <div aria-busy="true" className="h-96 animate-pulse rounded-xl bg-surface" />
      </Container>
    )
  }

  const { booking, tour, price, instruction } = view
  const steps = t('confirmation.steps', { returnObjects: true }) as string[]

  return (
    <Container className="py-12 md:py-16">
      <PageMeta
        title={t('common:pages.bookingConfirmation')}
        description={t('confirmation.lead')}
        noindex
      />
      <h1 className="text-display-sm md:text-display-md">
        {t('common:pages.bookingConfirmation')}
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">
        {t('confirmation.lead')}
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-10">
          <section
            aria-label={t('confirmation.reference')}
            className="flex flex-col gap-4 rounded-xl bg-primary p-6 text-on-primary md:p-8"
          >
            <p className="text-sm text-on-primary-muted">{t('confirmation.reference')}</p>
            <p className="font-display text-5xl tracking-wide tabular md:text-6xl">
              {booking.reference}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-on-primary text-primary">
                <CopyButton
                  text={booking.reference}
                  label={t('confirmation.copy')}
                  copiedLabel={t('confirmation.copied')}
                />
              </span>
              <Badge tone="inverse">{t(`domain:bookingStatus.${booking.status}`)}</Badge>
            </div>
            {booking.holdExpiresAt && (
              <p className="text-sm text-on-primary-muted">
                {t('confirmation.holdUntil', {
                  date: holdFormatter.format(new Date(booking.holdExpiresAt)),
                })}
              </p>
            )}
          </section>

          <section aria-label={t(`instruction.${instruction.type}.title`)}>
            <PaymentInstructionView instruction={instruction} />
          </section>

          <section aria-labelledby="next-steps">
            <h2 id="next-steps" className="text-2xl">
              {t('confirmation.nextSteps')}
            </h2>
            <ol className="mt-4 flex flex-col gap-3">
              {steps.map((step, index) => (
                <li key={step} className="flex gap-4">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full border border-accent text-sm text-accent-ink tabular">
                    {index + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className="flex flex-wrap gap-3 border-t border-border pt-6">
            <p className="w-full text-sm text-ink-muted">{t('confirmation.lookup')}</p>
            <LocalizedLink to="bookingLookup" className={buttonClasses('outline', 'md')}>
              {t('confirmation.toLookup')}
            </LocalizedLink>
            {user && booking.userId === user.id && (
              <LocalizedLink
                to="accountBooking"
                params={{ reference: booking.reference }}
                className={buttonClasses('ghost', 'md')}
              >
                {t('confirmation.toAccount')}
              </LocalizedLink>
            )}
          </div>
        </div>

        <aside aria-label={t('confirmation.summary')}>
          <div className="rounded-xl border border-border bg-surface-raised p-6 lg:sticky lg:top-24">
            <p className="mb-4 text-sm">
              {describeRooms(tour, booking.rooms)}
              <span className="block text-ink-muted">{describeGuests(booking.rooms)}</span>
            </p>
            <PriceSummary tour={tour} price={price} />
          </div>
        </aside>
      </div>
    </Container>
  )
}
