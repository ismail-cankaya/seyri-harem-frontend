import { sortActivity } from '@/entities/activity'
import { getAvailability, priceBooking, type Booking } from '@/entities/booking'
import type { Tour } from '@/entities/tour'
import { can, type Permission } from '@/entities/user'
import { ApiError } from '../client'
import type { AdminApiClient, AdminBooking, AdminPayment, TourRef } from '../admin'
import { allBookings, allUsers, expireHolds, findTour, getDb } from './db'

const DELAY_MS = import.meta.env.MODE === 'test' ? 0 : 200

function respond<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), DELAY_MS))
}

function fail(code: ConstructorParameters<typeof ApiError>[0]): Promise<never> {
  return new Promise((_, reject) => setTimeout(() => reject(new ApiError(code)), DELAY_MS))
}

/** Server-side policy check, as Laravel will do per endpoint (ADR-0004). */
function authorize(permission: Permission = 'panel.access'): boolean {
  const user = allUsers().find((candidate) => candidate.id === getDb().sessionUserId)
  return can(user?.role, permission)
}

function guarded<T>(permission: Permission, run: () => T): Promise<T> {
  if (!authorize(permission)) return fail('unauthorized')
  expireHolds()
  try {
    return respond(run())
  } catch (error) {
    return Promise.reject(error)
  }
}

function tourRef(tour: Tour): TourRef {
  const { id, slug, title, startDate, endDate, packageTier, status, currency } = tour
  return { id, slug, title, startDate, endDate, packageTier, status, currency }
}

export function toAdminBooking(booking: Booking): AdminBooking {
  const tour = findTour(booking.tourId)
  if (!tour) throw new ApiError('not_found')
  const { deposit } = priceBooking(tour, booking.rooms, booking.extras)
  return { ...booking, tour: tourRef(tour), deposit }
}

export const mockAdminApi: AdminApiClient = {
  listTours: () =>
    guarded('panel.access', () =>
      getDb().tours.map((tour) => ({
        ...tour,
        availability: getAvailability(
          tour,
          allBookings().filter((booking) => booking.tourId === tour.id),
        ),
      })),
    ),

  listBookings: () =>
    guarded('bookings.manage', () =>
      [...allBookings()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(toAdminBooking),
    ),

  listPayments: () =>
    guarded('payments.record', () => {
      const byReference = new Map(allBookings().map((booking) => [booking.reference, booking]))
      return getDb()
        .payments.map((payment): AdminPayment | null => {
          const booking = byReference.get(payment.bookingReference)
          const tour = booking && findTour(booking.tourId)
          if (!booking || !tour) return null
          return {
            ...payment,
            tourId: tour.id,
            tourTitle: tour.title,
            contactName: booking.contact.fullName,
          }
        })
        .filter((payment): payment is AdminPayment => payment !== null)
        .sort((a, b) => b.paidAt.localeCompare(a.paidAt) || b.id.localeCompare(a.id))
    }),

  listActivity: (limit) =>
    guarded('panel.access', () => {
      const entries = sortActivity(getDb().activity)
      return limit ? entries.slice(0, limit) : entries
    }),
}
