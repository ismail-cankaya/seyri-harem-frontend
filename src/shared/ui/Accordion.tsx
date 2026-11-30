import type { ReactNode } from 'react'
import { Plus } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

export type AccordionItem = {
  id: string
  title: ReactNode
  content: ReactNode
}

/** Native details/summary accordion: keyboard and screen reader support come for free. */
export function Accordion({ items, className }: { items: AccordionItem[]; className?: string }) {
  return (
    <div className={cn('divide-y divide-border border-y border-border', className)}>
      {items.map((item) => (
        <details key={item.id} className="group">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-left text-lg font-medium [&::-webkit-details-marker]:hidden">
            <span>{item.title}</span>
            <Plus
              aria-hidden
              className="mt-1 size-5 shrink-0 text-accent transition-transform duration-200 group-open:rotate-45"
            />
          </summary>
          <div className="max-w-prose pb-6 leading-relaxed text-ink-muted">{item.content}</div>
        </details>
      ))}
    </div>
  )
}
