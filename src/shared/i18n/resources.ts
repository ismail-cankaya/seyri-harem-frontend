import account from '@/locales/tr/account.json'
import auth from '@/locales/tr/auth.json'
import booking from '@/locales/tr/booking.json'
import common from '@/locales/tr/common.json'
import domain from '@/locales/tr/domain.json'
import guides from '@/locales/tr/guides.json'
import home from '@/locales/tr/home.json'
import leads from '@/locales/tr/leads.json'
import pages from '@/locales/tr/pages.json'
import seo from '@/locales/tr/seo.json'
import tourDetail from '@/locales/tr/tourDetail.json'
import tours from '@/locales/tr/tours.json'

/**
 * Translation resources per locale and namespace. Each feature owns a namespace file in
 * src/locales/<locale>/<namespace>.json; register it here.
 */
export const resources = {
  tr: {
    account,
    auth,
    common,
    domain,
    booking,
    guides,
    home,
    leads,
    pages,
    seo,
    tours,
    tourDetail,
  },
} as const

export type Namespace = keyof (typeof resources)['tr']
