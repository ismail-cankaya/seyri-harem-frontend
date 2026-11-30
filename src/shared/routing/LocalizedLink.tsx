import { Link, NavLink, type LinkProps, type NavLinkProps } from 'react-router'
import type { RouteParams, RouteQuery } from './href'
import type { RouteKey } from './routes'
import { useLocalizedHref } from './useHref'

type Target = {
  to: RouteKey
  params?: RouteParams
  query?: RouteQuery
  hash?: string
}

/** Link by route key in the active locale (ADR-0006). */
export function LocalizedLink({
  to,
  params,
  query,
  hash,
  ...props
}: Target & Omit<LinkProps, 'to'>) {
  const localizedHref = useLocalizedHref()
  return <Link to={localizedHref(to, params, { query, hash })} {...props} />
}

/** NavLink by route key; exposes the active state for navigation menus. */
export function LocalizedNavLink({
  to,
  params,
  query,
  hash,
  ...props
}: Target & Omit<NavLinkProps, 'to'>) {
  const localizedHref = useLocalizedHref()
  return <NavLink to={localizedHref(to, params, { query, hash })} {...props} />
}
