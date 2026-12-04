import { useTranslation } from 'react-i18next'
import { Check, Clock } from 'lucide-react'
import { AVAILABLE_PAYMENT_METHODS, type PaymentMethods } from '@/entities/content'
import { Badge } from '@/shared/ui'
import { Panel } from '@/admin/shared/ui'

const METHODS: Array<keyof PaymentMethods> = ['whatsapp', 'bankTransfer', 'online']

/**
 * Payment ways the booking flow offers (ADR-0003). Only WhatsApp works until the bank transfer
 * page and the card gateway land, so the others are listed as "coming soon", not as switches.
 */
export function PaymentMethodsPanel({ methods }: { methods: PaymentMethods }) {
  const { t } = useTranslation('adminSettings')
  return (
    <Panel title={t('payments.title')} bodyClassName="py-1">
      <p className="px-5 pt-3 text-xs text-ink-muted">{t('payments.hint')}</p>
      <ul className="divide-y divide-border">
        {METHODS.map((method) => {
          const on = methods[method] && AVAILABLE_PAYMENT_METHODS.includes(method)
          return (
            <li key={method} className="flex items-start gap-3 px-5 py-3">
              <span
                aria-hidden
                className={
                  on
                    ? 'mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-success/12 text-success'
                    : 'mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-ink/5 text-ink-muted'
                }
              >
                {on ? <Check className="size-3.5" /> : <Clock className="size-3.5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                  {t(`payments.methods.${method}`)}
                  <Badge tone={on ? 'success' : 'neutral'}>
                    {on ? t('payments.on') : t('payments.soon')}
                  </Badge>
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">{t(`payments.notes.${method}`)}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}
