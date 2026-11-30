import { useTranslation } from 'react-i18next'
import { LocalizedLink } from '@/shared/routing'
import { PageMeta } from '@/shared/seo'
import { buttonClasses } from './buttonClasses'
import { Container } from './Container'

/** 404 content; used by the catch-all route and by pages whose record does not exist. */
export function NotFound() {
  const { t } = useTranslation()
  return (
    <Container className="py-24 md:py-36">
      <PageMeta title={t('notFound.title')} description={t('notFound.body')} noindex />
      <p className="text-sm text-ink-muted tabular">404</p>
      <h1 className="mt-3 text-display-sm md:text-display-md">{t('notFound.title')}</h1>
      <p className="mt-4 max-w-prose text-lg text-ink-muted">{t('notFound.body')}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <LocalizedLink to="tours" className={buttonClasses('primary', 'md')}>
          {t('notFound.toTours')}
        </LocalizedLink>
        <LocalizedLink to="home" className={buttonClasses('outline', 'md')}>
          {t('notFound.toHome')}
        </LocalizedLink>
      </div>
    </Container>
  )
}
