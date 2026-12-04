import {
  describeGuests,
  describeRooms,
  generateReference,
  getAvailability,
  priceBooking,
  validateAllocations,
  type Booking,
} from '@/entities/booking'
import { generateLeadNumber, type Lead, type LeadInput } from '@/entities/lead'
import type { User } from '@/entities/user'
import { isBookable, type Tour } from '@/entities/tour'
import { gallery, packages, team } from '@/mocks/content'
import { formatDateRange, todayISO } from '@/shared/lib/date'
import { i18n } from '@/shared/i18n'
import { formatMoney } from '@/shared/lib/money'
import {
  ApiError,
  type ApiClient,
  type BookingView,
  type CreateBookingInput,
  type RegisterInput,
  type TourWithAvailability,
} from '../client'
import {
  allBookings,
  allUsers,
  expireHolds,
  findTour,
  getDb,
  isRememberedConfirmation,
  log,
  rememberConfirmation,
  saveDb,
} from './db'

const DELAY_MS = import.meta.env.MODE === 'test' ? 0 : 250

/** Tours the public site may show: drafts stay in the panel. */
function publicTours(): Tour[] {
  return getDb().tours.filter((tour) => tour.status !== 'draft')
}

function respond<T>(value: T): Promise<T> {
  // structuredClone: callers must never mutate the mock database through a response.
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), DELAY_MS))
}

function fail(code: ConstructorParameters<typeof ApiError>[0]): Promise<never> {
  return new Promise((_, reject) => setTimeout(() => reject(new ApiError(code)), DELAY_MS))
}

function withAvailability(tour: Tour): TourWithAvailability {
  expireHolds()
  const bookings = allBookings().filter((booking) => booking.tourId === tour.id)
  return { ...tour, availability: getAvailability(tour, bookings) }
}

/** Last ten digits: matches 0505…, +90505… and 505… as the same number. */
function phoneKey(phone: string): string {
  return phone.replace(/\D/g, '').slice(-10)
}

function sessionUser(): User | null {
  const id = getDb().sessionUserId
  const user = allUsers().find((candidate) => candidate.id === id)
  if (!user) return null
  const { password: _password, ...publicUser } = user
  return publicUser
}

function toView(booking: Booking): BookingView {
  const tour = findTour(booking.tourId)
  if (!tour) throw new ApiError('not_found')
  const price = priceBooking(tour, booking.rooms, booking.extras, booking.discount)
  const message = i18n.t('booking:whatsappMessage', {
    reference: booking.reference,
    tour: tour.title,
    dates: formatDateRange(tour.startDate, tour.endDate),
    rooms: describeRooms(tour, booking.rooms),
    guests: describeGuests(booking.rooms),
    total: formatMoney(price.total, price.currency),
    deposit: formatMoney(price.deposit, price.currency),
  })
  return {
    booking,
    tour,
    price,
    instruction: { type: 'whatsapp', phoneE164: getDb().settings.contact.whatsapp.e164, message },
  }
}

function findBooking(reference: string): Booking | undefined {
  const normalized = reference.trim().toUpperCase()
  return allBookings().find((booking) => booking.reference === normalized)
}

function registerUser(input: RegisterInput): User {
  const email = input.email.trim().toLowerCase()
  if (allUsers().some((user) => user.email === email)) throw new ApiError('email_taken')
  const user = {
    id: `u-${Date.now().toString(36)}`,
    fullName: input.fullName.trim(),
    email,
    phone: input.phone,
    role: 'customer' as const,
    password: input.password,
  }
  const db = getDb()
  db.users.push(user)
  db.sessionUserId = user.id
  // Link earlier guest bookings made with the same phone (ADR-0003).
  for (const booking of db.bookings) {
    if (!booking.userId && phoneKey(booking.contact.phone) === phoneKey(user.phone)) {
      booking.userId = user.id
    }
  }
  saveDb()
  const { password: _password, ...publicUser } = user
  return publicUser
}

export const mockApi: ApiClient = {
  listTours: () => respond(publicTours().map(withAvailability)),

  getTour: (slug) => {
    const tour = publicTours().find((candidate) => candidate.slug === slug)
    return tour ? respond(withAvailability(tour)) : fail('not_found')
  },

  createBooking: (input: CreateBookingInput) => {
    expireHolds()
    const tour = findTour(input.tourId)
    if (!tour || !isBookable(tour, todayISO())) return fail('unavailable')
    const existing = allBookings().filter((booking) => booking.tourId === tour.id)
    const errors = validateAllocations(tour, existing, input.rooms)
    if (errors.some((error) => error.code === 'unavailable')) return fail('unavailable')
    if (errors.length > 0) return fail('validation')

    let user = sessionUser()
    if (!user && input.createAccount && input.contact.email) {
      try {
        user = registerUser({
          fullName: input.contact.fullName,
          email: input.contact.email,
          phone: input.contact.phone,
          password: input.createAccount.password,
        })
      } catch (error) {
        return Promise.reject(error)
      }
    }

    const price = priceBooking(tour, input.rooms, input.extras)
    const now = new Date()
    let reference = generateReference()
    while (findBooking(reference)) reference = generateReference()

    const booking: Booking = {
      reference,
      tourId: tour.id,
      userId: user?.id ?? null,
      status: 'pending_payment',
      rooms: input.rooms,
      extras: input.extras.filter((extra) => extra.quantity > 0),
      passengers: input.passengers,
      contact: input.contact,
      total: price.total,
      paid: 0,
      currency: tour.currency,
      createdAt: now.toISOString(),
      holdExpiresAt: new Date(now.getTime() + getDb().settings.holdHours * 3_600_000).toISOString(),
      source: 'web',
    }
    getDb().bookings.push(booking)
    log({
      actor: booking.contact.fullName,
      type: 'booking_created',
      bookingReference: booking.reference,
      tourId: booking.tourId,
      data: { source: 'web' },
    })
    saveDb()
    rememberConfirmation(reference)
    return respond(toView(booking))
  },

  getConfirmation: (reference) => {
    const booking = findBooking(reference)
    const user = sessionUser()
    const allowed =
      booking &&
      (isRememberedConfirmation(booking.reference) || (user && booking.userId === user.id))
    return allowed ? respond(toView(booking)) : fail('not_found')
  },

  lookupBooking: (reference, phone) => {
    const booking = findBooking(reference)
    return booking && phoneKey(booking.contact.phone) === phoneKey(phone)
      ? respond(toView(booking))
      : fail('not_found')
  },

  listMyBookings: () => {
    const user = sessionUser()
    if (!user) return fail('unauthorized')
    const own = getDb()
      .bookings.filter((booking) => booking.userId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    return respond(own.map(toView))
  },

  getMyBooking: (reference) => {
    const user = sessionUser()
    if (!user) return fail('unauthorized')
    const booking = findBooking(reference)
    return booking && booking.userId === user.id ? respond(toView(booking)) : fail('not_found')
  },

  getSession: () => respond(sessionUser()),

  login: (email, password) => {
    const user = allUsers().find(
      (candidate) =>
        candidate.email === email.trim().toLowerCase() &&
        // Invited panel users have no password until they set one from the e-mail.
        candidate.password !== '' &&
        candidate.password === password,
    )
    if (!user) return fail('invalid_credentials')
    getDb().sessionUserId = user.id
    saveDb()
    const current = sessionUser()
    return current ? respond(current) : fail('invalid_credentials')
  },

  register: (input) => {
    try {
      return respond(registerUser(input))
    } catch (error) {
      return Promise.reject(error)
    }
  },

  logout: () => {
    getDb().sessionUserId = null
    saveDb()
    return respond(undefined)
  },

  requestPasswordReset: () => respond(undefined),

  updateProfile: (input) => {
    const id = getDb().sessionUserId
    const user = getDb().users.find((candidate) => candidate.id === id)
    if (!id) return fail('unauthorized')
    if (user) {
      user.fullName = input.fullName
      user.phone = input.phone
      saveDb()
    }
    const current = sessionUser()
    return current ? respond({ ...current, ...input }) : fail('unauthorized')
  },

  getSettings: () => respond(getDb().settings),
  listFaqs: () => respond(getDb().faqs),
  listGuides: () => respond(getDb().guides),
  getGuide: (slug) => {
    const guide = getDb().guides.find((candidate) => candidate.slug === slug)
    return guide ? respond(guide) : fail('not_found')
  },
  listPackages: () => respond(packages),
  listTeam: () => respond(team),
  listTestimonials: () => respond(getDb().testimonials),
  listGallery: () => respond(gallery),

  createLead: (input: LeadInput) => {
    if (!input.consent) return fail('validation')
    const db = getDb()
    let number = generateLeadNumber()
    while (db.leads.some((lead) => lead.number === number)) number = generateLeadNumber()
    const lead: Lead = {
      ...input,
      number,
      status: 'new',
      createdAt: new Date().toISOString(),
      source: 'web',
    }
    db.leads.push(lead)
    saveDb()
    return respond(lead)
  },
}
