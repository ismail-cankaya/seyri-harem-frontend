import type { Activity } from '@/entities/activity'
import type {
  Booking,
  BookingStatus,
  PriceBreakdown,
  RoomingAssignments,
  SeatBreakdown,
  SoldInventory,
} from '@/entities/booking'
import type {
  AnnouncementInput,
  Faq,
  FaqInput,
  Guide,
  GuideInput,
  SettingsInput,
  SiteSettings,
  Testimonial,
  TestimonialInput,
} from '@/entities/content'
import type { Payment, PaymentMethod } from '@/entities/payment'
import type { ISODate } from '@/shared/lib/date'
import type { Currency } from '@/shared/lib/money'
import type { Hotel, Tour, TourStatus } from '@/entities/tour'
import type { User } from '@/entities/user'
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
 * A tour as staff save it. Hotels are picked from the catalog by id; new room types and extras
 * come without an id and get one from the server. Status changes go through `setTourStatus`.
 */
export type TourInput = Omit<Tour, 'id' | 'status' | 'hotels' | 'rooms' | 'extras'> & {
  hotelIds: string[]
  rooms: Array<Omit<Tour['rooms'][number], 'id'> & { id?: string }>
  extras: Array<Omit<Tour['extras'][number], 'id'> & { id?: string }>
}

/** One tour for its edit screen: live availability and the sold floor of its inventory. */
export type AdminTourDetail = {
  tour: TourWithAvailability
  sold: SoldInventory
  seats: Omit<SeatBreakdown, 'availability'>
  /** Bookings that hold places (pending, deposit, paid). */
  activeBookings: number
}

/** Everyone travelling on a tour: its active bookings with passengers and the rooming. */
export type AdminTourRoster = {
  tour: Tour
  /** Active bookings (pending, deposit, paid, completed), oldest first. */
  bookings: AdminBooking[]
  /** Shared guests placed by staff: guest key → room key (`rooming.ts`). */
  assignments: RoomingAssignments
}

/** A file staff exported, for the activity log (ADR-0003: exports are logged). */
export type ExportRecord = {
  kind: 'bookings_csv' | 'payments_csv' | 'manifest_xlsx' | 'rooming_xlsx'
  tourId?: string
  rows: number
}

/**
 * Someone who booked: a member (site account) or a guest who booked without one. Guests are
 * grouped by phone number, the contact every booking requires (ADR-0004).
 */
export type AdminCustomer = {
  /** `m-<userId>` for members, `g-<phone digits>` for guests. */
  id: string
  kind: 'member' | 'guest'
  fullName: string
  phone: string
  email: string | null
  bookingCount: number
  /** Bookings that hold places (pending, deposit, paid). */
  activeBookings: number
  /** Money received per currency, largest first; currencies are never added together. */
  paid: Array<{ currency: Currency; amount: number }>
  /** Last booking's creation time. */
  lastBookingAt: string | null
}

export type AdminCustomerDetail = {
  customer: AdminCustomer
  /** Newest first. */
  bookings: AdminBooking[]
  /** Newest first. */
  payments: AdminPayment[]
}

/** Someone who can sign in to the panel. */
export type PanelUser = Pick<User, 'id' | 'fullName' | 'email' | 'phone'> & {
  role: 'staff' | 'admin'
  /** Invited and has not set a password yet. */
  invited: boolean
}

export type InvitePanelUserInput = Pick<PanelUser, 'fullName' | 'email' | 'phone' | 'role'>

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
  /** Hotels the company works with, for the tour form. */
  listHotels(): Promise<Hotel[]>
  getTour(id: string): Promise<AdminTourDetail>
  /** A new tour starts as a draft. */
  createTour(input: TourInput): Promise<AdminTourDetail>
  /** Refused with `below_sold` when the edit drops under what is sold (`inventoryIssues`). */
  updateTour(id: string, input: TourInput): Promise<AdminTourDetail>
  /** Only `tourStatusTargets` moves. */
  setTourStatus(id: string, status: TourStatus): Promise<AdminTourDetail>
  getRoster(tourId: string): Promise<AdminTourRoster>
  /** Moves a shared guest into a room (`null`: back to the waiting list); `moveError` rules. */
  assignRoom(tourId: string, guestKey: string, roomKey: string | null): Promise<AdminTourRoster>
  /** Places every waiting shared guest (`autoPlace`). */
  autoPlaceRooming(tourId: string): Promise<AdminTourRoster>
  logExport(record: ExportRecord): Promise<void>
  /** Members and guest bookers, most recent booking first. */
  listCustomers(): Promise<AdminCustomer[]>
  getCustomer(id: string): Promise<AdminCustomerDetail>

  /*
   * Site content (content.manage). The panel reads it through the visitor endpoints, so it sees
   * exactly what the site shows; each write answers with the whole updated list.
   */
  /** Creates a question (no `id`) or replaces one. */
  saveFaq(input: FaqInput, id?: string): Promise<Faq[]>
  deleteFaq(id: string): Promise<Faq[]>
  /** One place up or down within its category. */
  moveFaq(id: string, direction: 'up' | 'down'): Promise<Faq[]>
  /** Creates a guide (no `slug` argument) or replaces one; the slug never changes. */
  saveGuide(input: GuideInput, slug?: string): Promise<Guide[]>
  deleteGuide(slug: string): Promise<Guide[]>
  saveTestimonial(input: TestimonialInput, id?: string): Promise<Testimonial[]>
  deleteTestimonial(id: string): Promise<Testimonial[]>
  /** `null` takes the strip down. A changed strip gets a new id, so it shows to everyone again. */
  updateAnnouncement(input: AnnouncementInput | null): Promise<SiteSettings>

  /** settings.manage. A shorter or longer hold applies to bookings made from now on. */
  updateSettings(input: SettingsInput): Promise<SiteSettings>

  /** users.manage: staff and admins, admins first. */
  listPanelUsers(): Promise<PanelUser[]>
  /** Adds an account; the backend e-mails the invitation to set a password. */
  invitePanelUser(input: InvitePanelUserInput): Promise<PanelUser[]>
  /**
   * Changes a role, or takes panel access away (`null`: the account stays as a customer). Nobody
   * changes their own role, and the last admin keeps theirs.
   */
  setPanelUserRole(id: string, role: PanelUser['role'] | null): Promise<PanelUser[]>
}
