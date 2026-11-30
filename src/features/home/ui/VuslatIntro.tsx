import { useTranslation } from 'react-i18next'
import { useToursQuery } from '@/entities/api'
import { DEFAULT_SEARCH, monthsWithTours, TourSearchForm, upcomingTours } from '@/features/tours'
import { whatsappHref } from '@/shared/config/site'
import { formatDate } from '@/shared/lib/date'
import { buttonClasses, Container } from '@/shared/ui'
import { DepartureBoard } from './DepartureBoard'

/**
 * "Birlikte Vuslata Yolculuk": the brand promise with the next departures and the tour search.
 * It opened the page in phase 1; since phase 2 it follows the slideshow and the journey steps.
 */
export function VuslatIntro() {
  const { t } = useTranslation(['home', 'common'])
  const { data, isPending } = useToursQuery()
  const upcoming = upcomingTours(data ?? [])
  const next = upcoming[0]

  return (
    <section aria-labelledby="vuslat-title" className="bg-surface py-16 md:py-28">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-medium tracking-[0.22em] text-accent-ink uppercase">
            {t('common:brand.name')}
          </p>
          <h2 id="vuslat-title" className="mt-4 text-display-sm md:text-display-lg">
            {t('vuslat.title')}
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">{t('vuslat.lead')}</p>
          {next && (
            <p className="mt-6 border-l-2 border-accent pl-4 text-base">
              {t('vuslat.next', { date: formatDate(next.startDate) })}
            </p>
          )}
          <div className="mt-8">
            <a
              href={whatsappHref(t('common:whatsapp.defaultMessage'))}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses('whatsapp', 'md')}
            >
              {t('vuslat.whatsapp')}
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <DepartureBoard tours={upcoming.slice(0, 4)} loading={isPending} />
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
