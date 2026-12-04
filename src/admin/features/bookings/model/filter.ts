import type { AdminBooking } from '@/entities/api'
import {
  compareUrgency,
  isActiveBooking,
  isPaymentDue,
  type BookingStatus,
} from '@/entities/booking'
import { paymentState, type PaymentState } from '@/entities/payment'
import type { RoomType, Tour } from '@/entities/tour'

export const BOOKING_STATUSES: BookingStatus[] = [
  'pending_payment',
  'deposit_paid',
  'paid',
  'completed',
  'cancelled',
  'expired',
]
export const PAYMENT_STATES: PaymentState[] = ['unpaid', 'partial', 'paid']
export const ROOM_TYPES: RoomType[] = ['quad', 'triple', 'double', 'single']
export const SOURCES: AdminBooking['source'][] = ['web', 'admin']

/** `active` groups the statuses that hold places (ADR-0003). */
export type StatusFilter = BookingStatus | 'active'

/** Every list filter; each one is a query parameter of the same name. */
export type BookingFilter = {
  q?: string
  tour?: string
  status?: StatusFilter
  payment?: PaymentState
  room?: RoomType
  source?: AdminBooking['source']
  /** Creation date, inclusive, Istanbul calendar days. */
  from?: string
  to?: string
  /** `due`: the payment worklist, most urgent first. */
  view?: 'due'
}

export const FILTER_KEYS = [
  'q',
  'tour',
  'status',
  'payment',
  'room',
  'source',
  'from',
  'to',
  'view',
] as const satisfies ReadonlyArray<keyof BookingFilter>

const DATE = /^\d{4}-\d{2}-\d{2}$/

function oneOf<T extends string>(value: string | null, allowed: readonly T[]): T | undefined {
  return value !== null && (allowed as readonly string[]).includes(value) ? (value as T) : undefined
}

/** Reads the filter from the URL, dropping anything it does not recognise. */
export function parseBookingFilter(params: URLSearchParams): BookingFilter {
  const text = (name: string) => params.get(name)?.trim() || undefined
  const date = (name: string) => {
    const value = params.get(name)
    return value && DATE.test(value) ? value : undefined
  }
  return {
    q: text('q'),
    tour: text('tour'),
    status: oneOf<StatusFilter>(params.get('status'), [...BOOKING_STATUSES, 'active']),
    payment: oneOf(params.get('payment'), PAYMENT_STATES),
    room: oneOf(params.get('room'), ROOM_TYPES),
    source: oneOf(params.get('source'), SOURCES),
    from: date('from'),
    to: date('to'),
    view: oneOf(params.get('view'), ['due'] as const),
  }
}

export function activeFilterCount(filter: BookingFilter): number {
  return FILTER_KEYS.filter((key) => filter[key] !== undefined).length
}

const istanbulDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Istanbul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/** Calendar day in Istanbul of an ISO timestamp: what staff mean by "created on". */
export function istanbulDate(timestamp: string): string {
  return istanbulDay.format(new Date(timestamp))
}

const fold = (value: string) => value.toLocaleLowerCase('tr-TR').normalize('NFC')

/** Digits of a phone query without the 0 / +90 trunk prefixes, so any spelling matches. */
function phoneDigits(value: string): string {
  let digits = value.replace(/\D/g, '')
  if (digits.startsWith('90') && digits.length > 10) digits = digits.slice(2)
  if (digits.startsWith('0')) digits = digits.slice(1)
  return digits
}

/** Reference, contact or passenger name, or phone (3+ digits, any spelling). */
export function matchesSearch(booking: AdminBooking, query: string): boolean {
  const q = fold(query.trim())
  if (!q) return true
  if (fold(booking.reference).includes(q.replace(/\s/g, ''))) return true
  if (fold(booking.contact.fullName).includes(q)) return true
  if (
    booking.passengers.some((passenger) =>
      fold(`${passenger.firstName} ${passenger.lastName}`).includes(q),
    )
  ) {
    return true
  }
  const digits = phoneDigits(query)
  return digits.length >= 3 && phoneDigits(booking.contact.phone).includes(digits)
}

/** Room id → room type for every tour, so a booking's rooms can be filtered by type. */
export type RoomTypeIndex = Map<string, RoomType>

export function roomTypeIndex(tours: Array<Pick<Tour, 'id' | 'rooms'>>): RoomTypeIndex {
  return new Map(
    tours.flatMap((tour) => tour.rooms.map((room) => [`${tour.id}:${room.id}`, room.roomType])),
  )
}

export function filterBookings(
  bookings: AdminBooking[],
  filter: BookingFilter,
  roomTypes: RoomTypeIndex = new Map(),
): AdminBooking[] {
  const result = bookings.filter((booking) => {
    if (filter.view === 'due' && !isPaymentDue(booking)) return false
    if (filter.tour && booking.tourId !== filter.tour) return false
    if (filter.status === 'active') {
      if (!isActiveBooking(booking) || booking.status === 'completed') return false
    } else if (filter.status && booking.status !== filter.status) return false
    if (filter.payment && paymentState(booking) !== filter.payment) return false
    if (filter.room) {
      const types = booking.rooms.map((room) => roomTypes.get(`${booking.tourId}:${room.roomId}`))
      if (!types.includes(filter.room)) return false
    }
    if (filter.source && booking.source !== filter.source) return false
    if (filter.from || filter.to) {
      const day = istanbulDate(booking.createdAt)
      if (filter.from && day < filter.from) return false
      if (filter.to && day > filter.to) return false
    }
    return filter.q ? matchesSearch(booking, filter.q) : true
  })
  return filter.view === 'due' ? result.sort(compareUrgency) : result
}
