import { useTranslation } from 'react-i18next'
import { useFaqsQuery } from '@/entities/api'
import { FAQ_CATEGORIES } from '@/entities/content'
import { whatsappHref } from '@/shared/config/site'
import { useSiteContact } from '@/shared/config/siteContact'
import { LocalizedLink } from '@/shared/routing'
import { Accordion, buttonClasses, Container } from '@/shared/ui'
import { faqPageJsonLd, PageMeta } from '@/shared/seo'

export function FaqPage() {
  const contact = useSiteContact()
  const { t } = useTranslation(['pages', 'common', 'seo'])
  const { data: faqs = [], isPending } = useFaqsQuery()

  return (
    <Container className="py-12 md:py-16">
      <PageMeta
        title={t('common:pages.faq')}
        description={t('seo:descriptions.faq')}
        jsonLd={faqs.length > 0 ? [faqPageJsonLd(faqs)] : undefined}
      />
      <h1 className="text-display-sm md:text-display-md">{t('common:pages.faq')}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">{t('faq.lead')}</p>

      {isPending ? (
        <div aria-busy="true" className="mt-10 h-96 animate-pulse rounded-xl bg-surface" />
      ) : (
        <div className="mt-12 flex flex-col gap-14">
          {FAQ_CATEGORIES.map((category) => {
            const items = faqs.filter((faq) => faq.category === category)
            if (items.length === 0) return null
            const id = t(`faq.anchors.${category}`)
            return (
              <section
                key={category}
                id={id}
                aria-labelledby={`${id}-title`}
                className="grid scroll-mt-28 gap-6 lg:grid-cols-12"
              >
                <div className="lg:col-span-4">
                  <h2 id={`${id}-title`} className="text-2xl">
                    {t(`faq.categories.${category}`)}
                  </h2>
                  {category === 'payment' && (
                    <LocalizedLink
                      to="assurance"
                      hash={t('assurance.cancellationAnchor')}
                      className="mt-3 inline-block text-sm text-accent-ink underline underline-offset-4"
                    >
                      {t('faq.cancellationLink')}
                    </LocalizedLink>
                  )}
                </div>
                <Accordion
                  className="lg:col-span-8"
                  items={items.map((faq) => ({
                    id: faq.id,
                    title: faq.question,
                    content: faq.answer,
                  }))}
                />
              </section>
            )
          })}
        </div>
      )}

      <a
        href={whatsappHref(t('common:whatsapp.defaultMessage'), contact)}
        target="_blank"
        rel="noreferrer"
        className={buttonClasses('whatsapp', 'lg', 'mt-14')}
      >
        {t('faq.ask')}
      </a>
    </Container>
  )
}
