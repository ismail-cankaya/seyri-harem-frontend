import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { LocalizedLink } from '@/shared/routing'

/** Text wordmark until the client's vector logo arrives (roadmap: open items). */
export function Wordmark({ inverse = false }: { inverse?: boolean }) {
  const { t } = useTranslation()
  return (
    <LocalizedLink
      to="home"
      className={cn(
        'flex items-baseline gap-1.5 leading-none whitespace-nowrap',
        inverse ? 'text-on-primary' : 'text-primary',
      )}
    >
      <span className="font-display text-2xl font-medium tracking-tight">{t('brand.name')}</span>
      <span className={cn('text-sm', inverse ? 'text-on-primary-muted' : 'text-accent-ink')}>
        {t('brand.suffix')}
      </span>
    </LocalizedLink>
  )
}
