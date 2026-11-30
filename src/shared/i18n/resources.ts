import common from '@/locales/tr/common.json'

/**
 * Translation resources per locale and namespace. Each feature owns a namespace file in
 * src/locales/<locale>/<namespace>.json; register it here.
 */
export const resources = {
  tr: { common },
} as const

export type Namespace = keyof (typeof resources)['tr']
