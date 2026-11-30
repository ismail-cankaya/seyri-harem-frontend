import { useTranslation } from 'react-i18next'
import { Container } from '@/shared/ui'

export function AccountBookingPage() {
  const { t } = useTranslation()
  return (
    <Container className="py-16 md:py-24">
      <h1 className="text-display-sm md:text-display-md">{t('pages.accountBooking')}</h1>
      <p className="mt-4 max-w-prose text-ink-muted">{t('draft.pageInProgress')}</p>
    </Container>
  )
}
