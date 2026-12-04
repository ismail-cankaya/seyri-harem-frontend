import type { AdminBooking } from '@/entities/api'
import { countGuests } from '@/entities/booking'
import { paymentState } from '@/entities/payment'
import { toCsv } from '@/shared/lib/csv'
import { formatTrMobile } from '@/shared/lib/phone'
import { istanbulDate } from './filter'

type Translate = (key: string) => string

/** Minor units as a plain decimal Excel reads as a number in Turkish locale ("1234,50"). */
const amount = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  useGrouping: false,
})

const COLUMNS = [
  'reference',
  'createdAt',
  'tour',
  'departure',
  'status',
  'payment',
  'contact',
  'phone',
  'email',
  'adults',
  'children',
  'infants',
  'total',
  'paid',
  'balance',
  'currency',
  'source',
] as const

/** The list as the user filtered it, one row per booking; headers and labels in Turkish. */
export function bookingsCsv(bookings: AdminBooking[], t: Translate): string {
  const rows = bookings.map((booking) => {
    const guests = countGuests(booking.rooms)
    return [
      booking.reference,
      istanbulDate(booking.createdAt),
      booking.tour.title,
      booking.tour.startDate,
      t(`domain:bookingStatus.${booking.status}`),
      t(`admin:paymentState.${paymentState(booking)}`),
      booking.contact.fullName,
      booking.contact.phone.startsWith('+90')
        ? formatTrMobile(booking.contact.phone)
        : booking.contact.phone,
      booking.contact.email ?? '',
      guests.adults,
      guests.children,
      guests.infants,
      amount.format(booking.total / 100),
      amount.format(booking.paid / 100),
      amount.format((booking.total - booking.paid) / 100),
      booking.currency,
      t(`admin:source.${booking.source}`),
    ]
  })
  return toCsv([COLUMNS.map((column) => t(`adminBookings:csv.${column}`)), ...rows])
}
