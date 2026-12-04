import type { PhotoKey } from '@/shared/config/photos'
import type { ISODate } from '@/shared/lib/date'
import type { Currency } from '@/shared/lib/money'

export type PackageTier = 'economy' | 'comfort' | 'premium'
export type TourStatus = 'draft' | 'published' | 'closed' | 'completed'

/** ADR-0005: `selectable` lets guests pick private rooms and/or shared beds; `fixed` packages
 * define the room type and guests only choose how many travel. */
export type RoomMode = 'selectable' | 'fixed'

export type RoomType = 'quad' | 'triple' | 'double' | 'single'

/**
 * A hotel the company works with. Tours carry their hotels embedded (the API resolves
 * `tour_hotels` → `Hotel`); `id` is the hotel's own key so the admin can reuse one across tours.
 */
export type Hotel = {
  id: string
  name: string
  city: 'makkah' | 'madinah'
  stars: number
  /** Walking distance to the Haram in metres. */
  distanceToHaramM: number
  /** Walking time to the Haram in minutes. */
  walkMinutes: number
  /** Closest gate of the Haram, as guests will see it on signs. */
  nearestGate: string | null
  features: string[]
  /** Photos of the hotel; representative photos of the area until the client sends real ones. */
  photos: PhotoKey[]
  location: { lat: number; lng: number }
  /** Name and details are an example until the client confirms the hotel. */
  sample: boolean
}

/** Room inventory of one room type in one tour (ADR-0005 `TourRoomType`). */
export type TourRoom = {
  id: string
  roomType: RoomType
  /** Beds per room. */
  capacity: number
  /** Rooms of this type held for the tour. */
  roomCount: number
  /** Price of the whole room (private). `null` = not sold privately. */
  privatePrice: number | null
  /** Per-person price of a shared bed; in `fixed` tours, the per-person package price.
   * `null` = not sold per bed. */
  sharedPrice: number | null
  /** Per-child price (2–11) where a child is charged per person. */
  childPrice: number
  /** Per-infant price (0–1). Infants share a bed and do not take a seat. */
  infantPrice: number
  features: string[]
  hotels?: { makkah?: string; madinah?: string }
}

export type ExtraPricing = 'per_person' | 'per_booking'

export type TourExtra = {
  id: string
  name: string
  description: string
  price: number
  pricing: ExtraPricing
  maxQuantity?: number
}

export type ItineraryDay = {
  day: number
  title: string
  description: string
}

export type Tour = {
  id: string
  slug: string
  title: string
  summary: string
  packageTier: PackageTier
  status: TourStatus
  startDate: ISODate
  endDate: ISODate
  makkahNights: number
  madinahNights: number
  departureCity: string
  airline: string
  /** Flight seats. Infants do not take a seat. */
  seatCapacity: number
  currency: Currency
  /** Share of the total paid up front, e.g. 0.5. */
  depositRate: number
  /** Number of equal installments for the remaining balance. */
  installmentCount: number
  roomMode: RoomMode
  rooms: TourRoom[]
  extras: TourExtra[]
  hotels: Hotel[]
  includes: string[]
  excludes: string[]
  highlights: string[]
  visits: string[]
  itinerary: ItineraryDay[]
  /** Caption of the photo that belongs here until real photography is supplied. */
  photoCaption: string
}

/** Open for booking: published and departing after `today`. */
export function isBookable(tour: Pick<Tour, 'status' | 'startDate'>, today: ISODate): boolean {
  return tour.status === 'published' && tour.startDate > today
}

export function totalNights(tour: Pick<Tour, 'makkahNights' | 'madinahNights'>): number {
  return tour.makkahNights + tour.madinahNights
}

export function findRoom(tour: Pick<Tour, 'rooms'>, roomId: string): TourRoom | undefined {
  return tour.rooms.find((room) => room.id === roomId)
}

/** Lowest per-person price a guest can pay on this tour, for "…'den itibaren" labels. */
export function startingPrice(tour: Pick<Tour, 'rooms'>): number | null {
  const prices = tour.rooms.flatMap((room) => {
    const options: number[] = []
    if (room.sharedPrice !== null) options.push(room.sharedPrice)
    if (room.privatePrice !== null) options.push(Math.round(room.privatePrice / room.capacity))
    return options
  })
  return prices.length > 0 ? Math.min(...prices) : null
}

/**
 * Statuses staff can move a tour to. A draft goes on sale only before departure; a tour on
 * sale can close and reopen; it returns to draft only while nothing is sold (the site would
 * otherwise lose a page guests booked from); a departed tour is marked completed.
 */
export function tourStatusTargets(
  tour: Pick<Tour, 'status' | 'startDate' | 'endDate'>,
  hasActiveBookings: boolean,
  today: ISODate,
): TourStatus[] {
  const departed = tour.startDate <= today
  const returned = tour.endDate < today
  switch (tour.status) {
    case 'draft':
      return departed ? [] : ['published']
    case 'published':
    case 'closed': {
      const targets: TourStatus[] = []
      if (tour.status === 'published') targets.push('closed')
      else if (!departed) targets.push('published')
      if (!hasActiveBookings && !departed) targets.push('draft')
      if (returned) targets.push('completed')
      return targets
    }
    case 'completed':
      return []
  }
}
