import { useTranslation } from 'react-i18next'
import { useFaqsQuery } from '@/entities/api'
import { CallbackForm } from '@/entities/lead'
import { LocalizedLink } from '@/shared/routing'
import { Accordion, buttonClasses, Section } from '@/shared/ui'

export function FaqPreview() {
  const { t } = useTranslation('home')
  const { data: faqs = [] } = useFaqsQuery()

  return (
    <Section id="faq" tone="surface" title={t('faq.title')}>
      <div className="grid gap-10 lg:grid-cols-12">
        <Accordion
          className="self-start lg:col-span-8"
          items={faqs.slice(0, 4).map((faq) => ({
            id: faq.id,
            title: faq.question,
            content: faq.answer,
          }))}
        />
        <div className="lg:col-span-4">
          <LocalizedLink to="faq" className={buttonClasses('outline', 'md')}>
            {t('faq.all')}
          </LocalizedLink>
          <section
            aria-labelledby="callback-title"
            className="mt-10 rounded-xl border border-border bg-surface-raised p-6"
          >
            <h3 id="callback-title" className="text-2xl">
              {t('callback.title')}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t('callback.lead')}</p>
            <CallbackForm className="mt-5" />
          </section>
        </div>
      </div>
    </Section>
  )
}
