import type { RouteKey, RouteQuery } from '@/shared/routing'

/**
 * Site navigation in one place. The header shows `PRIMARY_NAV`; everything else lives in the
 * grouped menu panel. A new page = one line in a group (labels in `common.json` under `menu`).
 */
export type PrimaryNavItem = {
  to: RouteKey
  label: 'tours' | 'guides' | 'about' | 'contact'
  /** Highlighted quietly in the header: the page most visitors come for. */
  featured?: boolean
}

export const PRIMARY_NAV: PrimaryNavItem[] = [
  { to: 'tours', label: 'tours', featured: true },
  { to: 'guides', label: 'guides' },
  { to: 'about', label: 'about' },
  { to: 'contact', label: 'contact' },
]

export type MenuLinkKey =
  | 'allTours'
  | 'byPackage'
  | 'byDate'
  | 'lookup'
  | 'guides'
  | 'faq'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'dataProtection'
  | 'distanceSales'

/** Links that carry a one-line description (`menu.descriptions`). */
export type DescribedLinkKey = 'allTours' | 'byPackage' | 'byDate' | 'lookup' | 'guides' | 'faq'

export type MenuLink = {
  key: MenuLinkKey
  to: RouteKey
  query?: RouteQuery
  /** One-line description shown under the label. */
  description?: DescribedLinkKey
}

export type MenuGroup = {
  key: 'tours' | 'info' | 'company'
  links: MenuLink[]
  /** The info group lists the latest guide articles under its links. */
  withGuides?: boolean
}

export const MENU_GROUPS: MenuGroup[] = [
  {
    key: 'tours',
    links: [
      { key: 'allTours', to: 'tours', description: 'allTours' },
      { key: 'byPackage', to: 'tours', query: { by: 'package' }, description: 'byPackage' },
      { key: 'byDate', to: 'tours', query: { by: 'date' }, description: 'byDate' },
      { key: 'lookup', to: 'bookingLookup', description: 'lookup' },
    ],
  },
  {
    key: 'info',
    links: [
      { key: 'guides', to: 'guides', description: 'guides' },
      { key: 'faq', to: 'faq', description: 'faq' },
    ],
    withGuides: true,
  },
  {
    key: 'company',
    links: [
      { key: 'about', to: 'about' },
      { key: 'contact', to: 'contact' },
      { key: 'privacy', to: 'privacy' },
      { key: 'dataProtection', to: 'dataProtection' },
      { key: 'distanceSales', to: 'distanceSales' },
    ],
  },
]
