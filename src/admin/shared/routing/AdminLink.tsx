import { Link, NavLink, type LinkProps, type NavLinkProps } from 'react-router'
import { adminHref, type AdminQuery, type AdminRouteKey } from './paths'

type Target = {
  to: AdminRouteKey
  params?: Record<string, string | number>
  query?: AdminQuery
}

/** Link to an admin screen by route key. */
export function AdminLink({ to, params, query, ...props }: Target & Omit<LinkProps, 'to'>) {
  return <Link to={adminHref(to, params, query)} {...props} />
}

/** NavLink to an admin screen; `end` defaults to true for the dashboard root. */
export function AdminNavLink({ to, params, query, ...props }: Target & Omit<NavLinkProps, 'to'>) {
  return <NavLink to={adminHref(to, params, query)} end={to === 'dashboard'} {...props} />
}
