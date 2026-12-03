import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { LocalizedLink, type RouteKey, type RouteParams } from '@/shared/routing'

/** One step of the trail. The last crumb is the current page and has no link. */
export type Crumb = { label: string; to?: RouteKey; params?: RouteParams }

/** "Anasayfa › Umre turları › Ocak umresi": where the page sits in the site. */
export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  const { t } = useTranslation()
  return (
    <nav aria-label={t('breadcrumbs')} className={cn('text-sm text-ink-muted', className)}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {items.map((crumb, index) => {
          const last = index === items.length - 1
          return (
            <li key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
              {crumb.to && !last ? (
                <LocalizedLink
                  to={crumb.to}
                  params={crumb.params}
                  className="underline-offset-4 hover:text-ink hover:underline"
                >
                  {crumb.label}
                </LocalizedLink>
              ) : (
                <span aria-current={last ? 'page' : undefined} className={last ? 'text-ink' : ''}>
                  {crumb.label}
                </span>
              )}
              {!last && <ChevronRight aria-hidden className="size-3.5 shrink-0" />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
