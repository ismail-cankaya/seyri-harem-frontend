import { useId, type ComponentProps, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

const controlBase =
  'w-full rounded-sm border bg-surface-raised px-3.5 text-base text-ink placeholder:text-ink-muted/70 transition-colors focus:border-ink focus:outline-none disabled:opacity-50'

function controlClasses(invalid?: boolean, className?: string) {
  return cn(controlBase, invalid ? 'border-danger' : 'border-border', className)
}

/**
 * Label + control + hint/error. The render prop receives the ids so the control can be
 * wired with aria-describedby / aria-invalid.
 */
export function Field({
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
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {required && (
          <span aria-hidden className="text-accent-ink">
            {' '}
            *
          </span>
        )}
      </label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {hint && !error && (
        <p id={hintId} className="text-sm text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={controlClasses(props['aria-invalid'] === true, cn('h-12', className))}
      {...props}
    />
  )
}

export function Select({ className, ...props }: ComponentProps<'select'>) {
  return (
    <select
      className={controlClasses(props['aria-invalid'] === true, cn('h-12 pr-9', className))}
      {...props}
    />
  )
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      className={controlClasses(props['aria-invalid'] === true, cn('min-h-28 py-3', className))}
      {...props}
    />
  )
}

export function Checkbox({
  label,
  error,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode; error?: ReactNode }) {
  const id = useId()
  const errorId = error ? `${id}-error` : undefined
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={id} className="flex items-start gap-3 text-sm leading-relaxed text-ink">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className="mt-0.5 size-5 shrink-0 accent-[var(--sh-primary)]"
          {...props}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p id={errorId} role="alert" className="pl-8 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
