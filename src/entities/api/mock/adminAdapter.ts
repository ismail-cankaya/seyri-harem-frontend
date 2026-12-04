import { sortActivity } from '@/entities/activity'
import {
  autoPlace,
  canTransition,
  generateReference,
  getAvailability,
  inventoryIssues,
  isActiveBooking,
  moveGuest,
  priceBooking,
  roomingPlan,
  seatBreakdown,
  soldInventory,
  statusForPaidAmount,
  validateAllocations,
  type Booking,
  type BookingStatus,
} from '@/entities/booking'
import {
  ANNOUNCEMENT_MAX,
  moveFaq,
  readingMinutes,
  settingsIssues,
  type AnnouncementInput,
  type FaqInput,
  type TestimonialInput,
} from '@/entities/content'
import type { Payment } from '@/entities/payment'
import { PHOTO_KEYS } from '@/shared/config/photos'
import { SLUG_PATTERN, slugify } from '@/shared/lib/slug'
import { tourStatusTargets, type Hotel, type Tour } from '@/entities/tour'
import { can, type Permission } from '@/entities/user'
import { ApiError } from '../client'
import type {
  AdminApiClient,
  AdminBooking,
  AdminCreateBookingInput,
  AdminCustomer,
  AdminCustomerDetail,
  AdminBookingDetail,
  AdminPayment,
  AdminTourDetail,
  AdminTourRoster,
  PanelUser,
  RecordPaymentInput,
  TourInput,
  TourRef,
} from '../admin'
import { allBookings, allUsers, expireHolds, findTour, getDb, log, newId, saveDb } from './db'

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

function actor(): string {
  return allUsers().find((user) => user.id === getDb().sessionUserId)?.fullName ?? 'Sistem'
}

function findBooking(reference: string): Booking {
  const booking = allBookings().find((candidate) => candidate.reference === reference)
  if (!booking) throw new ApiError('not_found')
  return booking
}

function detail(booking: Booking): AdminBookingDetail {
  const tour = findTour(booking.tourId)
  if (!tour) throw new ApiError('not_found')
  const db = getDb()
  return {
    booking: toAdminBooking(booking),
    tour,
    price: priceBooking(tour, booking.rooms, booking.extras, booking.discount),
    payments: db.payments
      .filter((payment) => payment.bookingReference === booking.reference)
      .sort((a, b) => a.paidAt.localeCompare(b.paidAt) || a.id.localeCompare(b.id)),
    activity: sortActivity(
      db.activity.filter((entry) => entry.bookingReference === booking.reference),
    ),
  }
}

/** Status change with its log line; leaving `pending_payment` releases the hold timer. */
function moveStatus(booking: Booking, to: BookingStatus, reason?: string): void {
  const from = booking.status
  booking.status = to
  if (to !== 'pending_payment') booking.holdExpiresAt = null
  log({
    actor: actor(),
    type: 'status_changed',
    bookingReference: booking.reference,
    tourId: booking.tourId,
    data: reason ? { from, to, reason } : { from, to },
  })
}

/** Would this booking fit if it held its places again? (Lapsed hold coming back.) */
function fitsAgain(booking: Booking): boolean {
  const tour = findTour(booking.tourId)
  if (!tour) return false
  const others = allBookings().filter(
    (candidate) => candidate.tourId === tour.id && candidate.reference !== booking.reference,
  )
  return !getAvailability(tour, [...others, { ...booking, status: 'pending_payment' }]).overbooked
}

function holdUntil(hours: number, from: Date = new Date()): string {
  return new Date(from.getTime() + hours * 3_600_000).toISOString()
}

function tourRef(tour: Tour): TourRef {
  const { id, slug, title, startDate, endDate, packageTier, status, currency } = tour
  return { id, slug, title, startDate, endDate, packageTier, status, currency }
}

function tourDetail(tour: Tour): AdminTourDetail {
  const bookings = allBookings().filter((booking) => booking.tourId === tour.id)
  const { availability, ...seats } = seatBreakdown(tour, bookings)
  return {
    tour: { ...tour, availability },
    sold: soldInventory(availability),
    seats,
    activeBookings: bookings.filter(isActiveBooking).length,
  }
}

function findTourOrFail(id: string): Tour {
  const tour = findTour(id)
  if (!tour) throw new ApiError('not_found')
  return tour
}

/** Every hotel used by a tour, once. The API keeps them in their own table. */
function hotelCatalog(): Hotel[] {
  const hotels = new Map<string, Hotel>()
  for (const tour of getDb().tours) for (const hotel of tour.hotels) hotels.set(hotel.id, hotel)
  return [...hotels.values()].sort(
    (a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name, 'tr'),
  )
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DAY_MS = 86_400_000
const whole = (value: number, min: number, max = Number.MAX_SAFE_INTEGER) =>
  Number.isInteger(value) && value >= min && value <= max
const price = (value: number | null) => value === null || whole(value, 0)

/** The checks Laravel's form request will make; the panel form runs the same ones first. */
function checkTourInput(input: TourInput): void {
  const nights = (Date.parse(input.endDate) - Date.parse(input.startDate)) / DAY_MS
  const valid =
    input.title.trim().length >= 3 &&
    SLUG.test(input.slug) &&
    nights > 0 &&
    input.makkahNights + input.madinahNights === nights &&
    whole(input.seatCapacity, 1, 1000) &&
    input.depositRate >= 0 &&
    input.depositRate <= 1 &&
    whole(input.installmentCount, 0, 12) &&
    input.rooms.length > 0 &&
    input.rooms.every(
      (room) =>
        whole(room.capacity, 1, 6) &&
        whole(room.roomCount, 1, 500) &&
        price(room.privatePrice) &&
        price(room.sharedPrice) &&
        whole(room.childPrice, 0) &&
        whole(room.infantPrice, 0) &&
        (input.roomMode === 'fixed'
          ? room.sharedPrice !== null
          : room.privatePrice !== null || room.sharedPrice !== null),
    ) &&
    input.extras.every((extra) => extra.name.trim() !== '' && whole(extra.price, 0)) &&
    input.itinerary.every((day) => whole(day.day, 1, nights + 1) && day.title.trim() !== '')
  if (!valid) throw new ApiError('validation')
}

function slugTaken(slug: string, tourId?: string): boolean {
  return getDb().tours.some((tour) => tour.slug === slug && tour.id !== tourId)
}

function buildTour(input: TourInput, id: string, status: Tour['status']): Tour {
  const catalog = hotelCatalog()
  const hotels = input.hotelIds.map((hotelId) => {
    const hotel = catalog.find((candidate) => candidate.id === hotelId)
    if (!hotel) throw new ApiError('validation')
    return hotel
  })
  const { hotelIds: _hotelIds, ...fields } = input
  return {
    ...fields,
    id,
    status,
    title: input.title.trim(),
    hotels,
    rooms: input.rooms.map((room) => ({ ...room, id: room.id ?? newId('room') })),
    extras: input.extras.map((extra) => ({ ...extra, id: extra.id ?? newId('extra') })),
  }
}

function roster(tour: Tour): AdminTourRoster {
  return {
    tour,
    bookings: allBookings()
      .filter((booking) => booking.tourId === tour.id && isActiveBooking(booking))
      .sort(
        (a, b) => a.createdAt.localeCompare(b.createdAt) || a.reference.localeCompare(b.reference),
      )
      .map(toAdminBooking),
    assignments: { ...(getDb().rooming[tour.id] ?? {}) },
  }
}

function planOf(current: AdminTourRoster) {
  return roomingPlan(current.tour, current.bookings, current.assignments)
}

const digits = (phone: string) => phone.replace(/\D/g, '')

/** Bookings grouped by who made them: members by account, guests by phone number. */
function customerGroups(): Map<string, { kind: AdminCustomer['kind']; bookings: Booking[] }> {
  const groups = new Map<string, { kind: AdminCustomer['kind']; bookings: Booking[] }>()
  for (const user of allUsers().filter((candidate) => candidate.role === 'customer')) {
    groups.set(`m-${user.id}`, { kind: 'member', bookings: [] })
  }
  for (const booking of allBookings()) {
    const id = booking.userId ? `m-${booking.userId}` : `g-${digits(booking.contact.phone)}`
    const group = groups.get(id) ?? { kind: booking.userId ? 'member' : 'guest', bookings: [] }
    group.bookings.push(booking)
    groups.set(id, group)
  }
  return groups
}

function toCustomer(
  id: string,
  group: { kind: AdminCustomer['kind']; bookings: Booking[] },
): AdminCustomer {
  const bookings = [...group.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const latest = bookings[0]
  const user =
    group.kind === 'member' ? allUsers().find((candidate) => `m-${candidate.id}` === id) : undefined
  const paid = new Map<AdminCustomer['paid'][number]['currency'], number>()
  for (const booking of bookings) {
    if (booking.paid > 0)
      paid.set(booking.currency, (paid.get(booking.currency) ?? 0) + booking.paid)
  }
  return {
    id,
    kind: group.kind,
    fullName: user?.fullName ?? latest?.contact.fullName ?? '',
    phone: user?.phone ?? latest?.contact.phone ?? '',
    email: user?.email ?? latest?.contact.email ?? null,
    bookingCount: bookings.length,
    activeBookings: bookings.filter(
      (booking) => isActiveBooking(booking) && booking.status !== 'completed',
    ).length,
    paid: [...paid]
      .map(([currency, amount]) => ({ currency, amount }))
      .sort((a, b) => b.amount - a.amount),
    lastBookingAt: latest?.createdAt ?? null,
  }
}

function adminPayments(): AdminPayment[] {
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
}

export function toAdminBooking(booking: Booking): AdminBooking {
  const tour = findTour(booking.tourId)
  if (!tour) throw new ApiError('not_found')
  const { deposit } = priceBooking(tour, booking.rooms, booking.extras, booking.discount)
  return { ...booking, tour: tourRef(tour), deposit }
}

type ContentSection = 'faq' | 'guide' | 'testimonial' | 'announcement'

function logContent(
  section: ContentSection,
  action: 'created' | 'updated' | 'deleted',
  detail = '',
) {
  log({ actor: actor(), type: 'content_updated', data: { section, action, detail } })
  saveDb()
}

const filled = (...texts: Array<string | undefined>) =>
  texts.every((text) => text !== undefined && text.trim() !== '')

function cleanFaq(input: FaqInput): FaqInput {
  if (!filled(input.question, input.answer)) throw new ApiError('validation')
  return {
    category: input.category,
    question: input.question.trim(),
    answer: input.answer.trim(),
    ...(input.onTours ? { onTours: true } : {}),
    ...(input.packageTiers?.length ? { packageTiers: [...input.packageTiers] } : {}),
  }
}

function cleanTestimonial(input: TestimonialInput): TestimonialInput {
  if (!filled(input.name, input.city, input.tourTitle, input.quote)) {
    throw new ApiError('validation')
  }
  if (!PHOTO_KEYS.includes(input.photo)) throw new ApiError('validation')
  return {
    ...input,
    name: input.name.trim(),
    city: input.city.trim(),
    tourTitle: input.tourTitle.trim(),
    quote: input.quote.trim(),
  }
}

function sameAnnouncement(a: AnnouncementInput, b: AnnouncementInput): boolean {
  return (
    a.text === b.text &&
    a.link?.label === b.link?.label &&
    a.link?.to === b.link?.to &&
    a.link?.hash === b.link?.hash
  )
}

function panelUsers(): PanelUser[] {
  return allUsers()
    .flatMap((user): PanelUser[] =>
      user.role === 'customer'
        ? []
        : [
            {
              id: user.id,
              fullName: user.fullName,
              email: user.email,
              phone: user.phone,
              role: user.role,
              invited: user.password === '',
            },
          ],
    )
    .sort(
      (a, b) =>
        (a.role === b.role ? 0 : a.role === 'admin' ? -1 : 1) ||
        a.fullName.localeCompare(b.fullName, 'tr'),
    )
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

  listPayments: () => guarded('payments.record', adminPayments),

  listActivity: (limit) =>
    guarded('panel.access', () => {
      const entries = sortActivity(getDb().activity)
      return limit ? entries.slice(0, limit) : entries
    }),

  getBooking: (reference) => guarded('bookings.manage', () => detail(findBooking(reference))),

  recordPayment: (reference, input: RecordPaymentInput) =>
    guarded('payments.record', () => {
      const booking = findBooking(reference)
      const balance = booking.total - booking.paid
      const takesPayments =
        booking.status === 'pending_payment' || booking.status === 'deposit_paid'
      if (
        !takesPayments ||
        !Number.isInteger(input.amount) ||
        input.amount <= 0 ||
        input.amount > balance ||
        input.paidAt > new Date().toISOString().slice(0, 10)
      ) {
        throw new ApiError('validation')
      }
      const payment: Payment = {
        id: newId('p'),
        bookingReference: booking.reference,
        amount: input.amount,
        currency: booking.currency,
        method: input.method,
        paidAt: input.paidAt,
        recordedBy: actor(),
        ...(input.note?.trim() ? { note: input.note.trim() } : {}),
        ...(input.receiptName ? { receiptName: input.receiptName } : {}),
      }
      getDb().payments.push(payment)
      booking.paid += input.amount
      log({
        actor: actor(),
        type: 'payment_recorded',
        bookingReference: booking.reference,
        tourId: booking.tourId,
        data: { amount: input.amount, currency: booking.currency, method: input.method },
      })
      const { deposit } = toAdminBooking(booking)
      const next = statusForPaidAmount(booking.paid, booking.total, deposit)
      if (next !== booking.status && canTransition(booking.status, next)) moveStatus(booking, next)
      saveDb()
      return detail(booking)
    }),

  changeStatus: (reference, to, reason) =>
    guarded('bookings.manage', () => {
      const booking = findBooking(reference)
      if (!canTransition(booking.status, to)) throw new ApiError('validation')
      // Paid stages follow the money: they are reached by recording payments.
      const { deposit } = toAdminBooking(booking)
      if (to === 'deposit_paid' && booking.paid < deposit) throw new ApiError('validation')
      if (to === 'paid' && booking.paid < booking.total) throw new ApiError('validation')
      if (to === 'completed') {
        const tour = findTour(booking.tourId)
        if (!tour || tour.endDate >= new Date().toISOString().slice(0, 10)) {
          throw new ApiError('validation')
        }
      }
      if (booking.status === 'expired' && to === 'pending_payment') {
        if (!fitsAgain(booking)) throw new ApiError('unavailable')
        moveStatus(booking, to, reason)
        booking.holdExpiresAt = holdUntil(getDb().settings.holdHours)
      } else {
        moveStatus(booking, to, reason)
      }
      saveDb()
      return detail(booking)
    }),

  extendHold: (reference, hours) =>
    guarded('bookings.manage', () => {
      const booking = findBooking(reference)
      if (
        booking.status !== 'pending_payment' ||
        !Number.isInteger(hours) ||
        hours < 1 ||
        hours > 168
      ) {
        throw new ApiError('validation')
      }
      const now = new Date()
      const current = booking.holdExpiresAt ? new Date(booking.holdExpiresAt) : now
      booking.holdExpiresAt = holdUntil(hours, current > now ? current : now)
      log({
        actor: actor(),
        type: 'hold_extended',
        bookingReference: booking.reference,
        tourId: booking.tourId,
        data: { until: booking.holdExpiresAt, hours },
      })
      saveDb()
      return detail(booking)
    }),

  addNote: (reference, text) =>
    guarded('bookings.manage', () => {
      const booking = findBooking(reference)
      const note = text.trim()
      if (!note || note.length > 1000) throw new ApiError('validation')
      log({
        actor: actor(),
        type: 'note_added',
        bookingReference: booking.reference,
        tourId: booking.tourId,
        data: { text: note },
      })
      saveDb()
      return detail(booking)
    }),

  createBooking: (input: AdminCreateBookingInput) =>
    guarded('bookings.manage', () => {
      const tour = findTour(input.tourId)
      const today = new Date().toISOString().slice(0, 10)
      if (
        !tour ||
        tour.status === 'draft' ||
        tour.status === 'completed' ||
        tour.startDate <= today
      ) {
        throw new ApiError('unavailable')
      }
      const existing = allBookings().filter((booking) => booking.tourId === tour.id)
      const errors = validateAllocations(tour, existing, input.rooms)
      if (errors.some((error) => error.code === 'unavailable')) throw new ApiError('unavailable')
      const seated = input.rooms.reduce(
        (sum, room) =>
          sum + room.adults + (room.kind === 'private' ? room.children + room.infants : 0),
        0,
      )
      if (
        errors.length > 0 ||
        input.passengers.length !== seated ||
        !input.contact.fullName.trim() ||
        !input.contact.phone.trim() ||
        (input.discount ?? 0) < 0
      ) {
        throw new ApiError('validation')
      }

      const extras = input.extras.filter((extra) => extra.quantity > 0)
      const price = priceBooking(tour, input.rooms, extras, input.discount)
      let reference = generateReference()
      while (allBookings().some((booking) => booking.reference === reference)) {
        reference = generateReference()
      }
      const email = input.contact.email?.toLowerCase()
      const member = email
        ? allUsers().find((user) => user.role === 'customer' && user.email.toLowerCase() === email)
        : undefined
      const discount = Math.max(
        0,
        -(price.lines.find((line) => line.kind === 'discount')?.total ?? 0),
      )
      const booking: Booking = {
        reference,
        tourId: tour.id,
        userId: member?.id ?? null,
        status: 'pending_payment',
        rooms: input.rooms,
        extras,
        passengers: input.passengers,
        contact: input.contact,
        total: price.total,
        paid: 0,
        currency: tour.currency,
        createdAt: new Date().toISOString(),
        holdExpiresAt: holdUntil(getDb().settings.holdHours),
        source: 'admin',
        ...(discount > 0 ? { discount } : {}),
      }
      getDb().bookings.push(booking)
      log({
        actor: actor(),
        type: 'booking_created',
        bookingReference: reference,
        tourId: tour.id,
        data: discount > 0 ? { source: 'admin', discount } : { source: 'admin' },
      })
      const note = input.note?.trim()
      if (note) {
        log({
          actor: actor(),
          type: 'note_added',
          bookingReference: reference,
          tourId: tour.id,
          data: { text: note },
        })
      }
      saveDb()
      return detail(booking)
    }),

  listHotels: () => guarded('tours.manage', hotelCatalog),

  getTour: (id) => guarded('tours.manage', () => tourDetail(findTourOrFail(id))),

  createTour: (input) =>
    guarded('tours.manage', () => {
      checkTourInput(input)
      if (slugTaken(input.slug)) throw new ApiError('slug_taken')
      const tour = buildTour(input, newId('tour'), 'draft')
      getDb().tours.push(tour)
      log({ actor: actor(), type: 'tour_created', tourId: tour.id, data: { detail: tour.title } })
      saveDb()
      return tourDetail(tour)
    }),

  updateTour: (id, input) =>
    guarded('tours.manage', () => {
      const previous = findTourOrFail(id)
      if (previous.status === 'completed') throw new ApiError('validation')
      checkTourInput(input)
      if (slugTaken(input.slug, id)) throw new ApiError('slug_taken')
      const next = buildTour(input, id, previous.status)
      if (inventoryIssues(previous, next, tourDetail(previous).sold).length > 0) {
        throw new ApiError('below_sold')
      }
      const db = getDb()
      db.tours = db.tours.map((tour) => (tour.id === id ? next : tour))
      log({ actor: actor(), type: 'tour_updated', tourId: id, data: { detail: next.title } })
      saveDb()
      return tourDetail(next)
    }),

  setTourStatus: (id, status) =>
    guarded('tours.manage', () => {
      const tour = findTourOrFail(id)
      const { activeBookings } = tourDetail(tour)
      const today = new Date().toISOString().slice(0, 10)
      if (!tourStatusTargets(tour, activeBookings > 0, today).includes(status)) {
        throw new ApiError('validation')
      }
      tour.status = status
      log({
        actor: actor(),
        type: 'tour_updated',
        tourId: id,
        data: { detail: tour.title, status },
      })
      saveDb()
      return tourDetail(tour)
    }),

  getRoster: (tourId) => guarded('bookings.manage', () => roster(findTourOrFail(tourId))),

  assignRoom: (tourId, key, target) =>
    guarded('bookings.manage', () => {
      const tour = findTourOrFail(tourId)
      const current = roster(tour)
      const plan = planOf(current)
      const result = moveGuest(plan, current.assignments, key, target)
      if ('error' in result) {
        throw new ApiError(result.error === 'not_found' ? 'not_found' : 'validation', result.error)
      }
      getDb().rooming[tour.id] = result.assignments
      const booking = current.bookings.find((entry) => key.startsWith(`${entry.reference}:`))
      const passenger = booking?.passengers[Number(key.split(':')[1])]
      log({
        actor: actor(),
        type: 'rooming_updated',
        tourId: tour.id,
        ...(booking ? { bookingReference: booking.reference } : {}),
        data: {
          detail: passenger ? `${passenger.firstName} ${passenger.lastName}` : key,
          ...(target ? { room: target } : {}),
        },
      })
      saveDb()
      return roster(tour)
    }),

  autoPlaceRooming: (tourId) =>
    guarded('bookings.manage', () => {
      const tour = findTourOrFail(tourId)
      const current = roster(tour)
      const plan = planOf(current)
      const next = autoPlace(plan, current.assignments)
      const placed = Object.keys(next).length - Object.keys(current.assignments).length
      if (placed > 0) {
        getDb().rooming[tour.id] = next
        log({ actor: actor(), type: 'rooming_updated', tourId: tour.id, data: { count: placed } })
        saveDb()
      }
      return roster(tour)
    }),

  logExport: (record) =>
    guarded('data.export', () => {
      log({
        actor: actor(),
        type: 'data_exported',
        ...(record.tourId ? { tourId: record.tourId } : {}),
        data: { kind: record.kind, rows: record.rows },
      })
      saveDb()
    }),

  listCustomers: () =>
    guarded('bookings.manage', () =>
      [...customerGroups()]
        .map(([id, group]) => toCustomer(id, group))
        .sort((a, b) => (b.lastBookingAt ?? '').localeCompare(a.lastBookingAt ?? '')),
    ),

  getCustomer: (id) =>
    guarded('bookings.manage', (): AdminCustomerDetail => {
      const group = customerGroups().get(id)
      if (!group) throw new ApiError('not_found')
      const references = new Set(group.bookings.map((booking) => booking.reference))
      return {
        customer: toCustomer(id, group),
        bookings: [...group.bookings]
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .map(toAdminBooking),
        payments: adminPayments().filter((payment) => references.has(payment.bookingReference)),
      }
    }),

  saveFaq: (input, id) =>
    guarded('content.manage', () => {
      const faq = cleanFaq(input)
      const db = getDb()
      if (id === undefined) {
        db.faqs.push({ id: newId('faq'), ...faq })
        logContent('faq', 'created', faq.question)
      } else {
        const index = db.faqs.findIndex((entry) => entry.id === id)
        if (index < 0) throw new ApiError('not_found')
        db.faqs[index] = { id, ...faq }
        logContent('faq', 'updated', faq.question)
      }
      return db.faqs
    }),

  deleteFaq: (id) =>
    guarded('content.manage', () => {
      const db = getDb()
      const faq = db.faqs.find((entry) => entry.id === id)
      if (!faq) throw new ApiError('not_found')
      db.faqs = db.faqs.filter((entry) => entry.id !== id)
      logContent('faq', 'deleted', faq.question)
      return db.faqs
    }),

  moveFaq: (id, direction) =>
    guarded('content.manage', () => {
      const db = getDb()
      if (!db.faqs.some((entry) => entry.id === id)) throw new ApiError('not_found')
      db.faqs = moveFaq(db.faqs, id, direction)
      saveDb()
      return db.faqs
    }),

  saveGuide: (input, slug) =>
    guarded('content.manage', () => {
      const db = getDb()
      const body = input.body.map((paragraph) => paragraph.trim()).filter(Boolean)
      if (!filled(input.title, input.summary) || body.length === 0) {
        throw new ApiError('validation')
      }
      const fields = {
        category: input.category,
        title: input.title.trim(),
        summary: input.summary.trim(),
        body,
        readingMinutes: readingMinutes(body),
      }
      if (slug === undefined) {
        const next = input.slug?.trim() || slugify(input.title)
        if (!SLUG_PATTERN.test(next)) throw new ApiError('validation', 'slug')
        if (db.guides.some((guide) => guide.slug === next)) throw new ApiError('slug_taken')
        db.guides.unshift({ slug: next, ...fields })
        logContent('guide', 'created', fields.title)
      } else {
        const index = db.guides.findIndex((guide) => guide.slug === slug)
        if (index < 0) throw new ApiError('not_found')
        db.guides[index] = { slug, ...fields }
        logContent('guide', 'updated', fields.title)
      }
      return db.guides
    }),

  deleteGuide: (slug) =>
    guarded('content.manage', () => {
      const db = getDb()
      const guide = db.guides.find((entry) => entry.slug === slug)
      if (!guide) throw new ApiError('not_found')
      db.guides = db.guides.filter((entry) => entry.slug !== slug)
      logContent('guide', 'deleted', guide.title)
      return db.guides
    }),

  saveTestimonial: (input, id) =>
    guarded('content.manage', () => {
      const testimonial = cleanTestimonial(input)
      const db = getDb()
      if (id === undefined) {
        db.testimonials.unshift({ id: newId('t'), ...testimonial })
        logContent('testimonial', 'created', testimonial.name)
      } else {
        const index = db.testimonials.findIndex((entry) => entry.id === id)
        if (index < 0) throw new ApiError('not_found')
        db.testimonials[index] = { id, ...testimonial }
        logContent('testimonial', 'updated', testimonial.name)
      }
      return db.testimonials
    }),

  deleteTestimonial: (id) =>
    guarded('content.manage', () => {
      const db = getDb()
      const testimonial = db.testimonials.find((entry) => entry.id === id)
      if (!testimonial) throw new ApiError('not_found')
      db.testimonials = db.testimonials.filter((entry) => entry.id !== id)
      logContent('testimonial', 'deleted', testimonial.name)
      return db.testimonials
    }),

  updateAnnouncement: (input) =>
    guarded('content.manage', () => {
      const db = getDb()
      const current = db.settings.announcement
      if (input === null) {
        if (current) {
          db.settings.announcement = null
          logContent('announcement', 'deleted')
        }
        return db.settings
      }
      const text = input.text.trim()
      const link = input.link ? { ...input.link, label: input.link.label.trim() } : undefined
      if (!text || text.length > ANNOUNCEMENT_MAX || (link && !link.label)) {
        throw new ApiError('validation')
      }
      const next: AnnouncementInput = { text, ...(link ? { link } : {}) }
      if (current && sameAnnouncement(current, next)) return db.settings
      db.settings.announcement = { id: newId('ann'), ...next }
      logContent('announcement', current ? 'updated' : 'created', text)
      return db.settings
    }),

  updateSettings: (input) =>
    guarded('settings.manage', () => {
      const issues = settingsIssues(input)
      if (issues.length) throw new ApiError('validation', issues.join(','))
      const db = getDb()
      const before = db.settings
      const changed = (['contact', 'holdHours', 'paymentMethods'] as const).filter(
        (key) => JSON.stringify(before[key]) !== JSON.stringify(input[key]),
      )
      if (changed.length === 0) return db.settings
      db.settings = { ...before, ...structuredClone(input) }
      log({
        actor: actor(),
        type: 'settings_updated',
        data: { changed: changed.join(','), holdHours: input.holdHours },
      })
      saveDb()
      return db.settings
    }),

  listPanelUsers: () => guarded('users.manage', panelUsers),

  invitePanelUser: (input) =>
    guarded('users.manage', () => {
      const email = input.email.trim().toLowerCase()
      if (!input.fullName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new ApiError('validation')
      }
      if (allUsers().some((user) => user.email === email)) throw new ApiError('email_taken')
      getDb().users.push({
        id: newId('u'),
        fullName: input.fullName.trim(),
        email,
        phone: input.phone,
        role: input.role,
        // Set by the invitee from the e-mailed link; nobody can sign in until then.
        password: '',
      })
      log({
        actor: actor(),
        type: 'settings_updated',
        data: { user: input.fullName.trim(), role: input.role, action: 'invited' },
      })
      saveDb()
      return panelUsers()
    }),

  setPanelUserRole: (id, role) =>
    guarded('users.manage', () => {
      const user = allUsers().find((candidate) => candidate.id === id)
      if (!user || user.role === 'customer') throw new ApiError('not_found')
      if (user.id === getDb().sessionUserId) throw new ApiError('forbidden', 'self')
      const admins = allUsers().filter((candidate) => candidate.role === 'admin')
      if (user.role === 'admin' && role !== 'admin' && admins.length === 1) {
        throw new ApiError('forbidden', 'last_admin')
      }
      if (user.role === (role ?? 'customer')) return panelUsers()
      user.role = role ?? 'customer'
      log({
        actor: actor(),
        type: 'settings_updated',
        data: { user: user.fullName, role: role ?? 'customer', action: role ? 'role' : 'removed' },
      })
      saveDb()
      return panelUsers()
    }),
}
