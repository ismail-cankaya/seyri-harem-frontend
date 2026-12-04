import type { LucideIcon } from 'lucide-react'
import {
  CalendarRange,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Map,
  Settings,
  Users,
  Wallet,
} from 'lucide-react'
import type { Permission } from '@/entities/user'
import type { AdminRouteKey } from '@/admin/shared/routing'

export type NavItem = {
  key:
    | 'dashboard'
    | 'calendar'
    | 'bookings'
    | 'payments'
    | 'customers'
    | 'tours'
    | 'content'
    | 'settings'
  to: AdminRouteKey
  icon: LucideIcon
  /** Hidden from roles without it (ADR-0004). */
  permission: Permission
}

export type NavGroup = {
  key: 'overview' | 'sales' | 'operations' | 'site'
  items: NavItem[]
}

export const NAVIGATION: NavGroup[] = [
  {
    key: 'overview',
    items: [
      { key: 'dashboard', to: 'dashboard', icon: LayoutDashboard, permission: 'panel.access' },
      { key: 'calendar', to: 'calendar', icon: CalendarRange, permission: 'panel.access' },
    ],
  },
  {
    key: 'sales',
    items: [
      { key: 'bookings', to: 'bookings', icon: ClipboardList, permission: 'bookings.manage' },
      { key: 'payments', to: 'payments', icon: Wallet, permission: 'payments.record' },
      { key: 'customers', to: 'customers', icon: Users, permission: 'bookings.manage' },
    ],
  },
  {
    key: 'operations',
    items: [{ key: 'tours', to: 'tours', icon: Map, permission: 'tours.manage' }],
  },
  {
    key: 'site',
    items: [
      { key: 'content', to: 'content', icon: FileText, permission: 'content.manage' },
      { key: 'settings', to: 'settings', icon: Settings, permission: 'settings.manage' },
    ],
  },
]
