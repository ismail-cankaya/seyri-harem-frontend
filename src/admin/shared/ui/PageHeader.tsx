import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronRight } from 'lucide-react'
import { AdminLink, type AdminRouteKey } from '@/admin/shared/routing'

export type Crumb = {
  label: string
  to?: AdminRouteKey
  params?: Record<string, string | number>
}

/**
 * Title row of every admin screen: breadcrumb, the page's only h1, an optional line of context
 * and the screen's main actions. Also sets the document title.
 */
export function PageHeader({
  title,
  description,
  breadcrumbs = [],
  actions,
}: {
  title: string
  description?: ReactNode
  breadcrumbs?: Crumb[]
  actions?: ReactNode
}) {
  const { t } = useTranslation('admin')
  return (
    <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <title>{t('meta.title', { title })}</title>
      <div className="min-w-0">
        {breadcrumbs.length > 0 && (
          <nav aria-label={t('breadcrumb')} className="mb-2">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-ink-muted">
              {breadcrumbs.map((crumb, index) => (
                <li key={`${crumb.label}-${index}`} className="flex items-center gap-1">
                  {crumb.to ? (
                    <AdminLink
                      to={crumb.to}
                      params={crumb.params}
                      className="rounded-sm hover:text-ink hover:underline"
                    >
                      {crumb.label}
                    </AdminLink>
                  ) : (
                    <span>{crumb.label}</span>
                  )}
                  <ChevronRight aria-hidden className="size-3.5" />
                </li>
              ))}
              <li aria-current="page" className="truncate text-ink">
                {title}
              </li>
            </ol>
          </nav>
        )}
        <h1 className="text-2xl leading-tight md:text-[1.75rem]">{title}</h1>
        {description && <div className="mt-1.5 text-sm text-ink-muted">{description}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
