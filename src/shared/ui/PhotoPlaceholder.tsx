import { Camera } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

const ratios = {
  '16/9': 'aspect-video',
  '3/2': 'aspect-[3/2]',
  '4/5': 'aspect-[4/5]',
  '1/1': 'aspect-square',
  fill: 'h-full w-full',
} as const

/**
 * Flat, toned stand-in for a real photograph. The caption says which photo goes here
 * (docs/design/principles.md: real photography only, never generated imagery).
 */
export function PhotoPlaceholder({
  caption,
  ratio = '3/2',
  tone = 'stone',
  className,
}: {
  caption: string
  ratio?: keyof typeof ratios
  tone?: 'stone' | 'green'
  className?: string
}) {
  return (
    <figure
      className={cn(
        'relative m-0 flex items-end overflow-hidden rounded-card',
        ratios[ratio],
        tone === 'stone' ? 'bg-surface text-ink-muted' : 'bg-primary-hover text-on-primary-muted',
        className,
      )}
    >
      <figcaption className="flex items-center gap-2 p-4 text-xs">
        <Camera aria-hidden className="size-4 shrink-0" />
        {caption}
      </figcaption>
    </figure>
  )
}
