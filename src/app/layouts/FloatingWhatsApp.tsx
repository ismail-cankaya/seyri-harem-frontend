import { useTranslation } from 'react-i18next'
import { MessageCircle } from 'lucide-react'
import { whatsappHref } from '@/shared/config/site'
import { useSiteContact } from '@/shared/config/siteContact'

export function FloatingWhatsApp() {
  const contact = useSiteContact()
  const { t } = useTranslation()
  return (
    <a
      href={whatsappHref(t('whatsapp.defaultMessage'), contact)}
      target="_blank"
      rel="noreferrer"
      aria-label={t('whatsapp.floating')}
      className="fixed right-4 bottom-4 z-40 flex h-13 items-center gap-2 rounded-full bg-whatsapp px-4 font-medium text-white shadow-card hover:brightness-95 md:right-6 md:bottom-6 print:hidden max-md:[body:has(#consent-bar)_&]:hidden [body:has(#site-menu)_&]:hidden max-lg:[body:has([data-bottom-bar])_&]:bottom-24"
    >
      <MessageCircle aria-hidden className="size-5" />
      <span className="hidden sm:inline">{t('whatsapp.floating')}</span>
    </a>
  )
}
