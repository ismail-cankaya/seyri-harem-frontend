import { Minus, Plus } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

/** A − value + control for small integer quantities (guests, rooms, extras). */
export function NumberStepper({
  value,
  onChange,
  min = 0,
  max = 99,
  label,
  decrementLabel,
  incrementLabel,
  className,
}: {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  /** Accessible name of the quantity, e.g. "Yetişkin". */
  label: string
  decrementLabel: string
  incrementLabel: string
  className?: string
}) {
  const buttonClass =
    'grid size-10 place-items-center rounded-full border border-border text-ink transition-colors hover:border-ink disabled:pointer-events-none disabled:opacity-35'

  return (
    <fieldset
      aria-label={label}
      className={cn('m-0 inline-flex min-w-0 items-center gap-3 border-0 p-0', className)}
    >
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={decrementLabel}
      >
        <Minus aria-hidden className="size-4" />
      </button>
      <output aria-live="polite" className="min-w-6 text-center text-lg font-medium tabular">
        {value}
      </output>
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={incrementLabel}
      >
        <Plus aria-hidden className="size-4" />
      </button>
    </fieldset>
  )
}
