import type { ElementType, ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

export function Container({
  as: Tag = 'div',
  className,
  children,
}: {
  as?: ElementType
  className?: string
  children: ReactNode
}) {
  return <Tag className={cn('mx-auto w-full max-w-7xl px-4 md:px-8', className)}>{children}</Tag>
}
