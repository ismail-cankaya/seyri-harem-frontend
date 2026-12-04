import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { AdminLink, type AdminQuery, type AdminRouteKey } from '@/admin/shared/routing'

/** One headline number with its label and a line of context; optionally opens the list behind it. */
export function StatCard({
  label,
  value,
  hint,
  tone = 'neutral',
  to,
  query,
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  tone?: 'neutral' | 'warning' | 'success'
  to?: AdminRouteKey
  query?: AdminQuery
}) {
  const body = (
    <>
      <p className="flex items-center justify-between gap-2 text-sm text-ink-muted">
        {label}
        {to && <ArrowUpRight aria-hidden className="size-4 opacity-60" />}
      </p>
      <p
        className={cn(
          'mt-2 text-[1.75rem] leading-none font-semibold tabular',
          tone === 'warning' && 'text-warning',
          tone === 'success' && 'text-success',
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-2 text-sm text-ink-muted tabular">{hint}</p>}
    </>
  )
  const classes = 'block rounded-card border border-border bg-surface-raised p-5'
  return to ? (
    <AdminLink
      to={to}
      query={query}
      className={cn(classes, 'transition-colors hover:border-ink/40')}
    >
      {body}
    </AdminLink>
  ) : (
    <div className={classes}>{body}</div>
  )
}
