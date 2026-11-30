import { useTranslation } from 'react-i18next'
import { useFaqsQuery } from '@/entities/api'
import { LocalizedLink } from '@/shared/routing'
import { Accordion, buttonClasses, Section } from '@/shared/ui'

export function FaqPreview() {
  const { t } = useTranslation('home')
  const { data: faqs = [] } = useFaqsQuery()

  return (
    <Section id="faq" tone="surface" title={t('faq.title')}>
      <div className="grid gap-10 lg:grid-cols-12">
        <Accordion
          className="lg:col-span-8"
          items={faqs.slice(0, 4).map((faq) => ({
            id: faq.id,
            title: faq.question,
            content: faq.answer,
          }))}
        />
        <div className="lg:col-span-3 lg:col-start-10">
          <LocalizedLink to="faq" className={buttonClasses('outline', 'md')}>
            {t('faq.all')}
          </LocalizedLink>
        </div>
      </div>
    </Section>
  )
}
