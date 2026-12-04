import { useTranslation } from 'react-i18next'
import { TeamSection } from '@/features/home'
import { useSiteContact } from '@/shared/config/siteContact'
import { Container, PhotoPlaceholder } from '@/shared/ui'

export function AboutPage() {
  const contact = useSiteContact()
  const { t } = useTranslation(['pages', 'common'])
  const story = t('about.story', { returnObjects: true }) as string[]

  return (
    <>
      <Container className="grid gap-12 py-12 md:py-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h1 className="text-display-sm md:text-display-md">{t('common:pages.about')}</h1>
          <p className="mt-6 text-xl leading-relaxed">{t('about.lead')}</p>
          <div className="mt-8 flex max-w-[68ch] flex-col gap-5 leading-relaxed text-ink-muted">
            {story.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <h2 className="mt-12 text-2xl">{t('about.factsTitle')}</h2>
          <dl className="mt-4 divide-y divide-border border-y border-border">
            <div className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
              <dt className="text-sm text-ink-muted">{t('about.office')}</dt>
              <dd>
                {contact.address.street}, {contact.address.district} / {contact.address.city}
              </dd>
            </div>
            <div className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
              <dt className="text-sm text-ink-muted">{t('about.hours')}</dt>
              <dd className="tabular">
                {t('contact.hoursValue', {
                  opens: contact.hours.opens,
                  closes: contact.hours.closes,
                })}
              </dd>
            </div>
            <div className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
              <dt className="text-sm text-ink-muted">{t('about.license')}</dt>
              <dd>{contact.tursabNumber ?? t('about.licensePending')}</dd>
            </div>
          </dl>
        </div>
        <div className="lg:col-span-4 lg:col-start-9">
          <PhotoPlaceholder caption={t('about.photo')} ratio="4/5" />
        </div>
      </Container>
      <TeamSection />
    </>
  )
}
