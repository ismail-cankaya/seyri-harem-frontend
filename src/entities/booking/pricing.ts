import type { Tour } from '@/entities/tour'
import type { Currency } from '@/shared/lib/money'
import { countGuests, type ExtraSelection, type RoomAllocation } from './model'

export type PriceLineKind =
  'privateRoom' | 'sharedBed' | 'packageAdult' | 'child' | 'infant' | 'extra' | 'discount'

/** One line of the price summary. `refId` is the room id, or the extra id for extras. */
export type PriceLine = {
  kind: PriceLineKind
  refId: string
  quantity: number
  unitPrice: number
  total: number
}

export type PriceBreakdown = {
  currency: Currency
  lines: PriceLine[]
  total: number
  deposit: number
  /** Remaining balance split into equal installments; the last one absorbs rounding. */
  installments: number[]
}

/**
 * Prices a selection (ADR-0005, provisional):
 * - private room: flat per room; children in the room are included, infants pay the infant fee
 * - shared bed: per adult
 * - fixed package: per person (adult / child / infant)
 * - extras: per person or per booking, times the chosen quantity
 * - discount: a fixed amount staff grant on a phone booking (never below zero); the deposit and
 *   installments are taken from the discounted total
 */
export function priceBooking(
  tour: Pick<
    Tour,
    'rooms' | 'extras' | 'roomMode' | 'currency' | 'depositRate' | 'installmentCount'
  >,
  rooms: RoomAllocation[],
  extras: ExtraSelection[] = [],
  discount = 0,
): PriceBreakdown {
  const lines: PriceLine[] = []
  const add = (line: Omit<PriceLine, 'total'>) => {
    if (line.quantity > 0) lines.push({ ...line, total: line.quantity * line.unitPrice })
  }

  if (tour.roomMode === 'fixed') {
    for (const room of tour.rooms) {
      const own = rooms.filter((allocation) => allocation.roomId === room.id)
      const guests = countGuests(own)
      add({
        kind: 'packageAdult',
        refId: room.id,
        quantity: guests.adults,
        unitPrice: room.sharedPrice ?? 0,
      })
      add({ kind: 'child', refId: room.id, quantity: guests.children, unitPrice: room.childPrice })
      add({
        kind: 'infant',
        refId: room.id,
        quantity: guests.infants,
        unitPrice: room.infantPrice,
      })
    }
  } else {
    for (const room of tour.rooms) {
      const own = rooms.filter((allocation) => allocation.roomId === room.id)
      const privateRooms = own.filter((allocation) => allocation.kind === 'private')
      const sharedAdults = own
        .filter((allocation) => allocation.kind === 'shared')
        .reduce((sum, allocation) => sum + allocation.adults, 0)
      const infants = countGuests(privateRooms).infants
      add({
        kind: 'privateRoom',
        refId: room.id,
        quantity: privateRooms.length,
        unitPrice: room.privatePrice ?? 0,
      })
      add({
        kind: 'sharedBed',
        refId: room.id,
        quantity: sharedAdults,
        unitPrice: room.sharedPrice ?? 0,
      })
      add({ kind: 'infant', refId: room.id, quantity: infants, unitPrice: room.infantPrice })
    }
  }

  for (const selection of extras) {
    const extra = tour.extras.find((item) => item.id === selection.extraId)
    if (!extra) continue
    add({ kind: 'extra', refId: extra.id, quantity: selection.quantity, unitPrice: extra.price })
  }

  const gross = lines.reduce((sum, line) => sum + line.total, 0)
  const cut = Math.min(Math.max(0, Math.round(discount)), gross)
  if (cut > 0) {
    lines.push({ kind: 'discount', refId: 'discount', quantity: 1, unitPrice: -cut, total: -cut })
  }
  const total = gross - cut
  const deposit = Math.round(total * tour.depositRate)
  const balance = total - deposit
  const count = Math.max(1, tour.installmentCount)
  const base = Math.floor(balance / count)
  const installments = Array.from({ length: count }, (_, i) =>
    i === count - 1 ? balance - base * (count - 1) : base,
  )

  return { currency: tour.currency, lines, total, deposit, installments }
}
