import { CircleCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { whatsappHref } from '@/shared/config/site'
import { useSiteContact } from '@/shared/config/siteContact'
import { cn } from '@/shared/lib/cn'
import { buttonClasses } from '@/shared/ui'

/** Calm confirmation after a lead form: the request number and a WhatsApp shortcut. */
export function LeadSuccess({ number, className }: { number: string; className?: string }) {
  const contact = useSiteContact()
  const { t } = useTranslation('leads')
  return (
    <output className={cn('block rounded-xl bg-surface p-6', className)}>
      <span className="flex items-center gap-2 font-medium">
        <CircleCheck aria-hidden className="size-5 text-success" />
        {t('success.title')}
      </span>
      <span className="mt-2 block leading-relaxed text-ink-muted">
        {t('success.body', { number, opens: contact.hours.opens, closes: contact.hours.closes })}
      </span>
      <a
        href={whatsappHref(t('success.whatsappMessage', { number }), contact)}
        target="_blank"
        rel="noreferrer"
        className={buttonClasses('whatsapp', 'sm', 'mt-4')}
      >
        {t('success.whatsapp')}
      </a>
    </output>
  )
}
