import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Pencil, Trash2 } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

export const iconButton =
  'grid size-9 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-ink/5 hover:text-ink disabled:pointer-events-none disabled:opacity-30'

/** Edit and delete buttons of a content row; `subject` names the row for screen readers. */
export function RowActions({
  subject,
  onEdit,
  onDelete,
  children,
  className,
}: {
  subject: string
  onEdit: () => void
  onDelete: () => void
  /** Extra buttons before edit (move up/down, view on site). */
  children?: ReactNode
  className?: string
}) {
  const { t } = useTranslation('adminContent')
  return (
    <div className={cn('flex shrink-0 items-center gap-0.5', className)}>
      {children}
      <button
        type="button"
        onClick={onEdit}
        aria-label={`${t('edit')}: ${subject}`}
        title={t('edit')}
        className={iconButton}
      >
        <Pencil aria-hidden className="size-4" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`${t('delete')}: ${subject}`}
        title={t('delete')}
        className={cn(iconButton, 'hover:bg-danger/10 hover:text-danger')}
      >
        <Trash2 aria-hidden className="size-4" />
      </button>
    </div>
  )
}
