import { DEFAULT_LOCALE, type Locale } from './locales'
import { ROUTE_PATHS, type RouteKey } from './routes'

export type RouteParams = Record<string, string | number>
export type RouteQuery = Record<string, string | number | boolean | null | undefined>

/** Prefixes a path with its locale segment; the default locale stays unprefixed. */
export function localizePath(path: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE) return path
  return path === '/' ? `/${locale}` : `/${locale}${path}`
}

/** Route pattern (with :params) for a key in a locale, as used by the router. */
export function routePattern(key: RouteKey, locale: Locale = DEFAULT_LOCALE): string {
  return localizePath(ROUTE_PATHS[locale][key], locale)
}

/**
 * Builds a URL for a route key. Throws when a required param is missing so broken links fail
 * loudly in development and tests. Empty query values are dropped.
 */
export function href(
  key: RouteKey,
  params: RouteParams = {},
  options: { locale?: Locale; query?: RouteQuery; hash?: string } = {},
): string {
  const locale = options.locale ?? DEFAULT_LOCALE
  const path = routePattern(key, locale).replace(/:([A-Za-z]+)/g, (_, name: string) => {
    const value = params[name]
    if (value === undefined || value === '') {
      throw new Error(`href("${key}"): missing route param "${name}"`)
    }
    return encodeURIComponent(String(value))
  })

  const search = new URLSearchParams()
  for (const [name, value] of Object.entries(options.query ?? {})) {
    if (value === undefined || value === null || value === '' || value === false) continue
    search.set(name, String(value))
  }
  const query = search.toString()

  return `${path}${query ? `?${query}` : ''}${options.hash ? `#${options.hash}` : ''}`
}
