import { useTranslation } from 'react-i18next'
import { MessageCircle, Phone } from 'lucide-react'
import type { AdminBookingDetail } from '@/entities/api'
import { telHrefTo, whatsappHrefTo } from '@/shared/config/site'
import { formatDateRange } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { formatDateTime, formatPhone } from '@/admin/shared/lib'
import { AdminLink } from '@/admin/shared/routing'
import { Panel, Popover } from '@/admin/shared/ui'

type Template = 'reminder' | 'received' | 'confirmed'

/** Ready-made WhatsApp messages; only the ones that fit the booking's state are offered. */
function useTemplates(detail: AdminBookingDetail) {
  const { t } = useTranslation('adminBookings')
  const { booking, payments } = detail
  const money = (amount: number) => formatMoney(amount, booking.currency)
  const firstName = booking.contact.fullName.split(' ')[0]
  const base = {
    name: firstName,
    reference: booking.reference,
    tour: booking.tour.title,
    dates: formatDateRange(booking.tour.startDate, booking.tour.endDate),
  }
  const balance = booking.total - booking.paid
  const last = payments.at(-1)
  const list: Array<{ key: Template; text: string }> = []
  if (balance > 0 && (booking.status === 'pending_payment' || booking.status === 'deposit_paid')) {
    const due = booking.status === 'pending_payment' ? booking.deposit - booking.paid : balance
    list.push({
      key: 'reminder',
      text: t(
        booking.holdExpiresAt && booking.status === 'pending_payment'
          ? 'whatsapp.messages.reminderHold'
          : 'whatsapp.messages.reminder',
        {
          ...base,
          amount: money(Math.max(due, 0) || balance),
          until: booking.holdExpiresAt ? formatDateTime(booking.holdExpiresAt) : '',
        },
      ),
    })
  }
  if (last) {
    list.push({
      key: 'received',
      text: t('whatsapp.messages.received', {
        ...base,
        amount: money(last.amount),
        balance: money(balance),
      }),
    })
  }
  if (booking.status === 'paid') {
    list.push({ key: 'confirmed', text: t('whatsapp.messages.confirmed', base) })
  }
  return list
}

/** Who to call, with one-tap phone and templated WhatsApp, and the tour this booking is for. */
export function ContactPanel({ detail }: { detail: AdminBookingDetail }) {
  const { t } = useTranslation(['adminBookings', 'admin'])
  const { booking } = detail
  const { contact } = booking
  const templates = useTemplates(detail)
  const action =
    'inline-flex h-9 items-center gap-2 rounded-full border border-border px-3.5 text-sm font-medium hover:bg-ink/5'

  return (
    <Panel title={t('contact.title')}>
      <p className="font-medium">{contact.fullName}</p>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        <dt className="text-ink-muted">{t('contact.phone')}</dt>
        <dd className="tabular">{formatPhone(contact.phone)}</dd>
        {contact.email && (
          <>
            <dt className="text-ink-muted">{t('contact.email')}</dt>
            <dd className="min-w-0 break-words">{contact.email}</dd>
          </>
        )}
        <dt className="text-ink-muted">{t('contact.account')}</dt>
        <dd>{booking.userId ? t('contact.member') : t('contact.guest')}</dd>
        <dt className="text-ink-muted">{t('contact.source')}</dt>
        <dd>{t(`admin:source.${booking.source}`)}</dd>
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={telHrefTo(contact.phone)} className={action}>
          <Phone aria-hidden className="size-4" />
          {t('contact.call')}
        </a>
        <Popover
          label={t('whatsapp.label')}
          align="left"
          trigger={
            <>
              <MessageCircle aria-hidden className="size-4" />
              {t('whatsapp.button')}
            </>
          }
        >
          {(close) => (
            <ul className="flex w-72 flex-col">
              {templates.map((template) => (
                <li key={template.key}>
                  <a
                    href={whatsappHrefTo(contact.phone, template.text)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={close}
                    className="block rounded-sm px-2 py-2 hover:bg-ink/5"
                  >
                    <span className="block text-sm font-medium">
                      {t(`whatsapp.templates.${template.key}`)}
                    </span>
                    <span className="line-clamp-2 text-xs text-ink-muted">{template.text}</span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={whatsappHrefTo(contact.phone)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={close}
                  className="block rounded-sm px-2 py-2 text-sm hover:bg-ink/5"
                >
                  {t('whatsapp.templates.blank')}
                </a>
              </li>
            </ul>
          )}
        </Popover>
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <p className="text-xs text-ink-muted">{t('contact.tour')}</p>
        <p className="mt-0.5 font-medium">{booking.tour.title}</p>
        <p className="text-sm text-ink-muted tabular">
          {formatDateRange(booking.tour.startDate, booking.tour.endDate)}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <AdminLink
            to="manifest"
            params={{ id: booking.tourId }}
            className="underline underline-offset-4"
          >
            {t('contact.manifest')}
          </AdminLink>
          <AdminLink
            to="rooming"
            params={{ id: booking.tourId }}
            className="underline underline-offset-4"
          >
            {t('contact.rooming')}
          </AdminLink>
          <AdminLink
            to="bookings"
            query={{ tour: booking.tourId }}
            className="underline underline-offset-4"
          >
            {t('contact.tourBookings')}
          </AdminLink>
        </div>
      </div>
    </Panel>
  )
}
