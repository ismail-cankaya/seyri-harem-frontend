import type { Activity } from '@/entities/activity'
import type { Booking } from '@/entities/booking'
import type { Payment } from '@/entities/payment'
import type { Tour } from '@/entities/tour'
import type { TourWithAvailability } from './client'

/** The tour fields a list row needs. */
export type TourRef = Pick<
  Tour,
  'id' | 'slug' | 'title' | 'startDate' | 'endDate' | 'packageTier' | 'status' | 'currency'
>

/** A booking as the panel lists it: with its tour and the deposit it owes (ADR-0003). */
export type AdminBooking = Booking & { tour: TourRef; deposit: number }

export type AdminPayment = Payment & {
  tourId: string
  tourTitle: string
  contactName: string
}

/**
 * Panel contract, separate from the visitor `ApiClient` so the site never loads it. Every call
 * needs a staff session; the server authorises each one by role (ADR-0004).
 */
export type AdminApiClient = {
  /** Every tour, drafts and departed ones included, with live availability. */
  listTours(): Promise<TourWithAvailability[]>
  listBookings(): Promise<AdminBooking[]>
  listPayments(): Promise<AdminPayment[]>
  /** Newest first. */
  listActivity(limit?: number): Promise<Activity[]>
}
