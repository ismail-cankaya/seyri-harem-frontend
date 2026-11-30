export type UserRole = 'customer' | 'staff' | 'admin'

export type User = {
  id: string
  fullName: string
  email: string
  /** E.164, required for WhatsApp contact (ADR-0004). */
  phone: string
  role: UserRole
}

export function isStaff(user: Pick<User, 'role'> | null | undefined): boolean {
  return user?.role === 'staff' || user?.role === 'admin'
}
