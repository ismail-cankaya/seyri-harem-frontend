import { isBookable } from '@/entities/tour'
import { guides } from '@/mocks/content'
import { site } from '@/shared/config/site'
import { tours } from '@/mocks/tours'
import { href } from '@/shared/routing/href'
import { ROUTE_KEYS, ROUTE_PATHS } from '@/shared/routing/routes'
import { NOINDEX_ROUTES, REDIRECT_ROUTES } from '@/shared/seo/indexing'

/**
 * Paths listed in sitemap.xml: every indexable static page, upcoming tours and guide articles.
 * Read at build time by the sitemap plugin in vite.config.ts. Draft stage: tours and guides come
 * from the mock fixtures; with the real API (phase 8) the list is built from the API instead.
 */
export function sitemapPaths(today: string): string[] {
  const staticPaths = ROUTE_KEYS.filter(
    (key) =>
      !NOINDEX_ROUTES.has(key) && !REDIRECT_ROUTES.has(key) && !ROUTE_PATHS.tr[key].includes(':'),
  ).map((key) => href(key))
  const tourPaths = tours
    .filter((tour) => isBookable(tour, today))
    .map((tour) => href('tourDetail', { slug: tour.slug }))
  const guidePaths = guides.map((guide) => href('guideDetail', { slug: guide.slug }))
  return [...staticPaths, ...tourPaths, ...guidePaths]
}

export function sitemapXml(today: string): string {
  const urls = sitemapPaths(today)
    .map((path) => `  <url><loc>${site.url}${path}</loc></url>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}
