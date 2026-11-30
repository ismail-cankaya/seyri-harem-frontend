import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { useGuidesQuery } from '@/entities/api'
import type { GuideCategory } from '@/entities/content'
import { cn } from '@/shared/lib/cn'
import { LocalizedLink } from '@/shared/routing'
import { Container } from '@/shared/ui'

const CATEGORIES: GuideCategory[] = ['umre', 'ihram', 'hac']

export function GuidesPage() {
  const { t } = useTranslation(['guides', 'common'])
  const [params, setParams] = useSearchParams()
  const { data: guides = [], isPending } = useGuidesQuery()
  const active = CATEGORIES.find((category) => category === params.get('topic')) ?? null
  const shown = active ? guides.filter((guide) => guide.category === active) : guides

  const select = (category: GuideCategory | null) => {
    const next = new URLSearchParams(params)
    if (category) next.set('topic', category)
    else next.delete('topic')
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <Container className="py-12 md:py-16">
      <h1 className="text-display-sm md:text-display-md">{t('common:pages.guides')}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">{t('lead')}</p>

      <fieldset className="m-0 mt-8 flex flex-wrap gap-2 border-0 p-0">
        <legend className="sr-only">{t('filter')}</legend>
        {[null, ...CATEGORIES].map((category) => (
          <button
            key={category ?? 'all'}
            type="button"
            aria-pressed={active === category}
            onClick={() => select(category)}
            className={cn(
              'rounded-full border px-4 py-1.5 text-sm',
              active === category
                ? 'border-primary bg-primary text-on-primary'
                : 'border-border hover:border-ink',
            )}
          >
            {category ? t(`categories.${category}`) : t('all')}
          </button>
        ))}
      </fieldset>

      {isPending ? (
        <div aria-busy="true" className="mt-10 h-96 animate-pulse rounded-xl bg-surface" />
      ) : (
        <ul className="mt-10 grid border-t border-border md:grid-cols-2 md:gap-x-12">
          {shown.map((guide) => (
            <li key={guide.slug} className="border-b border-border">
              <LocalizedLink
                to="guideDetail"
                params={{ slug: guide.slug }}
                className="group block py-6"
              >
                <p className="text-sm text-accent-ink">
                  {t(`categories.${guide.category}`)}
                  <span className="text-ink-muted">
                    , {t('minutes', { count: guide.readingMinutes })}
                  </span>
                </p>
                <h2 className="mt-2 text-2xl group-hover:underline group-hover:underline-offset-4">
                  {guide.title}
                </h2>
                <p className="mt-2 leading-relaxed text-ink-muted">{guide.summary}</p>
              </LocalizedLink>
            </li>
          ))}
        </ul>
      )}
    </Container>
  )
}
