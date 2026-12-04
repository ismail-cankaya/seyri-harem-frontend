import { useTranslation } from 'react-i18next'
import { whatsappHref } from '@/shared/config/site'
import { useSiteContact } from '@/shared/config/siteContact'
import { cn } from '@/shared/lib/cn'
import { Button } from './Button'
import { buttonClasses } from './buttonClasses'

/**
 * Shown where data could not be loaded (network or server error, not "not found"). Says what to
 * do next: try again, or write to us on WhatsApp.
 */
export function QueryError({ onRetry, className }: { onRetry?: () => void; className?: string }) {
  const contact = useSiteContact()
  const { t } = useTranslation()
  return (
    <div role="alert" className={cn('rounded-xl border border-border bg-surface p-6', className)}>
      <p className="font-medium text-ink">{t('errors.query.title')}</p>
      <p className="mt-1 text-sm leading-relaxed text-ink-muted">{t('errors.query.body')}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            {t('errors.retry')}
          </Button>
        )}
        <a
          href={whatsappHref(t('whatsapp.defaultMessage'), contact)}
          target="_blank"
          rel="noreferrer"
          className={buttonClasses('ghost', 'sm')}
        >
          {t('errors.whatsapp')}
        </a>
      </div>
    </div>
  )
}
