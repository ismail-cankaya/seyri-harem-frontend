import type { ReactNode } from 'react'
import { Container } from '@/shared/ui'

/** Narrow, centred column for the sign-in family of pages. */
export function AuthShell({
  title,
  lead,
  children,
  footer,
}: {
  title: string
  lead: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <Container className="py-14 md:py-24">
      <div className="mx-auto max-w-md">
        <h1 className="text-display-sm">{title}</h1>
        <p className="mt-3 leading-relaxed text-ink-muted">{lead}</p>
        <div className="mt-8">{children}</div>
        {footer && <div className="mt-8 border-t border-border pt-6 text-sm">{footer}</div>}
      </div>
    </Container>
  )
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="alert" className="rounded-sm bg-danger/10 px-4 py-3 text-sm text-danger">
      {message}
    </p>
  )
}
