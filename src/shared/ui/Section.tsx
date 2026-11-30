import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { Container } from './Container'

export type SectionTone = 'default' | 'surface' | 'primary'

const tones: Record<SectionTone, string> = {
  default: 'bg-bg text-ink',
  surface: 'bg-surface text-ink',
  primary: 'bg-primary text-on-primary',
}

/**
 * A page section with an optional heading block. Headings are plain: no eyebrow labels
 * (see docs/design/principles.md).
 */
export function Section({
  id,
  title,
  intro,
  actions,
  tone = 'default',
  headingLevel = 2,
  className,
  children,
}: {
  id?: string
  title?: ReactNode
  intro?: ReactNode
  actions?: ReactNode
  tone?: SectionTone
  headingLevel?: 2 | 3
  className?: string
  children: ReactNode
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const headingId = id ? `${id}-title` : undefined

  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={cn('py-16 md:py-28', tones[tone], className)}
    >
      <Container>
        {(title || intro || actions) && (
          <div className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              {title && (
                <Heading id={headingId} className="text-display-sm md:text-display-md">
                  {title}
                </Heading>
              )}
              {intro && (
                <p
                  className={cn(
                    'mt-4 text-lg leading-relaxed',
                    tone === 'primary' ? 'text-on-primary-muted' : 'text-ink-muted',
                  )}
                >
                  {intro}
                </p>
              )}
            </div>
            {actions && <div className="shrink-0">{actions}</div>}
          </div>
        )}
        {children}
      </Container>
    </section>
  )
}
