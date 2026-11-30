import { useTranslation } from 'react-i18next'
import { useToursQuery } from '@/entities/api'
import { DEFAULT_SEARCH, monthsWithTours, TourSearchForm, upcomingTours } from '@/features/tours'
import { whatsappHref } from '@/shared/config/site'
import { formatDate } from '@/shared/lib/date'
import { buttonClasses, Container, PhotoPlaceholder } from '@/shared/ui'
import { DepartureBoard } from './DepartureBoard'

export function Hero() {
  const { t } = useTranslation(['home', 'common'])
  const { data, isPending } = useToursQuery()
  const upcoming = upcomingTours(data ?? [])
  const next = upcoming[0]

  return (
    <section aria-labelledby="hero-title" className="relative isolate bg-primary text-on-primary">
      {/* Full-bleed photograph goes here; the placeholder names it (design principles). */}
      <PhotoPlaceholder
        caption={t('hero.photo')}
        ratio="fill"
        tone="green"
        className="absolute inset-0 -z-10 justify-end rounded-none"
      />

      <Container className="grid gap-10 pt-14 pb-10 md:pt-20 lg:grid-cols-12 lg:gap-12 lg:pt-24">
        <div className="flex flex-col justify-center lg:col-span-7">
          <h1 id="hero-title" className="max-w-[14ch] text-display-md md:text-display-lg">
            {t('hero.title')}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-on-primary-muted">
            {t('hero.lead')}
          </p>
          {next && (
            <p className="mt-6 text-base">{t('hero.next', { date: formatDate(next.startDate) })}</p>
          )}
          <div className="mt-8">
            <a
              href={whatsappHref(t('common:whatsapp.defaultMessage'))}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses('inverse', 'md')}
            >
              {t('hero.whatsapp')}
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <DepartureBoard tours={upcoming.slice(0, 4)} loading={isPending} />
        </div>
      </Container>

      <Container className="pb-14 md:pb-20">
        <div className="rounded-xl bg-surface-raised p-5 text-ink shadow-card md:p-6">
          <h2 className="mb-4 font-body text-base font-medium tracking-normal normal-case">
            {t('hero.searchTitle')}
          </h2>
          <TourSearchForm initial={DEFAULT_SEARCH} months={monthsWithTours(upcoming)} />
        </div>
      </Container>
    </section>
  )
}
