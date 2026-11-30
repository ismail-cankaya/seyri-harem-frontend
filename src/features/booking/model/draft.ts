import { useCallback, useEffect, useState } from 'react'
import type { ExtraSelection, RoomAllocation } from '@/entities/booking'

export const STEPS = ['rooms', 'extras', 'guests', 'contact', 'review'] as const
export type Step = (typeof STEPS)[number]

export function parseStep(value: string | null): Step {
  return STEPS.includes(value as Step) ? (value as Step) : 'rooms'
}

/**
 * Room and extra choices survive a reload (sessionStorage, per tour). Guest identity and
 * passport data stay in memory only: personal data is not written to browser storage
 * (frontend CLAUDE.md).
 */
export type Selection = { rooms: RoomAllocation[]; extras: ExtraSelection[] }

const EMPTY: Selection = { rooms: [], extras: [] }

function storageKey(tourSlug: string) {
  return `sh-booking-${tourSlug}`
}

function read(tourSlug: string): Selection {
  try {
    const raw = window.sessionStorage.getItem(storageKey(tourSlug))
    if (raw) return { ...EMPTY, ...(JSON.parse(raw) as Selection) }
  } catch {
    // ignore unreadable drafts
  }
  return EMPTY
}

export function useSelection(tourSlug: string, initial?: () => Selection) {
  const [selection, setSelection] = useState<Selection>(() => {
    const stored = read(tourSlug)
    return stored.rooms.length === 0 && initial ? initial() : stored
  })

  useEffect(() => {
    try {
      window.sessionStorage.setItem(storageKey(tourSlug), JSON.stringify(selection))
    } catch {
      // storage unavailable: the draft lives for this page only
    }
  }, [tourSlug, selection])

  const clear = useCallback(() => {
    try {
      window.sessionStorage.removeItem(storageKey(tourSlug))
    } catch {
      // ignore
    }
  }, [tourSlug])

  return { selection, setSelection, clear }
}
