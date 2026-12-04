import type { TourWithAvailability } from '@/entities/api'
import { startingPrice, type PackageTier } from '@/entities/tour'
import type { PhotoKey } from '@/shared/config/photos'

/** The photograph that represents each package. */
export const PACKAGE_PHOTOS: Record<PackageTier, PhotoKey> = {
  economy: 'packageEconomy',
  comfort: 'packageComfort',
  premium: 'packagePremium',
}

/** The cheapest starting price among the given tours, with the tour it belongs to. */
export function lowestPrice(tours: TourWithAvailability[]) {
  const priced = tours
    .map((tour) => ({ tour, price: startingPrice(tour) }))
    .filter((entry): entry is { tour: TourWithAvailability; price: number } => entry.price !== null)
  if (priced.length === 0) return null
  return priced.reduce((low, entry) => (entry.price < low.price ? entry : low))
}
