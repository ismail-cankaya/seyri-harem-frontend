import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { AdminLink, type AdminRouteKey } from '@/admin/shared/routing'
import { PageHeader } from '@/admin/shared/ui'

export type ContentSection = 'faq' | 'guides' | 'testimonials' | 'announcement'

const TABS: Array<{ section: ContentSection; to: AdminRouteKey }> = [
  { section: 'announcement', to: 'contentAnnouncement' },
  { section: 'faq', to: 'contentFaq' },
  { section: 'guides', to: 'contentGuides' },
  { section: 'testimonials', to: 'contentTestimonials' },
]

/** Title row and the tabs between the four kinds of site content. */
export function ContentHeader({
  section,
  actions,
}: {
  section: ContentSection
  actions?: ReactNode
}) {
  const { t } = useTranslation('adminContent')
  return (
    <>
      <PageHeader
        title={t(`${section}.title`)}
        description={t(`${section}.description`)}
        breadcrumbs={[{ label: t('title') }]}
        actions={actions}
      />
      <nav
        aria-label={t('tabs.label')}
        className="-mx-1 mb-6 flex gap-1 overflow-x-auto border-b border-border px-1"
      >
        {TABS.map((tab) => (
          <AdminLink
            key={tab.section}
            to={tab.to}
            aria-current={tab.section === section ? 'page' : undefined}
            className={cn(
              '-mb-px inline-flex h-10 shrink-0 items-center border-b-2 px-3 text-sm font-medium',
              tab.section === section
                ? 'border-ink text-ink'
                : 'border-transparent text-ink-muted hover:text-ink',
            )}
          >
            {t(`tabs.${tab.section}`)}
          </AdminLink>
        ))}
      </nav>
    </>
  )
}
