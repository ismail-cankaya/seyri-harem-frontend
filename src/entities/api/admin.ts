import type { Activity } from '@/entities/activity'
import type { Booking, BookingStatus, PriceBreakdown } from '@/entities/booking'
import type { Payment, PaymentMethod } from '@/entities/payment'
import type { ISODate } from '@/shared/lib/date'
import type { Tour } from '@/entities/tour'
import type { CreateBookingInput, TourWithAvailability } from './client'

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

/** One booking with everything its detail screen shows. */
export type AdminBookingDetail = {
  booking: AdminBooking
  /** The full tour: room and extra names, prices, payment plan. */
  tour: Tour
  price: PriceBreakdown
  /** Oldest first. */
  payments: Payment[]
  /** Newest first. */
  activity: Activity[]
}

/** A payment staff received outside the site (ADR-0003 manual payments). */
export type RecordPaymentInput = {
  /** Minor units, at most the open balance. */
  amount: number
  method: PaymentMethod
  paidAt: ISODate
  note?: string
  /** Name of the receipt file; the file itself is stored once the API exists. */
  receiptName?: string
}

/** A booking staff take over the phone (source `admin`). */
export type AdminCreateBookingInput = Omit<CreateBookingInput, 'createAccount'> & {
  /** Fixed discount in minor units, taken off the total. */
  discount?: number
  /** Internal note, written to the booking's log. */
  note?: string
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
  getBooking(reference: string): Promise<AdminBookingDetail>
  /** Adds the payment and moves the status by the amount now paid (deposit → paid). */
  recordPayment(reference: string, input: RecordPaymentInput): Promise<AdminBookingDetail>
  /** Only ADR-0003 transitions; a lapsed hold comes back only if its places are still free. */
  changeStatus(reference: string, to: BookingStatus, reason?: string): Promise<AdminBookingDetail>
  /** Pushes an unpaid hold this many hours past now (or past its current end, if later). */
  extendHold(reference: string, hours: number): Promise<AdminBookingDetail>
  addNote(reference: string, text: string): Promise<AdminBookingDetail>
  /** Same availability rule as the site (ADR-0005); the hold starts like a web booking's. */
  createBooking(input: AdminCreateBookingInput): Promise<AdminBookingDetail>
}
