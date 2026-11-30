import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Modal panel. `side="bottom"` is used on mobile (price summary, calendar details),
 * `side="right"` for the navigation drawer. Traps focus, closes on Escape and backdrop click,
 * and restores focus to the trigger.
 */
export function Sheet({
  open,
  onClose,
  title,
  closeLabel,
  side = 'bottom',
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  closeLabel: string
  side?: 'bottom' | 'right'
  children: ReactNode
}) {
  const panelRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const panel = panelRef.current
    panel?.querySelector<HTMLElement>(FOCUSABLE)?.focus()
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !panel) return
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
      previouslyFocused?.focus()
    }
  }, [open, onClose])

  if (!open) return null

  // Portalled to <body> so ancestors with transforms/filters cannot become the containing block.
  return createPortal(
    <div className="fixed inset-0 z-50">
      <div aria-hidden className="absolute inset-0 bg-ink/45" onClick={onClose} />
      <dialog
        ref={panelRef}
        open
        aria-modal="true"
        aria-label={title}
        className={cn(
          'absolute m-0 flex max-w-none flex-col border-0 bg-bg p-0 text-ink shadow-card',
          side === 'bottom' &&
            'inset-x-0 top-auto bottom-0 h-auto max-h-[85dvh] w-full rounded-t-xl',
          side === 'right' && 'inset-y-0 right-0 left-auto h-dvh max-h-none w-[min(24rem,90vw)]',
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
          <p className="font-medium">{title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="grid size-10 place-items-center rounded-full hover:bg-ink/5"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5">{children}</div>
      </dialog>
    </div>,
    document.body,
  )
}
