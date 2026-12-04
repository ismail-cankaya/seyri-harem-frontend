import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { presetRange, type DateRange, type DateRangePreset } from './dateRange'

const PRESETS: DateRangePreset[] = ['thisMonth', 'lastMonth', 'last30', 'thisYear']

/**
 * Two native date inputs (keyboard and screen-reader friendly, the OS picker on phones) plus
 * common ranges. An end before the start is pulled up to the start.
 */
export function DateRangePicker({
  label,
  value,
  onChange,
  showPresets = true,
  className,
}: {
  label: string
  value: DateRange
  onChange: (range: DateRange) => void
  /** Off where the screen already offers the periods (payments tabs). */
  showPresets?: boolean
  className?: string
}) {
  const { t } = useTranslation('admin')
  const id = useId()
  const input =
    'h-9 min-w-0 flex-1 rounded-sm border border-border bg-surface-raised px-2 text-sm text-ink focus:border-ink focus:outline-none'

  const setFrom = (from: string) => {
    const next = { ...value, from: from || undefined }
    if (next.from && next.to && next.to < next.from) next.to = next.from
    onChange(next)
  }
  const setTo = (to: string) => {
    const next = { ...value, to: to || undefined }
    if (next.from && next.to && next.to < next.from) next.from = next.to
    onChange(next)
  }

  return (
    <fieldset className={cn('flex min-w-0 flex-col gap-1', className)}>
      <legend className="mb-1 text-xs font-medium text-ink-muted">{label}</legend>
      <div className="flex items-center gap-1.5">
        <label htmlFor={`${id}-from`} className="sr-only">
          {t('dateRange.from')}
        </label>
        <input
          id={`${id}-from`}
          type="date"
          value={value.from ?? ''}
          onChange={(event) => setFrom(event.target.value)}
          className={input}
        />
        <span aria-hidden className="text-ink-muted">
          –
        </span>
        <label htmlFor={`${id}-to`} className="sr-only">
          {t('dateRange.to')}
        </label>
        <input
          id={`${id}-to`}
          type="date"
          value={value.to ?? ''}
          min={value.from}
          onChange={(event) => setTo(event.target.value)}
          className={input}
        />
      </div>
      {showPresets && (
        <div className="mt-1 flex flex-wrap gap-1">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(presetRange(preset))}
              className="rounded-full px-2 py-0.5 text-xs text-ink-muted hover:bg-ink/5 hover:text-ink"
            >
              {t(`dateRange.presets.${preset}`)}
            </button>
          ))}
        </div>
      )}
    </fieldset>
  )
}
