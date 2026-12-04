import type {
  Booking,
  BookingContact,
  ExtraSelection,
  PriceBreakdown,
  RoomAllocation,
  TourAvailability,
} from '@/entities/booking'
import type {
  Faq,
  GalleryAlbum,
  Guide,
  PackageInfo,
  SiteSettings,
  TeamMember,
  Testimonial,
} from '@/entities/content'
import type { Lead, LeadInput } from '@/entities/lead'
import type { Passenger } from '@/entities/passenger'
import type { PaymentInstruction } from '@/entities/payment'
import type { Tour } from '@/entities/tour'
import type { User } from '@/entities/user'

export type TourWithAvailability = Tour & { availability: TourAvailability }

/** A booking as the guest sees it: with its tour, price breakdown and payment instruction. */
export type BookingView = {
  booking: Booking
  tour: Tour
  price: PriceBreakdown
  instruction: PaymentInstruction
}

export type CreateBookingInput = {
  tourId: string
  rooms: RoomAllocation[]
  extras: ExtraSelection[]
  passengers: Passenger[]
  contact: BookingContact
  /** Creates an account with the contact's e-mail and signs the guest in. */
  createAccount?: { password: string }
}

export type RegisterInput = {
  fullName: string
  email: string
  phone: string
  password: string
}

export type ApiErrorCode =
  | 'not_found'
  | 'unavailable'
  | 'validation'
  | 'invalid_credentials'
  | 'email_taken'
  | 'unauthorized'
  | 'slug_taken'
  | 'below_sold'
  /** A rule about panel accounts: your own role, the last admin. */
  | 'forbidden'

export class ApiError extends Error {
  readonly code: ApiErrorCode

  constructor(code: ApiErrorCode, message?: string) {
    super(message ?? code)
    this.name = 'ApiError'
    this.code = code
  }
}

/**
 * The data contract the UI depends on. `mock` and `http` adapters implement it; the shape
 * follows docs/api-contract.md once phase 3 writes it.
 */
export type ApiClient = {
  listTours(): Promise<TourWithAvailability[]>
  getTour(slug: string): Promise<TourWithAvailability>

  createBooking(input: CreateBookingInput): Promise<BookingView>
  /** The confirmation page: only for bookings made in this browser session or by the user. */
  getConfirmation(reference: string): Promise<BookingView>
  lookupBooking(reference: string, phone: string): Promise<BookingView>
  listMyBookings(): Promise<BookingView[]>
  getMyBooking(reference: string): Promise<BookingView>

  getSession(): Promise<User | null>
  login(email: string, password: string): Promise<User>
  register(input: RegisterInput): Promise<User>
  logout(): Promise<void>
  requestPasswordReset(email: string): Promise<void>
  updateProfile(input: Pick<User, 'fullName' | 'phone'>): Promise<User>

  getSettings(): Promise<SiteSettings>
  listFaqs(): Promise<Faq[]>
  listGuides(): Promise<Guide[]>
  getGuide(slug: string): Promise<Guide>
  listPackages(): Promise<PackageInfo[]>
  listTeam(): Promise<TeamMember[]>
  listTestimonials(): Promise<Testimonial[]>
  listGallery(): Promise<GalleryAlbum[]>

  /** A request from one of the site's lead forms (phase 4). */
  createLead(input: LeadInput): Promise<Lead>
}
