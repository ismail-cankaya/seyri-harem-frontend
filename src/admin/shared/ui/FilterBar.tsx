import { useId, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { SlidersHorizontal, X } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

/**
 * Row of list filters above a table. Shows how many filters are active and clears them all at
 * once; the result count is announced politely when it changes. On phones only `primary` (the
 * search) stays open; the other filters fold behind a button.
 */
export function FilterBar({
  primary,
  children,
  activeCount = 0,
  onReset,
  result,
  actions,
}: {
  /** Always visible, also on phones: usually the search field. */
  primary?: ReactNode
  children: ReactNode
  activeCount?: number
  onReset?: () => void
  /** e.g. "42 rezervasyon" */
  result?: ReactNode
  /** Right-aligned buttons (export, new). */
  actions?: ReactNode
}) {
  const { t } = useTranslation('admin')
  const [open, setOpen] = useState(false)
  const panelId = useId()
  return (
    <div className="mb-4 rounded-card border border-border bg-surface-raised p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        {primary}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-9 items-center justify-center gap-2 rounded-full border border-border text-sm font-medium hover:bg-ink/5 sm:hidden"
        >
          <SlidersHorizontal aria-hidden className="size-4" />
          {activeCount > 0 ? t('filters.toggleCount', { count: activeCount }) : t('filters.toggle')}
        </button>
        <div id={panelId} className={cn('contents', !open && 'max-sm:hidden')}>
          {children}
        </div>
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
