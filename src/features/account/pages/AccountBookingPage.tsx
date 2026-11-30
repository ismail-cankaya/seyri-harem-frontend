import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { ChevronLeft } from 'lucide-react'
import { useMyBookingQuery } from '@/entities/api'
import { BookingDetail } from '@/features/booking'
import { LocalizedLink } from '@/shared/routing'
import { Container, NotFound } from '@/shared/ui'

export function AccountBookingPage() {
  const { t } = useTranslation(['account', 'common'])
  const { reference = '' } = useParams()
  const { data: view, isPending, isError } = useMyBookingQuery(reference)

  if (isError) return <NotFound />

  return (
    <Container className="py-12 md:py-16">
      <LocalizedLink
        to="account"
        className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink"
      >
        <ChevronLeft aria-hidden className="size-4" />
        {t('back')}
      </LocalizedLink>
      <h1 className="mt-4 text-display-sm">{t('common:pages.accountBooking')}</h1>
      <div className="mt-8">
        {isPending || !view ? (
          <div aria-busy="true" className="h-96 animate-pulse rounded-xl bg-surface" />
        ) : (
          <BookingDetail view={view} />
        )}
      </div>
    </Container>
  )
}
