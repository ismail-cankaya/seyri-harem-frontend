import type { Booking } from '@/entities/booking'
import type { Lead } from '@/entities/lead'
import type { User } from '@/entities/user'
import { seedBookings } from '@/mocks/seedBookings'
import { tours } from '@/mocks/tours'
import { seedUsers } from '@/mocks/users'

/**
 * In-browser mock database. Seed data is rebuilt on every load; what the visitor creates
 * (bookings, accounts, session) is persisted to localStorage so the draft flows survive a reload.
 * Draft only: a real backend never stores personal data in the browser (frontend CLAUDE.md).
 */
export type StoredUser = User & { password: string }

type Persisted = {
  bookings: Booking[]
  users: StoredUser[]
  sessionUserId: string | null
  leads: Lead[]
}

const STORAGE_KEY = 'sh-mock-db-v1'
const SESSION_REFS_KEY = 'sh-mock-confirmations'

export type MockDb = Persisted & { seedBookings: Booking[] }

function readPersisted(): Persisted {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) return { leads: [], ...(JSON.parse(raw) as Partial<Persisted>) } as Persisted
  } catch {
    // corrupt or unavailable storage: start fresh
  }
  return { bookings: [], users: [], sessionUserId: null, leads: [] }
}

let db: MockDb | null = null

export function getDb(): MockDb {
  if (!db) db = { ...readPersisted(), seedBookings: seedBookings(tours) }
  return db
}

export function saveDb(): void {
  if (!db) return
  const { bookings, users, sessionUserId, leads } = db
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ bookings, users, sessionUserId, leads }),
    )
  } catch {
    // storage full or blocked: data lives for this page only
  }
}

/** Test helper: forget everything the visitor created. */
export function resetMockDb(): void {
  db = null
  try {
    window.localStorage.removeItem(STORAGE_KEY)
    window.sessionStorage.removeItem(SESSION_REFS_KEY)
  } catch {
    // ignore
  }
}

export function allBookings(): Booking[] {
  const current = getDb()
  return [...current.seedBookings, ...current.bookings]
}

export function allUsers(): StoredUser[] {
  return [...seedUsers, ...getDb().users]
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

export { tours }
