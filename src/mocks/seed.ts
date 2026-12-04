import type { Activity } from '@/entities/activity'
import {
  generateReference,
  priceBooking,
  seatedGuests,
  statusForPaidAmount,
  validateAllocations,
  type Booking,
  type BookingStatus,
  type ExtraSelection,
  type RoomAllocation,
} from '@/entities/booking'
import { ageGroupOn, type Gender, type Passenger } from '@/entities/passenger'
import type { Payment, PaymentMethod } from '@/entities/payment'
import type { Tour } from '@/entities/tour'
import type { User } from '@/entities/user'
import { addDays, todayISO, type ISODate } from '@/shared/lib/date'
import { seededRandom } from '@/shared/lib/random'
import { CANCEL_REASONS, FEMALE_NAMES, MALE_NAMES, NOTES, SURNAMES } from './names'

/** Seats sold per tour; the site's availability numbers depend on these. */
const TARGET_SEATS: Record<string, number> = {
  'tour-2026-07': 36,
  'tour-2026-10-premium': 22,
  'tour-2026-08': 38,
  'tour-2026-09': 44,
  'tour-2026-10': 40,
  'tour-2026-11': 40,
  'tour-2026-12': 37,
  'tour-2026-12-ny': 30,
  'tour-2027-01': 18,
  'tour-2027-02': 9,
  'tour-2027-03-eco': 31,
  'tour-2027-03-premium': 16,
}

export const SEED = 2027

/** Panel users who record payments in the seed (the demo admin and staff accounts). */
const RECORDERS = ['Demo Yönetici', 'Demo Personel']
const SYSTEM = 'Sistem'

export type SeedUser = User & { password: string }

export type SeedData = {
  bookings: Booking[]
  payments: Payment[]
  activity: Activity[]
  /** Member accounts (role `customer`) that own some of the bookings. */
  members: SeedUser[]
}

/** Room selections tried in turn until a tour reaches its target (as in phase 1). */
function candidates(tour: Tour): RoomAllocation[][] {
  if (tour.roomMode === 'fixed') {
    const id = tour.rooms[0].id
    return [[{ kind: 'private', roomId: id, adults: 2, children: 0, infants: 0 }]]
  }
  const list: RoomAllocation[][] = []
  for (const room of tour.rooms) {
    if (room.privatePrice !== null) {
      list.push([
        { kind: 'private', roomId: room.id, adults: room.capacity, children: 0, infants: 0 },
      ])
      list.push([{ kind: 'private', roomId: room.id, adults: 2, children: 0, infants: 0 }])
    }
    if (room.sharedPrice !== null) {
      list.push([{ kind: 'shared', roomId: room.id, gender: 'male', adults: 2 }])
      list.push([{ kind: 'shared', roomId: room.id, gender: 'female', adults: 1 }])
    }
  }
  return list
}

/** Allocations that fill a tour up to its target, deterministic and valid (ADR-0005). */
function fill(tour: Tour): RoomAllocation[][] {
  const target = TARGET_SEATS[tour.id] ?? 0
  const sold: Array<{ status: BookingStatus; rooms: RoomAllocation[] }> = []
  let seats = 0
  let progress = true
  while (seats < target && progress) {
    progress = false
    for (const rooms of candidates(tour)) {
      const size = seatedGuests(rooms)
      if (seats + size > target) continue
      if (validateAllocations(tour, sold, rooms).length > 0) continue
      sold.push({ status: 'pending_payment', rooms })
      seats += size
      progress = true
      if (seats >= target) break
    }
  }
  return sold.map((booking) => booking.rooms)
}

const iso = (date: Date) => date.toISOString()
const hours = (h: number) => h * 3_600_000

/**
 * Seeded admin data on top of the tour fixtures: ~150 bookings with named contacts and
 * passengers (passports included), payments that add up to each booking's paid amount, member
 * accounts and the activity log. The same seed and `now` always give the same data; only seats
 * counted by the site's availability come from `TARGET_SEATS`, so the public numbers do not move.
 */
export function generateSeed(tours: Tour[], now: Date): SeedData {
  const random = seededRandom(SEED)
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)]
  const between = (min: number, max: number) => min + Math.floor(random() * (max - min + 1))
  const today = todayISO(now)

  const bookings: Booking[] = []
  const payments: Payment[] = []
  const activity: Activity[] = []
  const members: SeedUser[] = []
  const references = new Set<string>()
  let paymentId = 0
  let activityId = 0

  const log = (entry: Omit<Activity, 'id'>) => {
    activityId += 1
    activity.push({ id: `a-${String(activityId).padStart(4, '0')}`, ...entry })
  }

  const reference = () => {
    let code = generateReference(random)
    while (references.has(code)) code = generateReference(random)
    references.add(code)
    return code
  }

  const phone = () => {
    const number = `+905${pick(['30', '32', '33', '35', '36', '38', '42', '43', '44', '46', '52', '53', '54', '55', '05', '06'])}${String(between(0, 9_999_999)).padStart(7, '0')}`
    // Keep clear of the number the visitor tests book with.
    return number === '+905321112233' ? '+905321112234' : number
  }

  const asciiLower = (value: string) =>
    value
      .toLocaleLowerCase('tr-TR')
      .replace(/ç/g, 'c')
      .replace(/ğ/g, 'g')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ş/g, 's')
      .replace(/ü/g, 'u')

  const birthDate = (start: ISODate, minAge: number, maxAge: number): ISODate => {
    const days = between(Math.round(minAge * 365.25) + 10, Math.round(maxAge * 365.25) - 10)
    return addDays(start, -days)
  }

  const passportExpiry = (tour: Tour): ISODate => {
    // About one passport in twelve on upcoming tours expires too soon (manifest warning).
    if (tour.status !== 'completed' && random() < 0.08)
      return addDays(tour.endDate, between(20, 170))
    return addDays(tour.endDate, between(200, 3200))
  }

  const passenger = (
    tour: Tour,
    allocationIndex: number,
    gender: Gender,
    age: 'adult' | 'child' | 'infant',
    surname: string,
  ): Passenger => ({
    firstName: pick(gender === 'male' ? MALE_NAMES : FEMALE_NAMES),
    lastName: surname,
    birthDate:
      age === 'adult'
        ? birthDate(tour.startDate, 24, 76)
        : age === 'child'
          ? birthDate(tour.startDate, 2.1, 11.5)
          : birthDate(tour.startDate, 0.3, 1.7),
    gender,
    nationality: random() < 0.9 ? 'TR' : 'DE',
    passportNumber: `U${String(between(10_000_000, 99_999_999))}`,
    passportExpiry: passportExpiry(tour),
    allocationIndex,
  })

  /** Families get children and infants; seats and beds stay exactly as allocated. */
  const enrich = (rooms: RoomAllocation[]): RoomAllocation[] =>
    rooms.map((room) => {
      if (room.kind !== 'private') return room
      let { adults, children, infants } = room
      if (adults >= 3 && random() < 0.35) {
        const kids = between(1, adults - 2)
        adults -= kids
        children += kids
      }
      if (adults >= 2 && random() < 0.12) infants += 1
      return { ...room, adults, children, infants }
    })

  const passengersFor = (tour: Tour, rooms: RoomAllocation[]): Passenger[] =>
    rooms.flatMap((room, index) => {
      if (room.kind === 'shared') {
        return Array.from({ length: room.adults }, () =>
          passenger(tour, index, room.gender, 'adult', pick(SURNAMES)),
        )
      }
      const surname = pick(SURNAMES)
      const adults = Array.from({ length: room.adults }, (_, i) =>
        passenger(
          tour,
          index,
          i === 0 ? 'male' : i === 1 ? 'female' : pick(['male', 'female'] as const),
          'adult',
          surname,
        ),
      )
      const children = Array.from({ length: room.children }, () =>
        passenger(tour, index, pick(['male', 'female'] as const), 'child', surname),
      )
      const infants = Array.from({ length: room.infants }, () =>
        passenger(tour, index, pick(['male', 'female'] as const), 'infant', surname),
      )
      return [...adults, ...children, ...infants]
    })

  const extrasFor = (tour: Tour, rooms: RoomAllocation[]): ExtraSelection[] => {
    if (random() > 0.3 || tour.extras.length === 0) return []
    const seated = seatedGuests(rooms)
    const chosen = tour.extras.filter(() => random() < 0.4)
    return chosen.map((extra) => ({
      extraId: extra.id,
      quantity: extra.pricing === 'per_person' ? seated : 1,
    }))
  }

  const member = (contact: Passenger): SeedUser => {
    const existing = members.find(
      (user) => user.fullName === `${contact.firstName} ${contact.lastName}`,
    )
    if (existing) return existing
    const user: SeedUser = {
      id: `u-m${String(members.length + 1).padStart(2, '0')}`,
      fullName: `${contact.firstName} ${contact.lastName}`,
      email: `${asciiLower(contact.firstName)}.${asciiLower(contact.lastName)}${members.length + 1}@ornek.test`,
      phone: phone(),
      role: 'customer',
      password: 'Umre2027!',
    }
    members.push(user)
    return user
  }

  const createdAtFor = (tour: Tour, status: BookingStatus): Date => {
    if (status === 'pending_payment') return new Date(now.getTime() - hours(between(3, 44)))
    const start = new Date(`${tour.startDate}T00:00:00Z`).getTime()
    const created = start - hours(24 * between(12, 120)) + hours(between(8, 21))
    return new Date(Math.min(created, now.getTime() - hours(between(26, 24 * 9))))
  }

  const method = (): PaymentMethod => {
    const roll = random()
    return roll < 0.68 ? 'bank_transfer' : roll < 0.9 ? 'cash' : 'card_online'
  }

  /** Records payments up to `amount` (deposit first, then installments) and their log lines. */
  const pay = (
    booking: Booking,
    tour: Tour,
    upTo: number,
    deposit: number,
    installments: number[],
  ) => {
    const parts = [deposit, ...installments]
    const created = new Date(booking.createdAt).getTime()
    const latest = Math.min(
      now.getTime() - hours(2),
      new Date(`${tour.startDate}T00:00:00Z`).getTime(),
    )
    let paid = 0
    let status: BookingStatus = 'pending_payment'
    parts.forEach((part, index) => {
      if (paid >= upTo || part <= 0) return
      const amount = Math.min(part, upTo - paid)
      const at = new Date(
        Math.min(created + hours(between(4, 40)) + hours(24 * 30 * index), latest - hours(index)),
      )
      paymentId += 1
      const recordedBy = pick(RECORDERS)
      payments.push({
        id: `p-${String(paymentId).padStart(4, '0')}`,
        bookingReference: booking.reference,
        amount,
        currency: booking.currency,
        method: method(),
        paidAt: at.toISOString().slice(0, 10),
        recordedBy,
        receiptName:
          random() < 0.6
            ? `dekont-${booking.reference.slice(3).toLowerCase()}-${index + 1}.pdf`
            : undefined,
      })
      paid += amount
      log({
        at: iso(at),
        actor: recordedBy,
        type: 'payment_recorded',
        bookingReference: booking.reference,
        tourId: tour.id,
        data: { amount, currency: booking.currency },
      })
      const next = statusForPaidAmount(paid, booking.total, deposit)
      if (next !== status) {
        log({
          at: iso(new Date(at.getTime() + 1000)),
          actor: recordedBy,
          type: 'status_changed',
          bookingReference: booking.reference,
          tourId: tour.id,
          data: { from: status, to: next },
        })
        status = next
      }
    })
    return paid
  }

  for (const tour of tours) {
    const departed = tour.startDate <= today
    const finished = tour.endDate < today

    for (const base of fill(tour)) {
      const rooms = enrich(base)
      const roll = random()
      const status: BookingStatus = finished
        ? 'completed'
        : departed
          ? 'paid'
          : roll < 0.5
            ? 'paid'
            : roll < 0.83
              ? 'deposit_paid'
              : 'pending_payment'
      const createdAt = createdAtFor(tour, status)
      const extras = extrasFor(tour, rooms)
      const price = priceBooking(tour, rooms, extras)
      const passengers = passengersFor(tour, rooms)
      const lead =
        passengers.find((guest) => ageGroupOn(guest.birthDate, tour.startDate) === 'adult') ??
        passengers[0]
      const owner = random() < 0.22 ? member(lead) : null
      const source = random() < 0.18 ? 'admin' : 'web'

      const booking: Booking = {
        reference: reference(),
        tourId: tour.id,
        userId: owner?.id ?? null,
        status: 'pending_payment',
        rooms,
        extras,
        passengers,
        contact: {
          fullName: owner?.fullName ?? `${lead.firstName} ${lead.lastName}`,
          phone: owner?.phone ?? phone(),
          email:
            owner?.email ??
            (random() < 0.45
              ? `${asciiLower(lead.firstName)}.${asciiLower(lead.lastName)}@ornek.test`
              : undefined),
        },
        total: price.total,
        paid: 0,
        currency: tour.currency,
        createdAt: iso(createdAt),
        holdExpiresAt:
          status === 'pending_payment' ? iso(new Date(createdAt.getTime() + hours(48))) : null,
        source,
      }
      log({
        at: booking.createdAt,
        actor: source === 'admin' ? pick(RECORDERS) : booking.contact.fullName,
        type: 'booking_created',
        bookingReference: booking.reference,
        tourId: tour.id,
        data: { source },
      })

      const target =
        status === 'pending_payment' ? 0 : status === 'deposit_paid' ? price.deposit : price.total
      booking.paid = pay(booking, tour, target, price.deposit, price.installments)
      booking.status =
        status === 'completed'
          ? 'paid'
          : statusForPaidAmount(booking.paid, booking.total, price.deposit)
      if (status === 'completed') {
        log({
          at: `${addDays(tour.endDate, 1)}T06:00:00.000Z`,
          actor: SYSTEM,
          type: 'status_changed',
          bookingReference: booking.reference,
          tourId: tour.id,
          data: { from: 'paid', to: 'completed' },
        })
        booking.status = 'completed'
      }
      if (random() < 0.12) {
        log({
          at: iso(new Date(createdAt.getTime() + hours(between(1, 20)))),
          actor: pick(RECORDERS),
          type: 'note_added',
          bookingReference: booking.reference,
          tourId: tour.id,
          data: { text: pick(NOTES) },
        })
      }
      bookings.push(booking)
    }

    // A few bookings that no longer hold places: cancelled by the guest or expired unpaid.
    if (!finished || random() < 0.5) {
      for (let i = between(1, 3); i > 0; i -= 1) {
        const room = tour.rooms[0]
        const rooms: RoomAllocation[] =
          tour.roomMode === 'selectable' && room.sharedPrice !== null && random() < 0.5
            ? [
                {
                  kind: 'shared',
                  roomId: room.id,
                  gender: pick(['male', 'female'] as const),
                  adults: 1,
                },
              ]
            : [{ kind: 'private', roomId: room.id, adults: 2, children: 0, infants: 0 }]
        const status: BookingStatus = random() < 0.55 ? 'cancelled' : 'expired'
        const createdAt = createdAtFor(tour, 'paid')
        const passengers = passengersFor(tour, rooms)
        const lead = passengers[0]
        const price = priceBooking(tour, rooms)
        const booking: Booking = {
          reference: reference(),
          tourId: tour.id,
          userId: null,
          status,
          rooms,
          extras: [],
          passengers,
          contact: { fullName: `${lead.firstName} ${lead.lastName}`, phone: phone() },
          total: price.total,
          paid: 0,
          currency: tour.currency,
          createdAt: iso(createdAt),
          holdExpiresAt: iso(new Date(createdAt.getTime() + hours(48))),
          source: 'web',
        }
        log({
          at: booking.createdAt,
          actor: booking.contact.fullName,
          type: 'booking_created',
          bookingReference: booking.reference,
          tourId: tour.id,
          data: { source: 'web' },
        })
        log({
          at:
            status === 'expired'
              ? (booking.holdExpiresAt as string)
              : iso(new Date(createdAt.getTime() + hours(between(5, 40)))),
          actor: status === 'expired' ? SYSTEM : pick(RECORDERS),
          type: 'status_changed',
          bookingReference: booking.reference,
          tourId: tour.id,
          data:
            status === 'cancelled'
              ? { from: 'pending_payment', to: 'cancelled', reason: pick(CANCEL_REASONS) }
              : { from: 'pending_payment', to: 'expired' },
        })
        bookings.push(booking)
      }
    }
  }

  activity.sort((a, b) => b.at.localeCompare(a.at))
  return { bookings, payments, activity, members }
}
