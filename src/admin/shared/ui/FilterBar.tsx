import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'

/**
 * Row of list filters above a table. Shows how many filters are active and clears them all at
 * once; the result count is announced politely when it changes.
 */
export function FilterBar({
  children,
  activeCount = 0,
  onReset,
  result,
  actions,
}: {
  children: ReactNode
  activeCount?: number
  onReset?: () => void
  /** e.g. "42 rezervasyon" */
  result?: ReactNode
  /** Right-aligned buttons (export, new). */
  actions?: ReactNode
}) {
  const { t } = useTranslation('admin')
  return (
    <div className="mb-4 rounded-card border border-border bg-surface-raised p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        {children}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-border pt-3 text-sm">
        <p aria-live="polite" className="font-medium tabular">
          {result}
        </p>
        {activeCount > 0 && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-ink-muted hover:bg-ink/5 hover:text-ink"
          >
            <X aria-hidden className="size-3.5" />
            {t('filters.reset', { count: activeCount })}
          </button>
        )}
        {actions && <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  )
}
