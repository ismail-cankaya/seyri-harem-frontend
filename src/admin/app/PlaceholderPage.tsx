import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/admin/shared/ui'
import type { NavItem } from './navigation'

/** Temporary screen for panel sections that later steps of phase 5 fill in. */
export function PlaceholderPage({ section }: { section: NavItem['key'] }) {
  const { t } = useTranslation('admin')
  return (
    <div>
      <PageHeader title={t(`nav.${section}`)} />
      <p className="rounded-card border border-dashed border-border p-8 text-sm text-ink-muted">
        {t('placeholder')}
      </p>
    </div>
  )
}
