import type { PackageTier } from '@/entities/tour'
import type { PhotoKey } from '@/shared/config/photos'

/** The photograph that represents each package. */
export const PACKAGE_PHOTOS: Record<PackageTier, PhotoKey> = {
  economy: 'packageEconomy',
  comfort: 'packageComfort',
  premium: 'packagePremium',
}
