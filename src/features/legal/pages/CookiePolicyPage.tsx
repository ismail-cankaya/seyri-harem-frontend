import { useTranslation } from 'react-i18next'
import { consentStore } from '@/shared/lib/consent'
import { Button } from '@/shared/ui'
import { LegalDocument } from '../ui/LegalDocument'

export function CookiePolicyPage() {
  const { t } = useTranslation('pages')
  return (
    <LegalDocument
      doc="cookiePolicy"
      actions={
        <Button variant="outline" onClick={() => consentStore.reopen()}>
          {t('legal.changeCookies')}
        </Button>
      }
    />
  )
}
