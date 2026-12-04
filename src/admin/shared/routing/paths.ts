/**
 * Admin route table (ADR-0006): English, never locale-prefixed. Code links by key through
 * `adminHref`; no admin path is written anywhere else.
 */
export const ADMIN_PATHS = {
  login: '/admin/login',
  dashboard: '/admin',
  calendar: '/admin/calendar',
  bookings: '/admin/bookings',
  bookingNew: '/admin/bookings/new',
  bookingDetail: '/admin/bookings/:reference',
  tours: '/admin/tours',
  tourNew: '/admin/tours/new',
  tourEdit: '/admin/tours/:id',
  manifest: '/admin/tours/:id/manifest',
  rooming: '/admin/tours/:id/rooming',
  payments: '/admin/payments',
  customers: '/admin/customers',
  customerDetail: '/admin/customers/:id',
  content: '/admin/content',
  contentFaq: '/admin/content/faq',
  contentGuides: '/admin/content/guides',
  contentTestimonials: '/admin/content/testimonials',
  contentAnnouncement: '/admin/content/announcement',
  settings: '/admin/settings',
} as const

export type AdminRouteKey = keyof typeof ADMIN_PATHS

export const ADMIN_ROOT = ADMIN_PATHS.dashboard

export type AdminQuery = Record<string, string | number | boolean | null | undefined>

/** Builds an admin URL; throws on a missing param so broken links fail in tests. */
export function adminHref(
  key: AdminRouteKey,
  params: Record<string, string | number> = {},
  query: AdminQuery = {},
): string {
  const path = ADMIN_PATHS[key].replace(/:([A-Za-z]+)/g, (_, name: string) => {
    const value = params[name]
    if (value === undefined || value === '') {
      throw new Error(`adminHref("${key}"): missing route param "${name}"`)
    }
    return encodeURIComponent(String(value))
  })
  const search = new URLSearchParams()
  for (const [name, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '' || value === false) continue
    search.set(name, String(value))
  }
  const queryString = search.toString()
  return queryString ? `${path}?${queryString}` : path
}

/**
 * Pattern relative to `/admin`, for the panel's own `<Routes>` that render under the app's
 * `/admin/*` route.
 */
export function adminRoutePattern(key: AdminRouteKey): string {
  const relative = ADMIN_PATHS[key].slice(ADMIN_ROOT.length).replace(/^\//, '')
  return relative === '' ? '/' : relative
}
