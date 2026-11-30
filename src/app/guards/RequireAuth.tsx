import { Navigate, Outlet, useLocation } from 'react-router'
import { useSessionQuery } from '@/entities/api'
import { useLocalizedHref } from '@/shared/routing'

/**
 * Sends signed-out visitors to the login page and back afterwards. UX only: the API enforces
 * access on every request (ADR-0004).
 */
export function RequireAuth() {
  const { data: user, isPending } = useSessionQuery()
  const location = useLocation()
  const localizedHref = useLocalizedHref()

  if (isPending) return <div aria-busy="true" className="min-h-[50vh]" />
  if (!user) {
    const returnTo = `${location.pathname}${location.search}`
    return <Navigate to={localizedHref('login', {}, { query: { returnTo } })} replace />
  }
  return <Outlet />
}
