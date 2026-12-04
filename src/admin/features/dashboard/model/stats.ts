import type { AdminBooking, AdminPayment, TourWithAvailability } from '@/entities/api'
import {
  compareUrgency,
  isActiveBooking,
  isPaymentDue,
  occupancyRate,
  seatBreakdown,
  type SeatBreakdown,
} from '@/entities/booking'
import { isBookable } from '@/entities/tour'
import { monthKey, addMonths, todayISO, type ISODate } from '@/shared/lib/date'
import type { Currency } from '@/shared/lib/money'

/** Bookings still owing money that staff should chase, most urgent first. */
export function pendingWorklist(bookings: AdminBooking[]): AdminBooking[] {
  return bookings.filter(isPaymentDue).sort(compareUrgency)
}

export type TourOccupancy = { tour: TourWithAvailability; seats: SeatBreakdown }

/** Bookable tours, soonest first, with their seats split by payment stage. */
export function upcomingOccupancy(
  tours: TourWithAvailability[],
  bookings: AdminBooking[],
  today: ISODate = todayISO(),
): TourOccupancy[] {
  return tours
    .filter((tour) => isBookable(tour, today))
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .map((tour) => ({
      tour,
      seats: seatBreakdown(
        tour,
        bookings.filter((booking) => booking.tourId === tour.id),
      ),
    }))
}

export type MonthTotal = { month: string; amount: number }

/**
 * Money is never added across currencies: the dashboard reports in the currency most bookings
 * use (every tour is priced in USD today) and leaves the rest to the payments list.
 */
export function reportingCurrency(bookings: Pick<AdminBooking, 'currency'>[]): Currency {
  const counts = new Map<Currency, number>()
  for (const { currency } of bookings) counts.set(currency, (counts.get(currency) ?? 0) + 1)
  let best: Currency = 'USD'
  for (const [currency, count] of counts) if (count > (counts.get(best) ?? 0)) best = currency
  return best
}

/** Money received per month for the last `months` months (oldest first), current month last. */
export function monthlyCollections(
  payments: AdminPayment[],
  currency: Currency,
  months = 12,
  today: ISODate = todayISO(),
): MonthTotal[] {
  const keys = Array.from({ length: months }, (_, i) =>
    monthKey(addMonths(`${monthKey(today)}-01`, i - months + 1)),
  )
  const totals = new Map(keys.map((key) => [key, 0]))
  for (const payment of payments) {
    if (payment.currency !== currency) continue
    const key = monthKey(payment.paidAt)
    if (totals.has(key)) totals.set(key, (totals.get(key) ?? 0) + payment.amount)
  }
  return keys.map((month) => ({ month, amount: totals.get(month) ?? 0 }))
}

export type DashboardStats = {
  currency: Currency
  activeBookings: number
  pendingCount: number
  pendingAmount: number
  collectedThisMonth: number
  paymentsThisMonth: number
  occupancy: number
  seatsTaken: number
  seatCapacity: number
}

/** The headline cards. Every number is derived from the same lists the panel shows. */
export function dashboardStats(
  tours: TourWithAvailability[],
  bookings: AdminBooking[],
  payments: AdminPayment[],
  today: ISODate = todayISO(),
): DashboardStats {
  const currency = reportingCurrency(bookings)
  const worklist = pendingWorklist(bookings)
  const owing = worklist.filter((booking) => booking.currency === currency)
  const thisMonth = payments.filter(
    (payment) => payment.currency === currency && monthKey(payment.paidAt) === monthKey(today),
  )
  const upcoming = upcomingOccupancy(tours, bookings, today)
  const seatCapacity = upcoming.reduce((sum, item) => sum + item.seats.capacity, 0)
  const seatsTaken = upcoming.reduce((sum, item) => sum + item.seats.capacity - item.seats.free, 0)
  return {
    currency,
    activeBookings: bookings.filter(
      (booking) => isActiveBooking(booking) && booking.status !== 'completed',
    ).length,
    pendingCount: worklist.length,
    pendingAmount: owing.reduce((sum, booking) => sum + booking.total - booking.paid, 0),
    collectedThisMonth: thisMonth.reduce((sum, payment) => sum + payment.amount, 0),
    paymentsThisMonth: thisMonth.length,
    occupancy: occupancyRate({ capacity: seatCapacity, free: seatCapacity - seatsTaken }),
    seatsTaken,
    seatCapacity,
  }
}
