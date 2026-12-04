import { z } from 'zod'
import type { TourInput } from '@/entities/api'
import type { SoldInventory } from '@/entities/booking'
import type {
  ExtraPricing,
  PackageTier,
  RoomMode,
  RoomType,
  Tour,
  TourExtra,
  TourRoom,
} from '@/entities/tour'
import type { Currency } from '@/shared/lib/money'
import { moneyInputValue, parseMoneyInput } from '@/admin/shared/lib'

/** Beds per room of each room type; the type decides the capacity. */
export const ROOM_CAPACITY: Record<RoomType, number> = { quad: 4, triple: 3, double: 2, single: 1 }
export const ROOM_TYPES = Object.keys(ROOM_CAPACITY) as RoomType[]

export type RoomValues = {
  /** Empty for a room type added in this form. */
  roomId: string
  roomType: RoomType
  roomCount: string
  privatePrice: string
  sharedPrice: string
  childPrice: string
  infantPrice: string
  features: string
}

export type ExtraValues = {
  extraId: string
  name: string
  description: string
  price: string
  pricing: ExtraPricing
  maxQuantity: string
}

export type DayValues = { day: string; title: string; description: string }

/** Every field is text as typed; `toTourInput` turns it into the API shape. */
export type TourFormValues = {
  title: string
  slug: string
  summary: string
  packageTier: PackageTier
  currency: Currency
  departureCity: string
  airline: string
  startDate: string
  endDate: string
  makkahNights: string
  madinahNights: string
  seatCapacity: string
  depositPercent: string
  installmentCount: string
  roomMode: RoomMode
  rooms: RoomValues[]
  makkahHotelId: string
  madinahHotelId: string
  extras: ExtraValues[]
  includes: string
  excludes: string
  highlights: string
  visits: string
  itinerary: DayValues[]
  photoCaption: string
}

const DAY_MS = 86_400_000

/** A whole number as typed, or null. */
export function parseCount(text: string): number | null {
  const value = text.trim()
  return /^\d+$/.test(value) ? Number(value) : null
}

/** Money as typed (minor units); unlike a payment, a price may be zero. */
export function parsePrice(text: string): number | null {
  if (/^\s*0+(?:[.,]0+)?\s*$/.test(text)) return 0
  return parseMoneyInput(text)
}

const priceText = (minor: number | null) => (minor === null ? '' : moneyInputValue(minor))

export function nightsBetween(startDate: string, endDate: string): number | null {
  const days = (Date.parse(endDate) - Date.parse(startDate)) / DAY_MS
  return Number.isInteger(days) && days > 0 ? days : null
}

const TURKISH: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }

/** URL part from a title: "Ocak Umresi 2027" → "ocak-umresi-2027". */
export function slugify(title: string): string {
  return title
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşü]/g, (char) => TURKISH[char] ?? char)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const lines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

export const emptyRoom = (roomType: RoomType = 'quad'): RoomValues => ({
  roomId: '',
  roomType,
  roomCount: '',
  privatePrice: '',
  sharedPrice: '',
  childPrice: '',
  infantPrice: '0',
  features: '',
})

export const emptyExtra = (): ExtraValues => ({
  extraId: '',
  name: '',
  description: '',
  price: '',
  pricing: 'per_person',
  maxQuantity: '',
})

export const emptyDay = (day = 1): DayValues => ({ day: String(day), title: '', description: '' })

export function toFormValues(tour?: Tour): TourFormValues {
  if (!tour) {
    return {
      title: '',
      slug: '',
      summary: '',
      packageTier: 'comfort',
      currency: 'USD',
      departureCity: 'İstanbul',
      airline: '',
      startDate: '',
      endDate: '',
      makkahNights: '',
      madinahNights: '',
      seatCapacity: '',
      depositPercent: '50',
      installmentCount: '2',
      roomMode: 'selectable',
      rooms: [emptyRoom()],
      makkahHotelId: '',
      madinahHotelId: '',
      extras: [],
      includes: '',
      excludes: '',
      highlights: '',
      visits: '',
      itinerary: [emptyDay()],
      photoCaption: '',
    }
  }
  const hotel = (city: 'makkah' | 'madinah') =>
    tour.hotels.find((candidate) => candidate.city === city)?.id ?? ''
  return {
    title: tour.title,
    slug: tour.slug,
    summary: tour.summary,
    packageTier: tour.packageTier,
    currency: tour.currency,
    departureCity: tour.departureCity,
    airline: tour.airline,
    startDate: tour.startDate,
    endDate: tour.endDate,
    makkahNights: String(tour.makkahNights),
    madinahNights: String(tour.madinahNights),
    seatCapacity: String(tour.seatCapacity),
    depositPercent: String(Math.round(tour.depositRate * 100)),
    installmentCount: String(tour.installmentCount),
    roomMode: tour.roomMode,
    rooms: tour.rooms.map((room) => ({
      roomId: room.id,
      roomType: room.roomType,
      roomCount: String(room.roomCount),
      privatePrice: priceText(room.privatePrice),
      sharedPrice: priceText(room.sharedPrice),
      childPrice: priceText(room.childPrice),
      infantPrice: priceText(room.infantPrice),
      features: room.features.join('\n'),
    })),
    makkahHotelId: hotel('makkah'),
    madinahHotelId: hotel('madinah'),
    extras: tour.extras.map((extra) => ({
      extraId: extra.id,
      name: extra.name,
      description: extra.description,
      price: priceText(extra.price),
      pricing: extra.pricing,
      maxQuantity: extra.maxQuantity === undefined ? '' : String(extra.maxQuantity),
    })),
    includes: tour.includes.join('\n'),
    excludes: tour.excludes.join('\n'),
    highlights: tour.highlights.join('\n'),
    visits: tour.visits.join('\n'),
    itinerary: tour.itinerary.map((day) => ({
      day: String(day.day),
      title: day.title,
      description: day.description,
    })),
    photoCaption: tour.photoCaption,
  }
}

/** Only call with values the schema accepted. */
export function toTourInput(values: TourFormValues): TourInput {
  const count = (text: string) => parseCount(text) ?? 0
  const money = (text: string) => (text.trim() ? parsePrice(text) : null)
  const fixed = values.roomMode === 'fixed'
  return {
    slug: values.slug.trim(),
    title: values.title.trim(),
    summary: values.summary.trim(),
    packageTier: values.packageTier,
    startDate: values.startDate,
    endDate: values.endDate,
    makkahNights: count(values.makkahNights),
    madinahNights: count(values.madinahNights),
    departureCity: values.departureCity.trim(),
    airline: values.airline.trim(),
    seatCapacity: count(values.seatCapacity),
    currency: values.currency,
    depositRate: count(values.depositPercent) / 100,
    installmentCount: count(values.installmentCount),
    roomMode: values.roomMode,
    rooms: values.rooms.map((room): Omit<TourRoom, 'id'> & { id?: string } => ({
      ...(room.roomId ? { id: room.roomId } : {}),
      roomType: room.roomType,
      capacity: ROOM_CAPACITY[room.roomType],
      roomCount: count(room.roomCount),
      privatePrice: fixed ? null : money(room.privatePrice),
      sharedPrice: money(room.sharedPrice),
      childPrice: money(room.childPrice) ?? 0,
      infantPrice: money(room.infantPrice) ?? 0,
      features: lines(room.features),
    })),
    hotelIds: [values.makkahHotelId, values.madinahHotelId].filter(Boolean),
    extras: values.extras.map((extra): Omit<TourExtra, 'id'> & { id?: string } => ({
      ...(extra.extraId ? { id: extra.extraId } : {}),
      name: extra.name.trim(),
      description: extra.description.trim(),
      price: money(extra.price) ?? 0,
      pricing: extra.pricing,
      ...(parseCount(extra.maxQuantity) ? { maxQuantity: count(extra.maxQuantity) } : {}),
    })),
    includes: lines(values.includes),
    excludes: lines(values.excludes),
    highlights: lines(values.highlights),
    visits: lines(values.visits),
    itinerary: values.itinerary
      .map((day) => ({
        day: count(day.day),
        title: day.title.trim(),
        description: day.description.trim(),
      }))
      .sort((a, b) => a.day - b.day),
    photoCaption: values.photoCaption,
  }
}

/** Error keys live in `adminTours` (`form.errors.*`); limits from sales are read from `sold`. */
export function tourFormSchema(sold: SoldInventory | null) {
  const text = z.string()
  const required = text.trim().min(1, 'form.errors.required')
  const count = (min: number, max: number, message: string) =>
    text.refine((value) => {
      const parsed = parseCount(value)
      return parsed !== null && parsed >= min && parsed <= max
    }, message)
  const optionalPrice = text.refine(
    (value) => !value.trim() || parsePrice(value) !== null,
    'form.errors.price',
  )
  const requiredPrice = text.refine((value) => parsePrice(value) !== null, 'form.errors.price')

  const room = z.object({
    roomId: text,
    roomType: z.enum(['quad', 'triple', 'double', 'single']),
    roomCount: count(1, 500, 'form.errors.roomCount'),
    privatePrice: optionalPrice,
    sharedPrice: optionalPrice,
    childPrice: requiredPrice,
    infantPrice: requiredPrice,
    features: text,
  })

  return z
    .object({
      title: text.trim().min(3, 'form.errors.title'),
      slug: text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'form.errors.slug'),
      summary: required,
      packageTier: z.enum(['economy', 'comfort', 'premium']),
      currency: z.enum(['USD', 'EUR', 'TRY']),
      departureCity: required,
      airline: required,
      startDate: text.regex(/^\d{4}-\d{2}-\d{2}$/, 'form.errors.date'),
      endDate: text.regex(/^\d{4}-\d{2}-\d{2}$/, 'form.errors.date'),
      makkahNights: count(0, 60, 'form.errors.nights'),
      madinahNights: count(0, 60, 'form.errors.nights'),
      seatCapacity: count(1, 1000, 'form.errors.seats'),
      depositPercent: count(0, 100, 'form.errors.percent'),
      installmentCount: count(0, 12, 'form.errors.installments'),
      roomMode: z.enum(['selectable', 'fixed']),
      rooms: z.array(room).min(1, 'form.errors.noRooms'),
      makkahHotelId: required,
      madinahHotelId: required,
      extras: z.array(
        z.object({
          extraId: text,
          name: required,
          description: text,
          price: requiredPrice,
          pricing: z.enum(['per_person', 'per_booking']),
          maxQuantity: text.refine(
            (value) => !value.trim() || (parseCount(value) ?? 0) >= 1,
            'form.errors.maxQuantity',
          ),
        }),
      ),
      includes: text,
      excludes: text,
      highlights: text,
      visits: text,
      itinerary: z.array(
        z.object({ day: count(1, 61, 'form.errors.day'), title: required, description: text }),
      ),
      photoCaption: text,
    })
    .superRefine((values, ctx) => {
      const issue = (path: Array<string | number>, message: string) =>
        ctx.addIssue({ code: 'custom', path, message })

      const nights = nightsBetween(values.startDate, values.endDate)
      if (values.startDate && values.endDate && nights === null) {
        issue(['endDate'], 'form.errors.endBeforeStart')
      }
      const split = (parseCount(values.makkahNights) ?? 0) + (parseCount(values.madinahNights) ?? 0)
      if (nights !== null && split !== nights) issue(['madinahNights'], 'form.errors.nightsSplit')
      if (nights !== null) {
        values.itinerary.forEach((day, index) => {
          if ((parseCount(day.day) ?? 0) > nights + 1)
            issue(['itinerary', index, 'day'], 'form.errors.day')
        })
      }

      values.rooms.forEach((room, index) => {
        if (values.roomMode === 'fixed') {
          if (!room.sharedPrice.trim())
            issue(['rooms', index, 'sharedPrice'], 'form.errors.packagePrice')
        } else if (!room.privatePrice.trim() && !room.sharedPrice.trim()) {
          issue(['rooms', index, 'privatePrice'], 'form.errors.roomPrice')
        }
        const min = room.roomId ? (sold?.rooms[room.roomId]?.rooms ?? 0) : 0
        const roomCount = parseCount(room.roomCount)
        if (roomCount !== null && roomCount < min) {
          issue(['rooms', index, 'roomCount'], 'form.errors.roomsBelowSold')
        }
      })

      const seats = parseCount(values.seatCapacity)
      if (sold && seats !== null && seats < sold.seats) {
        issue(['seatCapacity'], 'form.errors.seatsBelowSold')
      }
    })
}
