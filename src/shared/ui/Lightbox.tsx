import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { photos, type PhotoKey } from '@/shared/config/photos'
import { lockScroll } from '@/shared/lib/smoothScroll'
import { Photo } from './Photo'

const FOCUSABLE = 'button:not([disabled]), a[href]'

/**
 * Full-screen photo viewer. Arrow keys move, Escape closes, focus stays inside and returns to the
 * thumbnail that opened it. `index` null = closed.
 */
export function Lightbox({
  items,
  index,
  onIndexChange,
  onClose,
  label,
}: {
  items: PhotoKey[]
  index: number | null
  onIndexChange: (index: number) => void
  onClose: () => void
  /** Shown on every photo, e.g. "Temsili fotoğraf". */
  label?: string
}) {
  const { t } = useTranslation()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const open = index !== null
  const count = items.length

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const dialog = dialogRef.current
    dialog?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    const unlock = lockScroll()
    return () => {
      unlock()
      previouslyFocused?.focus()
    }
  }, [open])

  useEffect(() => {
    if (index === null) return
    const dialog = dialogRef.current
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (event.key === 'ArrowRight') {
        onIndexChange((index + 1) % count)
      } else if (event.key === 'ArrowLeft') {
        onIndexChange((index - 1 + count) % count)
      } else if (event.key === 'Tab' && dialog) {
        const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE))
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [index, count, onClose, onIndexChange])

  if (index === null) return null
  const key = items[index]
  const credit = photos[key].credit

  return createPortal(
    <div className="fixed inset-0 z-50 bg-ink/95 text-on-primary">
      <dialog
        ref={dialogRef}
        open
        aria-modal="true"
        aria-label={t('lightbox.label')}
        className="m-0 flex h-dvh max-h-none w-full max-w-none flex-col border-0 bg-transparent p-0 text-on-primary"
      >
        <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-6">
          <p className="text-sm tabular" aria-live="polite">
            {t('lightbox.position', { current: index + 1, total: count })}
          </p>
          <button
            type="button"
            data-autofocus
            onClick={onClose}
            aria-label={t('actions.close')}
            className="grid size-11 place-items-center rounded-full hover:bg-on-primary/10"
          >
            <X aria-hidden className="size-6" />
          </button>
        </div>
        <figure className="relative m-0 flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-4 pb-6 md:px-20">
          <div className="relative flex min-h-0 w-full flex-1 items-center justify-center">
            <Photo
              key={key}
              name={key}
              priority
              className="h-full w-full"
              imgClassName="object-contain"
            />
            {label && (
              <span className="absolute top-3 left-3 rounded-full bg-ink/70 px-3 py-1 text-xs">
                {label}
              </span>
            )}
          </div>
          <figcaption className="max-w-2xl text-center text-sm text-on-primary/80">
            {t(`photos.${key}`)}{' '}
            <a
              href={credit.source}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
            >
              {t('lightbox.credit', { author: credit.author, license: credit.license })}
            </a>
          </figcaption>
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => onIndexChange((index - 1 + count) % count)}
                aria-label={t('lightbox.previous')}
                className="absolute top-1/2 left-2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-ink/60 hover:bg-ink md:left-5"
              >
                <ChevronLeft aria-hidden className="size-6" />
              </button>
              <button
                type="button"
                onClick={() => onIndexChange((index + 1) % count)}
                aria-label={t('lightbox.next')}
                className="absolute top-1/2 right-2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-ink/60 hover:bg-ink md:right-5"
              >
                <ChevronRight aria-hidden className="size-6" />
              </button>
            </>
          )}
        </figure>
      </dialog>
    </div>,
    document.body,
  )
}
