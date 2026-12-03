import {
  BadgeCheck,
  BookOpen,
  Contact,
  Cookie,
  CalendarDays,
  FileLock,
  Images,
  FilePen,
  Layers,
  ListChecks,
  MessageCircleQuestionMark,
  Phone,
  Plane,
  ShieldCheck,
  TicketCheck,
  Users,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import type { RouteKey, RouteQuery } from '@/shared/routing'

/**
 * Site navigation in one place. The header shows `PRIMARY_NAV`; everything else lives in the
 * grouped menu panel. A new page = one line in a group with its icon (labels in `common.json`
 * under `menu`).
 */
export type PrimaryNavItem = {
  to: RouteKey
  label: 'tours' | 'guides' | 'about' | 'contact'
  /** Shown beside the link in the menu panel on phones; the desktop header stays text only. */
  icon: LucideIcon
  /** Highlighted quietly in the header: the page most visitors come for. */
  featured?: boolean
}

export const PRIMARY_NAV: PrimaryNavItem[] = [
  { to: 'tours', label: 'tours', icon: Plane, featured: true },
  { to: 'guides', label: 'guides', icon: BookOpen },
  { to: 'about', label: 'about', icon: Users },
  { to: 'contact', label: 'contact', icon: Phone },
]

export type MenuLinkKey =
  | 'allTours'
  | 'byPackage'
  | 'byDate'
  | 'lookup'
  | 'groupRequest'
  | 'guides'
  | 'preparation'
  | 'faq'
  | 'about'
  | 'team'
  | 'gallery'
  | 'assurance'
  | 'contact'
  | 'privacy'
  | 'dataProtection'
  | 'distanceSales'
  | 'cookiePolicy'

/** Links that carry a one-line description (`menu.descriptions`). */
export type DescribedLinkKey =
  'allTours' | 'byPackage' | 'byDate' | 'lookup' | 'groupRequest' | 'guides' | 'preparation' | 'faq'

export type MenuLink = {
  key: MenuLinkKey
  to: RouteKey
  icon: LucideIcon
  query?: RouteQuery
  /** Translation key of an anchor on the target page, e.g. the comparison table. */
  anchor?: 'tours:compare.anchor'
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
      { key: 'allTours', to: 'tours', icon: Plane, description: 'allTours' },
      {
        key: 'byPackage',
        to: 'tours',
        icon: Layers,
        query: { by: 'package' },
        anchor: 'tours:compare.anchor',
        description: 'byPackage',
      },
      {
        key: 'byDate',
        to: 'tours',
        icon: CalendarDays,
        query: { by: 'date' },
        description: 'byDate',
      },
      {
        key: 'groupRequest',
        to: 'groupRequest',
        icon: UsersRound,
        description: 'groupRequest',
      },
      { key: 'lookup', to: 'bookingLookup', icon: TicketCheck, description: 'lookup' },
    ],
  },
  {
    key: 'info',
    links: [
      { key: 'guides', to: 'guides', icon: BookOpen, description: 'guides' },
      {
        key: 'preparation',
        to: 'preparation',
        icon: ListChecks,
        description: 'preparation',
      },
      { key: 'faq', to: 'faq', icon: MessageCircleQuestionMark, description: 'faq' },
    ],
    withGuides: true,
  },
  {
    key: 'company',
    links: [
      { key: 'about', to: 'about', icon: Users },
      { key: 'team', to: 'team', icon: Contact },
      { key: 'gallery', to: 'gallery', icon: Images },
      { key: 'assurance', to: 'assurance', icon: BadgeCheck },
      { key: 'contact', to: 'contact', icon: Phone },
      { key: 'privacy', to: 'privacy', icon: ShieldCheck },
      { key: 'dataProtection', to: 'dataProtection', icon: FileLock },
      { key: 'distanceSales', to: 'distanceSales', icon: FilePen },
      { key: 'cookiePolicy', to: 'cookiePolicy', icon: Cookie },
    ],
  },
]
