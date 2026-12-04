import { useTranslation } from 'react-i18next'
import { isRouteErrorResponse, useRouteError } from 'react-router'
import { whatsappHref } from '@/shared/config/site'
import { useSiteContact } from '@/shared/config/siteContact'
import { LocalizedLink } from '@/shared/routing'
import { PageMeta } from '@/shared/seo'
import { Button, buttonClasses, Container, NotFound } from '@/shared/ui'

/**
 * Route error boundary: a page failed to load (often a stale chunk after a deploy) or threw while
 * rendering. Keeps the visitor on the site with a way forward instead of a blank screen.
 */
export function RouteErrorPage() {
  const contact = useSiteContact()
  const error = useRouteError()
  const { t } = useTranslation()

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />

  return (
    <Container className="py-24 md:py-36">
      <PageMeta title={t('errors.route.title')} description={t('errors.route.body')} noindex />
      <h1 className="text-display-sm md:text-display-md">{t('errors.route.title')}</h1>
      <p className="mt-4 max-w-prose text-lg text-ink-muted">{t('errors.route.body')}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={() => window.location.reload()}>{t('errors.retry')}</Button>
        <LocalizedLink to="home" className={buttonClasses('outline', 'md')}>
          {t('notFound.toHome')}
        </LocalizedLink>
        <a
          href={whatsappHref(t('whatsapp.defaultMessage'), contact)}
          target="_blank"
          rel="noreferrer"
          className={buttonClasses('ghost', 'md')}
        >
          {t('errors.whatsapp')}
        </a>
      </div>
    </Container>
  )
}
