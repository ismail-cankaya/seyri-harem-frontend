import { useTranslation } from 'react-i18next'
import { LocalizedLink } from '@/shared/routing'
import { buttonClasses, Container } from '@/shared/ui'

export function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <Container className="py-24 md:py-36">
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
