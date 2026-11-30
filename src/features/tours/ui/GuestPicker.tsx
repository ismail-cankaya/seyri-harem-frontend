import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { NumberStepper } from '@/shared/ui'
import { GUEST_LIMITS, type TourSearch } from '../model/search'

type Guests = Pick<TourSearch, 'adults' | 'children' | 'infants'>

const ROWS = ['adults', 'children', 'infants'] as const

/** Button + popover with a stepper per age group. Escape or a click outside closes it. */
export function GuestPicker({
  value,
  onChange,
  className,
}: {
  value: Guests
  onChange: (value: Guests) => void
  className?: string
}) {
  const { t } = useTranslation(['tours', 'domain', 'common'])
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const labelId = useId()

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const summary = ROWS.filter((key) => value[key] > 0)
    .map((key) => t(`domain:guests.${key}`, { count: value[key] }))
    .join(', ')

  return (
    <div ref={rootRef} className={cn('relative flex flex-col gap-1.5', className)}>
      <span id={labelId} className="text-sm font-medium">
        {t('search.guests')}
      </span>
      <button
        type="button"
        aria-labelledby={labelId}
        aria-describedby={`${labelId}-value`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
        className="flex h-12 items-center justify-between gap-3 rounded-sm border border-border bg-surface-raised px-3.5 text-left text-ink"
      >
        <span id={`${labelId}-value`} className="truncate">
          {summary}
        </span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-ink-muted" />
      </button>

      {open && (
        <div
          id={panelId}
          className="absolute top-full right-0 left-0 z-30 mt-2 min-w-72 rounded-card border border-border bg-surface-raised p-5 text-ink shadow-card"
        >
          <p className="mb-2 font-medium">{t('search.guestsTitle')}</p>
          <ul className="divide-y divide-border">
            {ROWS.map((key) => (
              <li key={key} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p>{t(`search.${key}`)}</p>
                  <p className="text-sm text-ink-muted">{t(`search.${key}Hint`)}</p>
                </div>
                <NumberStepper
                  value={value[key]}
                  min={GUEST_LIMITS[key].min}
                  max={
                    key === 'infants'
                      ? Math.min(GUEST_LIMITS.infants.max, value.adults)
                      : GUEST_LIMITS[key].max
                  }
                  onChange={(next) => {
                    const updated = { ...value, [key]: next }
                    // Every infant sits with an adult.
                    updated.infants = Math.min(updated.infants, updated.adults)
                    onChange(updated)
                  }}
                  label={t(`search.${key}`)}
                  decrementLabel={`${t(`search.${key}`)}: ${t('common:actions.decrease')}`}
                  incrementLabel={`${t(`search.${key}`)}: ${t('common:actions.increase')}`}
                />
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-3 w-full rounded-full py-2.5 text-sm font-medium text-ink hover:bg-ink/5"
          >
            {t('search.done')}
          </button>
        </div>
      )}
    </div>
  )
}
