import { useTranslation } from 'react-i18next'
import type { SeatBreakdown } from '@/entities/booking'
import { cn } from '@/shared/lib/cn'

/**
 * One tour's seats as a single bar: paid, deposit and awaiting payment in one green at three
 * strengths (darker = more secure), free seats as the empty track. Segments are separated by a
 * 2px gap; the counts are always written out, so colour is never the only cue.
 */
export function SeatBar({
  breakdown,
  showLegend = true,
  size = 'sm',
  className,
}: {
  breakdown: Pick<SeatBreakdown, 'capacity' | 'paid' | 'deposit' | 'pending' | 'free'>
  showLegend?: boolean
  /** `lg` is the taller bar the calendar draws across a tour's dates. */
  size?: 'sm' | 'lg'
  className?: string
}) {
  const { t } = useTranslation('admin')
  const { capacity, paid, deposit, pending, free } = breakdown
  const segments = [
    { key: 'paid', value: paid, swatch: 'bg-primary' },
    { key: 'deposit', value: deposit, swatch: 'bg-primary/55' },
    { key: 'pending', value: pending, swatch: 'bg-primary/28' },
  ] as const
  const width = (value: number) => `${capacity === 0 ? 0 : (value / capacity) * 100}%`
  const summary = t('seats.summary', { paid, deposit, pending, free, capacity })

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <p className="sr-only">{summary}</p>
      <div
        aria-hidden
        title={summary}
        className={cn(
          'flex w-full gap-0.5 overflow-hidden bg-surface',
          size === 'lg' ? 'h-6 rounded-sm' : 'h-2.5 rounded-full',
        )}
      >
        {segments.map(
          (segment) =>
            segment.value > 0 && (
              <span
                key={segment.key}
                className={cn('h-full', size === 'sm' && 'first:rounded-l-full', segment.swatch)}
                style={{ width: width(segment.value) }}
              />
            ),
        )}
      </div>
      {showLegend && (
        <ul className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-ink-muted tabular">
          {segments.map((segment) => (
            <li key={segment.key} className="flex items-center gap-1.5">
              <span aria-hidden className={cn('size-2 rounded-full', segment.swatch)} />
              {t(`seats.${segment.key}`, { count: segment.value })}
            </li>
          ))}
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full border border-border bg-surface" />
            {t('seats.free', { count: free })}
          </li>
        </ul>
      )}
    </div>
  )
}
