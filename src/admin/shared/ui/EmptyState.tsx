import type { ReactNode } from 'react'
import { Inbox, type LucideIcon } from 'lucide-react'

/** What an empty list means and, where there is one, the next thing to do. */
export function EmptyState({
  title,
  body,
  action,
  icon: Icon = Inbox,
}: {
  title: string
  body?: ReactNode
  action?: ReactNode
  icon?: LucideIcon
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
      <Icon aria-hidden className="size-8 text-ink-muted" strokeWidth={1.5} />
      <p className="font-medium">{title}</p>
      {body && <div className="max-w-sm text-sm text-ink-muted">{body}</div>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  )
}
