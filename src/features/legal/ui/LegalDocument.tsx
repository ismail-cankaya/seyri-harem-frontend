import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Container } from '@/shared/ui'

type Doc = 'privacy' | 'dataProtection' | 'distanceSales' | 'cookiePolicy'

/** Placeholder legal page: the outline the lawyer-written text will cover. */
export function LegalDocument({ doc, actions }: { doc: Doc; actions?: ReactNode }) {
  const { t } = useTranslation(['pages', 'common'])
  const sections = t(`legal.sections.${doc}`, { returnObjects: true }) as string[]

  return (
    <Container className="py-12 md:py-16">
      <article className="mx-auto max-w-[68ch]">
        <h1 className="text-display-sm md:text-display-md">{t(`common:pages.${doc}`)}</h1>
        <p className="mt-2 text-sm text-ink-muted">{t('legal.updated')}</p>
        <p className="mt-8 rounded-sm bg-warning/10 px-4 py-3 text-sm text-warning">
          {t('legal.draft')}
        </p>
        {actions && <div className="mt-6">{actions}</div>}
        <ol className="mt-10 flex flex-col gap-8">
          {sections.map((title, index) => (
            <li key={title}>
              <h2 className="text-2xl">
                <span className="text-accent-ink tabular">{index + 1}.</span> {title}
              </h2>
              <div aria-hidden className="mt-3 flex flex-col gap-2">
                <span className="h-3 w-full rounded-full bg-surface" />
                <span className="h-3 w-11/12 rounded-full bg-surface" />
                <span className="h-3 w-3/4 rounded-full bg-surface" />
              </div>
            </li>
          ))}
        </ol>
      </article>
    </Container>
  )
}
