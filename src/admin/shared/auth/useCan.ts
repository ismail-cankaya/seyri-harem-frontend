import { useSessionQuery } from '@/entities/api'
import { can, type Permission } from '@/entities/user'

/** Whether the signed-in panel user may do this (UX only; the API enforces it). */
export function useCan(permission: Permission): boolean {
  const { data: user } = useSessionQuery()
  return can(user?.role, permission)
}
