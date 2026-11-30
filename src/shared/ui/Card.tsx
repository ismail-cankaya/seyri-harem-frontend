import type { ElementType, ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

export function Card({
  as: Tag = 'div',
  featured = false,
  className,
  children,
}: {
  as?: ElementType
  featured?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <Tag
      className={cn(
        'rounded-card bg-surface-raised p-6 md:p-8',
        featured ? 'shadow-featured' : 'border border-border',
        className,
      )}
    >
      {children}
    </Tag>
  )
}
