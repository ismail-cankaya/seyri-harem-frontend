import type { ComponentType } from 'react'
import { useTranslation } from 'react-i18next'
import { MessageCircle } from 'lucide-react'
import type { PaymentInstruction } from '@/entities/payment'
import { buttonClasses } from '@/shared/ui'

type InstructionProps<T extends PaymentInstruction['type']> = {
  instruction: Extract<PaymentInstruction, { type: T }>
}

function WhatsAppInstruction({ instruction }: InstructionProps<'whatsapp'>) {
  const { t } = useTranslation('booking')
  const number = instruction.phoneE164.replace(/\D/g, '')
  const href = `https://wa.me/${number}?text=${encodeURIComponent(instruction.message)}`
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-2xl">{t('instruction.whatsapp.title')}</h2>
      <p className="leading-relaxed text-ink-muted">{t('instruction.whatsapp.body')}</p>
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={buttonClasses('whatsapp', 'lg', 'self-start')}
      >
        <MessageCircle aria-hidden className="size-5" />
        {t('instruction.whatsapp.cta')}
      </a>
      <figure className="m-0">
        <figcaption className="text-sm text-ink-muted">
          {t('instruction.whatsapp.preview')}
        </figcaption>
        <pre className="mt-2 rounded-sm bg-surface p-4 font-body text-sm leading-relaxed whitespace-pre-wrap">
          {instruction.message}
        </pre>
      </figure>
    </div>
  )
}

function ComingSoon({ type }: { type: 'bank_transfer' | 'redirect' }) {
  const { t } = useTranslation('booking')
  return (
    <div>
      <h2 className="text-2xl">{t(`instruction.${type}.title`)}</h2>
      <p className="mt-2 text-ink-muted">{t(`instruction.${type}.body`)}</p>
    </div>
  )
}

/**
 * Payment instruction renderers by type (ADR-0003). A new payment method is a new entry here
 * plus a backend `PaymentGateway`; the booking flow does not change.
 */
const registry: { [T in PaymentInstruction['type']]: ComponentType<InstructionProps<T>> } = {
  whatsapp: WhatsAppInstruction,
  bank_transfer: () => <ComingSoon type="bank_transfer" />,
  redirect: () => <ComingSoon type="redirect" />,
}

export function PaymentInstructionView({ instruction }: { instruction: PaymentInstruction }) {
  const View = registry[instruction.type] as ComponentType<{ instruction: PaymentInstruction }>
  return <View instruction={instruction} />
}
