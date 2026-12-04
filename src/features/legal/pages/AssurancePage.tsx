import { useTranslation } from 'react-i18next'
import { useSettingsQuery } from '@/entities/api'
import { useSiteContact } from '@/shared/config/siteContact'
import { LocalizedLink } from '@/shared/routing'
import { Container } from '@/shared/ui'

const CANCELLATION = ['early', 'middle', 'late', 'visa', 'transfer'] as const

/**
 * "Seyahat güvencesi": licence, insurance, how payments are protected, and the cancellation and
 * refund terms. Concrete terms come from the client; until then the outline is marked as pending.
 */
export function AssurancePage() {
  const contact = useSiteContact()
  const { t } = useTranslation(['pages', 'common'])
  const { data: settings } = useSettingsQuery()
  const holdHours = settings?.holdHours ?? 48

  const sections = [
    {
      id: 'tursab',
      body: contact.tursabNumber
        ? t('assurance.tursab.body', { number: contact.tursabNumber })
        : t('assurance.tursab.pending'),
    },
    { id: 'insurance', body: t('assurance.insurance.body') },
    { id: 'payment', body: t('assurance.payment.body', { hours: holdHours }) },
  ] as const

  return (
    <Container className="py-12 md:py-16">
      <article className="mx-auto max-w-[68ch]">
        <h1 className="text-display-sm md:text-display-md">{t('common:pages.assurance')}</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">{t('assurance.lead')}</p>

        <div className="mt-10 flex flex-col gap-10">
          {sections.map((section) => (
            <section key={section.id} aria-labelledby={`assurance-${section.id}`}>
              <h2 id={`assurance-${section.id}`} className="text-2xl">
                {t(`assurance.${section.id}.title`)}
              </h2>
              <p className="mt-3 leading-relaxed">{section.body}</p>
            </section>
          ))}

          <section
            id={t('assurance.cancellationAnchor')}
            aria-labelledby="assurance-cancellation"
            className="scroll-mt-44"
          >
            <h2 id="assurance-cancellation" className="text-2xl">
              {t('assurance.cancellation.title')}
            </h2>
            <p className="mt-4 rounded-sm bg-warning/10 px-4 py-3 text-sm text-warning">
              {t('assurance.cancellation.pending')}
            </p>
            <ul className="mt-5 flex flex-col gap-3">
              {CANCELLATION.map((item) => (
                <li key={item} className="border-l-2 border-accent pl-4">
                  {t(`assurance.cancellation.items.${item}`)}
                </li>
              ))}
            </ul>
            <p className="mt-6 leading-relaxed text-ink-muted">
              {t('assurance.cancellation.contract')}{' '}
              <LocalizedLink to="distanceSales" className="underline underline-offset-4">
                {t('common:pages.distanceSales')}
              </LocalizedLink>
            </p>
          </section>
        </div>
      </article>
    </Container>
  )
}
