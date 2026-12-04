import { Navigate, Outlet, useLocation } from 'react-router'
import { useSessionQuery } from '@/entities/api'
import { can, type Permission } from '@/entities/user'
import { adminHref } from '@/admin/shared/routing'
import { PageLoading } from '@/admin/shared/ui'
import { AccessDenied } from './AccessDenied'

/**
 * Panel gate: signed-out users go to the admin login and come back; customers see an
 * explanation. UX only: every admin API call is authorised on the server (ADR-0004).
 */
export function RequireStaff() {
  const { data: user, isPending } = useSessionQuery()
  const location = useLocation()

  if (isPending) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <PageLoading rows={3} />
      </div>
    )
  }
  if (!user) {
    const returnTo = `${location.pathname}${location.search}`
    return <Navigate to={adminHref('login', {}, { returnTo })} replace />
  }
  if (!can(user.role, 'panel.access')) return <AccessDenied reason="account" />
  return <Outlet />
}

/** Screen-level gate inside the panel (e.g. tours and settings are admin-only). */
export function RequirePermission({ permission }: { permission: Permission }) {
  const { data: user } = useSessionQuery()
  if (!can(user?.role, permission)) return <AccessDenied reason="role" />
  return <Outlet />
}
