import type { Booking } from '@/entities/booking'
import type { User } from './model'

/**
 * Someone who booked: a member (has an account) or a guest booking owner, grouped by phone
 * number (ADR-0003: guests are recognised by phone and linked when they sign up).
 */
export type Customer = {
  id: string
  kind: 'member' | 'guest'
  fullName: string
  phone: string
  email?: string
  bookingReferences: string[]
  bookingCount: number
  /** Sum of payments received across all bookings, minor units (one currency in the draft). */
  totalPaid: number
  lastBookingAt: string | null
}

/** Last ten digits: 0532…, +90532… and 532… are the same number. */
export function phoneKey(phone: string): string {
  return phone.replace(/\D/g, '').slice(-10)
}

export function guestCustomerId(phone: string): string {
  return `g-${phoneKey(phone)}`
}

/** Members first by name, then guests; each with their booking history totals. */
export function buildCustomers(
  users: Array<Pick<User, 'id' | 'fullName' | 'phone' | 'email' | 'role'>>,
  bookings: Array<Pick<Booking, 'reference' | 'userId' | 'contact' | 'paid' | 'createdAt'>>,
): Customer[] {
  const byId = new Map<string, Customer>()
  for (const user of users) {
    if (user.role !== 'customer') continue
    byId.set(user.id, {
      id: user.id,
      kind: 'member',
      fullName: user.fullName,
      phone: user.phone,
      email: user.email,
      bookingReferences: [],
      bookingCount: 0,
      totalPaid: 0,
      lastBookingAt: null,
    })
  }
  for (const booking of bookings) {
    const member = booking.userId ? byId.get(booking.userId) : undefined
    const id = member?.id ?? guestCustomerId(booking.contact.phone)
    const customer =
      member ??
      byId.get(id) ??
      ({
        id,
        kind: 'guest',
        fullName: booking.contact.fullName,
        phone: booking.contact.phone,
        email: booking.contact.email,
        bookingReferences: [],
        bookingCount: 0,
        totalPaid: 0,
        lastBookingAt: null,
      } satisfies Customer)
    customer.bookingReferences.push(booking.reference)
    customer.bookingCount += 1
    customer.totalPaid += booking.paid
    if (!customer.lastBookingAt || booking.createdAt > customer.lastBookingAt) {
      customer.lastBookingAt = booking.createdAt
    }
    byId.set(id, customer)
  }
  return [...byId.values()].sort(
    (a, b) =>
      (a.kind === b.kind ? 0 : a.kind === 'member' ? -1 : 1) ||
      a.fullName.localeCompare(b.fullName, 'tr'),
  )
}
