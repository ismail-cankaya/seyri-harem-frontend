import type { PackageTier } from '@/entities/tour'
import type { RouteQuery } from '@/shared/routing'

export type TourView = 'calendar' | 'list'

/** Tours page mode: browse by package (default) or by date on the calendar/list. */
export type ToursBy = 'package' | 'date'

/** Tour search state; lives in the URL query (ADR-0006: English, language-neutral keys). */
export type TourSearch = {
  month: string | null
  package: PackageTier | null
  adults: number
  children: number
  infants: number
  view: TourView
  by: ToursBy
}

export const DEFAULT_SEARCH: TourSearch = {
  month: null,
  package: null,
  adults: 2,
  children: 0,
  infants: 0,
  view: 'calendar',
  by: 'package',
}

export const GUEST_LIMITS = {
  adults: { min: 1, max: 9 },
  children: { min: 0, max: 8 },
  infants: { min: 0, max: 4 },
} as const

const PACKAGES: PackageTier[] = ['economy', 'comfort', 'premium']

function clampInt(value: string | null, min: number, max: number, fallback: number): number {
  const parsed = Number.parseInt(value ?? '', 10)
  if (Number.isNaN(parsed)) return fallback
  return Math.min(max, Math.max(min, parsed))
}

/**
 * `?by=` wins; older links that carry a month or the list view (phase 1) open the date view.
 * Everything else opens the packages.
 */
function parseBy(params: URLSearchParams): ToursBy {
  const by = params.get('by')
  if (by === 'date' || by === 'package') return by
  return params.has('month') || params.get('view') === 'list' ? 'date' : 'package'
}

export function parseSearch(params: URLSearchParams): TourSearch {
  const month = params.get('month')
  const pkg = params.get('package')
  return {
    month: month && /^\d{4}-\d{2}$/.test(month) ? month : null,
    package: PACKAGES.includes(pkg as PackageTier) ? (pkg as PackageTier) : null,
    adults: clampInt(
      params.get('adults'),
      GUEST_LIMITS.adults.min,
      GUEST_LIMITS.adults.max,
      DEFAULT_SEARCH.adults,
    ),
    children: clampInt(params.get('children'), 0, GUEST_LIMITS.children.max, 0),
    infants: clampInt(params.get('infants'), 0, GUEST_LIMITS.infants.max, 0),
    view: params.get('view') === 'list' ? 'list' : 'calendar',
    by: parseBy(params),
  }
}

/** Query for `href('tours', …)`; defaults are left out to keep shared links short. */
export function searchToQuery(search: TourSearch): RouteQuery {
  return {
    by: search.by === 'date' ? 'date' : undefined,
    month: search.month,
    package: search.package,
    adults: search.adults === DEFAULT_SEARCH.adults ? undefined : search.adults,
    children: search.children || undefined,
    infants: search.infants || undefined,
    view: search.view === 'list' ? 'list' : undefined,
  }
}

/** Guests who take a seat and a bed. */
export function seatedOf(search: Pick<TourSearch, 'adults' | 'children'>): number {
  return search.adults + search.children
}
