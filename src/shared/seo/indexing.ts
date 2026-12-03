import type { RouteKey } from '@/shared/routing/routes'

/**
 * Personal or transactional pages: `noindex` in their meta and left out of the sitemap.
 * Plain data so the build-time sitemap can read it without loading React.
 */
export const NOINDEX_ROUTES: ReadonlySet<RouteKey> = new Set([
  'booking',
  'bookingConfirmation',
  'bookingLookup',
  'login',
  'register',
  'forgotPassword',
  'account',
  'accountBooking',
  'accountProfile',
])

/** Routes that only redirect elsewhere; they never appear in the sitemap. */
export const REDIRECT_ROUTES: ReadonlySet<RouteKey> = new Set(['packages'])
