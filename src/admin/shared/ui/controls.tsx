import { useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

/** Dense (36 px) variants of the site's form controls for panel toolbars and forms. */
const base =
  'w-full rounded-sm border bg-surface-raised px-3 text-sm text-ink placeholder:text-ink-muted/70 transition-colors focus:border-ink focus:outline-none disabled:opacity-50'

function classes(invalid: boolean | undefined, className?: string) {
  return cn(base, invalid ? 'border-danger' : 'border-border', className)
}

export function DenseInput({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input className={classes(props['aria-invalid'] === true, cn('h-9', className))} {...props} />
  )
}

export function DenseSelect({ className, ...props }: ComponentProps<'select'>) {
  return (
    <select
      className={classes(props['aria-invalid'] === true, cn('h-9 pr-8', className))}
      {...props}
    />
  )
}

export function DenseTextarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      className={classes(props['aria-invalid'] === true, cn('min-h-20 py-2', className))}
      {...props}
    />
  )
}

/** Small label above a dense control; the render prop wires ids and the error message. */
export function DenseField({
  label,
  hint,
  error,
  required,
  className,
  children,
}: {
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
  required?: boolean
  className?: string
  children: (props: {
    id: string
    'aria-describedby'?: string
    'aria-invalid'?: boolean
  }) => ReactNode
}) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  return (
    <div className={cn('flex min-w-0 flex-col gap-1', className)}>
      <label htmlFor={id} className="text-xs font-medium text-ink-muted">
        {label}
        {required && (
          <span aria-hidden className="text-accent-ink">
            {' '}
            *
          </span>
        )}
      </label>
      {children({
        id,
        'aria-describedby': [hintId, errorId].filter(Boolean).join(' ') || undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {hint && !error && (
        <p id={hintId} className="text-xs text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

/** Outlined button in the danger colour; `Button` variants would fight over the text colour. */
export const dangerButtonClass =
  'inline-flex h-9 items-center justify-center rounded-full border border-danger px-4 text-sm font-medium whitespace-nowrap text-danger transition-colors hover:bg-danger/5 disabled:pointer-events-none disabled:opacity-45'
