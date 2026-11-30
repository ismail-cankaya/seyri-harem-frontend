import booking from '@/locales/tr/booking.json'
import common from '@/locales/tr/common.json'
import domain from '@/locales/tr/domain.json'

/**
 * Translation resources per locale and namespace. Each feature owns a namespace file in
 * src/locales/<locale>/<namespace>.json; register it here.
 */
export const resources = {
  tr: { common, domain, booking },
} as const

export type Namespace = keyof (typeof resources)['tr']
