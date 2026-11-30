import { useTranslation } from 'react-i18next'
import { useMatches } from 'react-router'
import { ROUTE_KEYS, type RouteKey } from '@/shared/routing'
import { PageMeta } from '@/shared/seo'

/** Pages that render their own PageMeta (dynamic titles or structured data). */
const OWN_META: ReadonlySet<RouteKey> = new Set([
  'home',
  'tourDetail',
  'guideDetail',
  'faq',
  // These can render a 404 for an unknown record; the page decides which meta applies.
  'booking',
  'bookingConfirmation',
  'accountBooking',
])

/** Personal or transactional pages stay out of search results. */
const NOINDEX: ReadonlySet<RouteKey> = new Set([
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

/** Default title/description per route key, from the localized route id ("tr:tours"). */
export function RouteMeta() {
  const { t } = useTranslation(['common', 'seo'])
  const matches = useMatches()
  const key = matches.at(-1)?.id.split(':')[1] as RouteKey | undefined
  if (!key || !ROUTE_KEYS.includes(key) || OWN_META.has(key)) return null

  const descriptions = t('seo:descriptions', { returnObjects: true }) as Record<string, string>
  return (
    <PageMeta
      title={t(`pages.${key}`)}
      description={descriptions[key] ?? descriptions.default}
      noindex={NOINDEX.has(key)}
    />
  )
}
