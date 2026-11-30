import type { ExtraSelection } from '@/entities/booking'
import type { Tour, TourExtra } from '@/entities/tour'

/** Upper bound for an extra: per-person extras cannot exceed the seated guests. */
export function extraMax(extra: TourExtra, seated: number): number {
  return extra.pricing === 'per_person' ? seated : (extra.maxQuantity ?? 1)
}

/** Drops quantities that no longer fit after the party got smaller. */
export function clampExtras(
  tour: Pick<Tour, 'extras'>,
  extras: ExtraSelection[],
  seated: number,
): ExtraSelection[] {
  return extras.flatMap((selection) => {
    const extra = tour.extras.find((item) => item.id === selection.extraId)
    if (!extra) return []
    const quantity = Math.min(selection.quantity, extraMax(extra, seated))
    return quantity > 0 ? [{ ...selection, quantity }] : []
  })
}
