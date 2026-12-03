import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown } from 'lucide-react'
import { CallbackForm } from '@/entities/lead'
import { cn } from '@/shared/lib/cn'

/** Under the booking panel: undecided visitors leave a number and we call about this tour. */
export function QuoteRequest({ tourSlug, className }: { tourSlug: string; className?: string }) {
  const { t } = useTranslation('tourDetail')
  const [open, setOpen] = useState(false)
  const panelId = useId()

  return (
    <section className={cn('rounded-xl border border-border p-6', className)}>
      <h2 className="font-body text-lg font-medium tracking-normal normal-case">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className="flex w-full items-center justify-between gap-4 text-left"
        >
          {t('quote.title')}
          <ChevronDown
            aria-hidden
            className={cn('size-5 shrink-0 transition-transform', open && 'rotate-180')}
          />
        </button>
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t('quote.lead')}</p>
      <div id={panelId} hidden={!open}>
        {open && <CallbackForm tour={{ slug: tourSlug }} className="mt-5" />}
      </div>
    </section>
  )
}
