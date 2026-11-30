import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useLogoutMutation, useMyBookingsQuery, useSessionQuery } from '@/entities/api'
import { formatDateRange } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { LocalizedLink, useLocalizedHref } from '@/shared/routing'
import { Badge, Button, buttonClasses, Container } from '@/shared/ui'

export function AccountPage() {
  const { t } = useTranslation(['account', 'domain', 'common'])
  const { data: user } = useSessionQuery()
  const { data: bookings, isPending } = useMyBookingsQuery()
  const logout = useLogoutMutation()
  const navigate = useNavigate()
  const localizedHref = useLocalizedHref()

  return (
    <Container className="py-12 md:py-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-display-sm md:text-display-md">{t('common:pages.account')}</h1>
          {user && (
            <p className="mt-2 text-lg text-ink-muted">{t('hello', { name: user.fullName })}</p>
          )}
        </div>
        <div className="flex gap-2">
          <LocalizedLink to="accountProfile" className={buttonClasses('outline', 'md')}>
            {t('profile')}
          </LocalizedLink>
          <Button
            variant="ghost"
            onClick={() =>
              logout.mutate(undefined, { onSuccess: () => void navigate(localizedHref('home')) })
            }
          >
            {t('logout')}
          </Button>
        </div>
      </div>

      <section aria-labelledby="my-bookings" className="mt-12">
        <h2 id="my-bookings" className="text-3xl">
          {t('bookings')}
        </h2>
        {isPending ? (
          <div aria-busy="true" className="mt-6 h-40 animate-pulse rounded-xl bg-surface" />
        ) : !bookings || bookings.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-border p-10">
            <p>{t('empty')}</p>
            <LocalizedLink to="tours" className={buttonClasses('primary', 'md', 'mt-4')}>
              {t('toTours')}
            </LocalizedLink>
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-border border-y border-border">
            {bookings.map(({ booking, tour }) => (
              <li
                key={booking.reference}
                className="grid gap-3 py-5 md:grid-cols-[10rem_1fr_auto_auto] md:items-center md:gap-6"
              >
                <p className="font-display text-xl tabular">{booking.reference}</p>
                <div>
                  <p>{tour.title}</p>
                  <p className="text-sm text-ink-muted tabular">
                    {formatDateRange(tour.startDate, tour.endDate)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge>{t(`domain:bookingStatus.${booking.status}`)}</Badge>
                  <span className="tabular">{formatMoney(booking.total, booking.currency)}</span>
                </div>
                <LocalizedLink
                  to="accountBooking"
                  params={{ reference: booking.reference }}
                  className={buttonClasses('outline', 'sm')}
                >
                  {t('details')}
                </LocalizedLink>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Container>
  )
}
