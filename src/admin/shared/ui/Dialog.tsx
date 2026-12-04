import { useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { useModal } from './useModal'

type OverlayProps = {
  open: boolean
  onClose: () => void
  title: string
  description?: ReactNode
  /** Buttons along the bottom edge (cancel, confirm). */
  footer?: ReactNode
  children?: ReactNode
}

function CloseButton({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation('admin')
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label={t('overlay.close')}
      className="grid size-9 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-ink/5 hover:text-ink"
    >
      <X aria-hidden className="size-[1.125rem]" />
    </button>
  )
}

/** Centred modal for short tasks: confirm a status change, record a payment. */
export function Dialog({
  open,
  onClose,
  title,
  description,
  footer,
  children,
  size = 'md',
}: OverlayProps & { size?: 'sm' | 'md' | 'lg' }) {
  const titleId = useId()
  const panelRef = useModal<HTMLDialogElement>(open, onClose)
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div aria-hidden className="absolute inset-0 animate-fade-in bg-ink/45" onClick={onClose} />
      <dialog
        ref={panelRef}
        open
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'relative m-0 flex max-h-[90dvh] w-full animate-fade-in flex-col rounded-card border-0 bg-surface-raised p-0 text-ink shadow-card',
          size === 'sm' && 'max-w-sm',
          size === 'md' && 'max-w-lg',
          size === 'lg' && 'max-w-2xl',
        )}
      >
        <div className="flex items-start justify-between gap-4 px-6 pt-5">
          <div>
            <h2 id={titleId} className="text-base normal-case">
              {title}
            </h2>
            {description && <div className="mt-1 text-sm text-ink-muted">{description}</div>}
          </div>
          <CloseButton onClose={onClose} />
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="flex flex-wrap justify-end gap-2 border-t border-border px-6 py-4">
            {footer}
          </div>
        )}
      </dialog>
    </div>,
    document.body,
  )
}

/** Side panel for longer context next to a list (a booking preview, a tour's rooms). */
export function Drawer({ open, onClose, title, description, footer, children }: OverlayProps) {
  const titleId = useId()
  const panelRef = useModal<HTMLDialogElement>(open, onClose)
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-50">
      <div aria-hidden className="absolute inset-0 animate-fade-in bg-ink/45" onClick={onClose} />
      <dialog
        ref={panelRef}
        open
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="absolute inset-y-0 right-0 left-auto m-0 flex h-dvh max-h-none w-[min(36rem,100vw)] animate-fade-in flex-col border-0 border-l border-border bg-surface-raised p-0 text-ink shadow-card"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
          <div>
            <h2 id={titleId} className="text-base normal-case">
              {title}
            </h2>
            {description && <div className="mt-1 text-sm text-ink-muted">{description}</div>}
          </div>
          <CloseButton onClose={onClose} />
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="flex flex-wrap justify-end gap-2 border-t border-border px-6 py-4">
            {footer}
          </div>
        )}
      </dialog>
    </div>,
    document.body,
  )
}
