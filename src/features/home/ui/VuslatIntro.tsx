import { useTranslation } from 'react-i18next'
import { useToursQuery } from '@/entities/api'
import { DEFAULT_SEARCH, monthsWithTours, TourSearchForm, upcomingTours } from '@/features/tours'
import { whatsappHref } from '@/shared/config/site'
import { useSiteContact } from '@/shared/config/siteContact'
import { formatDate } from '@/shared/lib/date'
import { buttonClasses, Container, Photo } from '@/shared/ui'
import { DepartureBoard } from './DepartureBoard'

/**
 * "Birlikte Vuslata Yolculuk": the brand promise with the next departures and the tour search.
 * It opened the page in phase 1; since phase 2 it follows the slideshow and the journey steps.
 * The night photograph sits under a deep ink veil so the copy keeps AA contrast on any crop;
 * the departure board and the search stay on their own solid cards. No overflow clipping: the
 * guest picker opens below the search card and has to spill over the next section (z-10 keeps
 * it on top; the sticky header is z-40).
 */
export function VuslatIntro() {
  const contact = useSiteContact()
  const { t } = useTranslation(['home', 'common'])
  const { data, isPending, isError, refetch } = useToursQuery()
  const upcoming = upcomingTours(data ?? [])
  const next = upcoming[0]

  return (
    <section
      aria-labelledby="vuslat-title"
      className="relative isolate z-10 bg-ink py-16 text-on-primary md:py-28"
    >
      <Photo name="vuslatNabawiNight" decorative className="absolute inset-0 -z-20" />
      {/* Phones: the copy spans the width, so one even veil. Desktop: dark under the copy,
          lighter on the right where the departure board covers the photo. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-ink/75 lg:bg-transparent lg:bg-gradient-to-r lg:from-ink/90 lg:via-ink/65 lg:to-ink/25"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/60 to-transparent"
      />
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-medium tracking-[0.22em] text-on-primary/75 uppercase">
            {t('common:brand.name')}
          </p>
          <h2 id="vuslat-title" className="mt-4 text-display-sm md:text-display-lg">
            {t('vuslat.title')}
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-on-primary/85">
            {t('vuslat.lead')}
          </p>
          {next && (
            <p className="mt-6 border-l-2 border-accent pl-4 text-base">
              {t('vuslat.next', { date: formatDate(next.startDate) })}
            </p>
          )}
          <div className="mt-8">
            <a
              href={whatsappHref(t('common:whatsapp.defaultMessage'), contact)}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses('whatsapp', 'md')}
            >
              {t('vuslat.whatsapp')}
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <DepartureBoard
            tours={upcoming.slice(0, 4)}
            loading={isPending}
            error={isError}
            onRetry={() => void refetch()}
          />
        </div>

        <div className="rounded-xl bg-surface-raised p-5 text-ink shadow-card md:p-6 lg:col-span-12">
          <h3 className="mb-4 font-body text-base font-medium tracking-normal normal-case">
            {t('vuslat.searchTitle')}
          </h3>
          <TourSearchForm initial={DEFAULT_SEARCH} months={monthsWithTours(upcoming)} />
        </div>
      </Container>
    </section>
  )
}
