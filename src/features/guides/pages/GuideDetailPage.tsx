import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { useGuideQuery, useGuidesQuery } from '@/entities/api'
import { site } from '@/shared/config/site'
import { href, LocalizedLink } from '@/shared/routing'
import { articleJsonLd, breadcrumbJsonLd, crumbsToSchema, PageMeta } from '@/shared/seo'
import { Breadcrumbs, buttonClasses, Container, NotFound, type Crumb } from '@/shared/ui'

export function GuideDetailPage() {
  const { t } = useTranslation(['guides', 'common'])
  const { slug = '' } = useParams()
  const { data: guide, isPending, isError } = useGuideQuery(slug)
  const { data: all = [] } = useGuidesQuery()

  if (isError) return <NotFound />
  if (isPending || !guide) {
    return (
      <Container className="py-16">
        <div aria-busy="true" className="h-96 animate-pulse rounded-xl bg-surface" />
      </Container>
    )
  }

  const related = all
    .filter((item) => item.category === guide.category && item.slug !== guide.slug)
    .slice(0, 3)

  const path = href('guideDetail', { slug: guide.slug })
  const crumbs: Crumb[] = [
    { label: t('common:pages.home'), to: 'home' },
    { label: t('common:pages.guides'), to: 'guides' },
    { label: guide.title },
  ]

  return (
    <article>
      <PageMeta
        title={guide.title}
        description={guide.summary}
        type="article"
        jsonLd={[
          breadcrumbJsonLd(crumbsToSchema(crumbs, path)),
          articleJsonLd({
            headline: guide.title,
            description: guide.summary,
            url: `${site.url}${path}`,
            section: t(`categories.${guide.category}`),
          }),
        ]}
      />
      <Container className="py-12 md:py-16">
        <Breadcrumbs items={crumbs} />
        <div className="mx-auto mt-8 max-w-[68ch]">
          <p className="text-sm text-accent-ink">
            {t(`categories.${guide.category}`)}
            <span className="text-ink-muted">
              , {t('minutes', { count: guide.readingMinutes })}
            </span>
          </p>
          <h1 className="mt-3 text-display-sm md:text-display-md">{guide.title}</h1>
          <p className="mt-6 text-xl leading-relaxed text-ink-muted">{guide.summary}</p>
          {/* Long-form reading: serif body with generous leading. */}
          <div className="mt-10 flex flex-col gap-6 font-display text-[1.1875rem] leading-[1.75]">
            {guide.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </Container>

      <section aria-labelledby="guide-cta" className="bg-primary text-on-primary">
        <Container className="flex flex-col gap-6 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 id="guide-cta" className="text-3xl">
              {t('cta.title')}
            </h2>
            <p className="mt-2 text-on-primary-muted">{t('cta.body')}</p>
          </div>
          <LocalizedLink to="tours" className={buttonClasses('inverse', 'lg')}>
            {t('cta.button')}
          </LocalizedLink>
        </Container>
      </section>

      {related.length > 0 && (
        <Container as="section" className="py-14">
          <h2 className="text-3xl">{t('related')}</h2>
          <ul className="mt-6 grid gap-6 md:grid-cols-3">
            {related.map((item) => (
              <li key={item.slug} className="border-t border-border pt-4">
                <LocalizedLink
                  to="guideDetail"
                  params={{ slug: item.slug }}
                  className="group block"
                >
                  <h3 className="text-xl group-hover:underline group-hover:underline-offset-4">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.summary}</p>
                </LocalizedLink>
              </li>
            ))}
          </ul>
        </Container>
      )}
    </article>
  )
}
