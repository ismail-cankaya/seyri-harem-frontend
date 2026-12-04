import type { Activity } from '@/entities/activity'
import type { Booking } from '@/entities/booking'
import type { Faq, Guide, SiteSettings, Testimonial } from '@/entities/content'
import type { Lead } from '@/entities/lead'
import type { Payment } from '@/entities/payment'
import type { Tour } from '@/entities/tour'
import type { User } from '@/entities/user'
import { faqs, guides, settings, testimonials } from '@/mocks/content'
import { pastTours } from '@/mocks/pastTours'
import { generateSeed } from '@/mocks/seed'
import { tours as tourFixtures } from '@/mocks/tours'
import { seedUsers } from '@/mocks/users'

/**
 * In-browser mock database. The first load builds it from the fixtures and the seeded generator
 * (tours, ~150 bookings with passengers, payments, activity); after that everything the visitor
 * and the panel change is persisted to localStorage so the draft flows survive a reload and the
 * site shows what the panel did. Draft only: a real backend never stores personal data in the
 * browser (frontend CLAUDE.md).
 */
export type StoredUser = User & { password: string }

/** Shared beds placed in physical rooms: guest key (`REF:index`) → room key (`roomId#n`). */
export type RoomingAssignments = Record<string, Record<string, string>>

export type MockDb = {
  version: number
  tours: Tour[]
  bookings: Booking[]
  payments: Payment[]
  activity: Activity[]
  users: StoredUser[]
  sessionUserId: string | null
  settings: SiteSettings
  faqs: Faq[]
  guides: Guide[]
  testimonials: Testimonial[]
  rooming: RoomingAssignments
  leads: Lead[]
}

/** Bump when the seed or the shape changes; older stored drafts are rebuilt. */
const VERSION = 4
/** Where the draft database lives in the browser; tests read it to see what was stored. */
export const MOCK_DB_STORAGE_KEY = 'sh-mock-db-v4'
const LEGACY_KEYS = ['sh-mock-db-v1', 'sh-mock-db-v2', 'sh-mock-db-v3']
const SESSION_REFS_KEY = 'sh-mock-confirmations'

function build(): MockDb {
  const tours = [...pastTours, ...tourFixtures]
  const seed = generateSeed(tours, new Date())
  return {
    version: VERSION,
    tours,
    bookings: seed.bookings,
    payments: seed.payments,
    activity: seed.activity,
    // Demo accounts live in the database too, so the panel can change roles.
    users: [...structuredClone(seedUsers), ...seed.members],
    sessionUserId: null,
    settings: structuredClone(settings),
    faqs: structuredClone(faqs),
    guides: structuredClone(guides),
    testimonials: structuredClone(testimonials),
    rooming: {},
    leads: [],
  }
}

function read(): MockDb | null {
  try {
    const raw = window.localStorage.getItem(MOCK_DB_STORAGE_KEY)
    if (!raw) return null
    const stored = JSON.parse(raw) as MockDb
    return stored.version === VERSION ? stored : null
  } catch {
    return null
  }
}

let db: MockDb | null = null

export function getDb(): MockDb {
  if (!db) {
    const stored = read()
    db = stored ?? build()
    // Persist the generated draft at once so reloads show the same data.
    if (!stored) saveDb()
  }
  return db
}

export function saveDb(): void {
  if (!db) return
  try {
    window.localStorage.setItem(MOCK_DB_STORAGE_KEY, JSON.stringify(db))
    for (const key of LEGACY_KEYS) window.localStorage.removeItem(key)
  } catch {
    // storage full or blocked: data lives for this page only
  }
}

/** Test helper: forget everything and rebuild from the seed on next use. */
export function resetMockDb(): void {
  db = null
  try {
    window.localStorage.removeItem(MOCK_DB_STORAGE_KEY)
    window.sessionStorage.removeItem(SESSION_REFS_KEY)
  } catch {
    // ignore
  }
}

export function allBookings(): Booking[] {
  return getDb().bookings
}

export function allUsers(): StoredUser[] {
  return getDb().users
}

export function findTour(id: string): Tour | undefined {
  return getDb().tours.find((tour) => tour.id === id)
}

let nextId = 0
/** Unique, readable ids for records created in the browser. */
export function newId(prefix: string): string {
  nextId += 1
  return `${prefix}-${Date.now().toString(36)}${nextId.toString(36)}`
}

export function log(entry: Omit<Activity, 'id' | 'at'> & { at?: string }): Activity {
  const activity: Activity = { id: newId('a'), at: new Date().toISOString(), ...entry }
  getDb().activity.unshift(activity)
  return activity
}

/**
 * The backend's scheduled job (ADR-0003): unpaid bookings whose hold has passed expire and free
 * their places. The mock runs it before answering.
 */
export function expireHolds(now: Date = new Date()): void {
  let changed = false
  for (const booking of getDb().bookings) {
    if (
      booking.status === 'pending_payment' &&
      booking.holdExpiresAt &&
      booking.holdExpiresAt < now.toISOString()
    ) {
      booking.status = 'expired'
      log({
        at: booking.holdExpiresAt,
        actor: 'Sistem',
        type: 'status_changed',
        bookingReference: booking.reference,
        tourId: booking.tourId,
        data: { from: 'pending_payment', to: 'expired' },
      })
      changed = true
    }
  }
  if (changed) saveDb()
}

export function rememberConfirmation(reference: string): void {
  try {
    const list = JSON.parse(window.sessionStorage.getItem(SESSION_REFS_KEY) ?? '[]') as string[]
    window.sessionStorage.setItem(SESSION_REFS_KEY, JSON.stringify([...list, reference]))
  } catch {
    // ignore
  }
}

export function isRememberedConfirmation(reference: string): boolean {
  try {
    const list = JSON.parse(window.sessionStorage.getItem(SESSION_REFS_KEY) ?? '[]') as string[]
    return list.includes(reference)
  } catch {
    return false
  }
}
