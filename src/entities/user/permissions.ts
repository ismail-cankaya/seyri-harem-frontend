import type { UserRole } from './model'

/**
 * What a role may do in the admin panel (ADR-0004). The panel hides what a role cannot use;
 * the backend enforces the same table with Laravel policies.
 */
export type Permission =
  | 'panel.access'
  | 'bookings.manage'
  | 'payments.record'
  | 'tours.manage'
  | 'content.manage'
  | 'settings.manage'
  | 'users.manage'
  | 'data.export'

const STAFF: Permission[] = ['panel.access', 'bookings.manage', 'payments.record']

const GRANTS: Record<UserRole, ReadonlySet<Permission>> = {
  customer: new Set(),
  staff: new Set(STAFF),
  admin: new Set<Permission>([
    ...STAFF,
    'tours.manage',
    'content.manage',
    'settings.manage',
    'users.manage',
    'data.export',
  ]),
}

export function can(role: UserRole | null | undefined, permission: Permission): boolean {
  return role ? GRANTS[role].has(permission) : false
}
