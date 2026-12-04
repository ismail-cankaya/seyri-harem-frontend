import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

/** A titled block on an admin screen (a card with a quiet heading row). */
export function Panel({
  title,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title: string
  actions?: ReactNode
  children: ReactNode
  className?: string
  /** Replaces the default body padding (`px-5 py-4`). */
  bodyClassName?: string
}) {
  return (
    <section className={cn('rounded-card border border-border bg-surface-raised', className)}>
      <div className="flex min-h-12 items-center justify-between gap-3 border-b border-border px-5 py-3">
        <h2 className="text-sm tracking-wide">{title}</h2>
        {actions && <div className="flex items-center gap-2 text-sm">{actions}</div>}
      </div>
      <div className={bodyClassName ?? 'px-5 py-4'}>{children}</div>
    </section>
  )
}
