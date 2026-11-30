import { Check } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

export type StepperStep = { id: string; label: string }

/** Progress indicator for a multi-step flow. Completed steps can be revisited. */
export function Stepper({
  steps,
  currentId,
  onSelect,
  label,
  className,
}: {
  steps: StepperStep[]
  currentId: string
  onSelect?: (id: string) => void
  label: string
  className?: string
}) {
  const currentIndex = steps.findIndex((step) => step.id === currentId)

  return (
    <nav aria-label={label} className={className}>
      <ol className="flex gap-2 overflow-x-auto md:gap-6">
        {steps.map((step, index) => {
          const done = index < currentIndex
          const current = index === currentIndex
          const content = (
            <>
              <span
                className={cn(
                  'grid size-7 shrink-0 place-items-center rounded-full border text-xs font-medium tabular',
                  current && 'border-primary bg-primary text-on-primary',
                  done && 'border-accent bg-accent text-on-accent',
                  !current && !done && 'border-border text-ink-muted',
                )}
              >
                {done ? <Check aria-hidden className="size-3.5" /> : index + 1}
              </span>
              <span
                className={cn(
                  'text-sm whitespace-nowrap',
                  current ? 'font-medium text-ink' : 'text-ink-muted',
                  !current && 'hidden md:inline',
                )}
              >
                {step.label}
              </span>
            </>
          )

          return (
            <li key={step.id} className="flex items-center gap-2">
              {done && onSelect ? (
                <button
                  type="button"
                  onClick={() => onSelect(step.id)}
                  className="flex items-center gap-2 rounded-full hover:opacity-80"
                >
                  {content}
                </button>
              ) : (
                <span
                  aria-current={current ? 'step' : undefined}
                  className="flex items-center gap-2"
                >
                  {content}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
