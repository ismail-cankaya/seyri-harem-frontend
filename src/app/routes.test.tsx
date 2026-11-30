import { screen, waitFor } from '@testing-library/react'
import { i18n } from '@/shared/i18n'
import { href, ROUTE_KEYS, type RouteKey } from '@/shared/routing'
import { renderRoute } from '@/test/renderRoute'

const sampleParams: Partial<Record<RouteKey, Record<string, string>>> = {
  tourDetail: { slug: 'ocak-umresi-2027' },
  booking: { tourSlug: 'ocak-umresi-2027' },
  bookingConfirmation: { reference: 'SH-7K4M2Q' },
  accountBooking: { reference: 'SH-7K4M2Q' },
  guideDetail: { slug: 'umre-nedir' },
}

describe('routes', () => {
  it.each(ROUTE_KEYS)('renders the %s page', async (key) => {
    renderRoute(href(key, sampleParams[key]))
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
  })

  it('renders the not found page for unknown paths', async () => {
    renderRoute('/olmayan-sayfa')
    expect(
      await screen.findByRole('heading', { level: 1, name: i18n.t('notFound.title') }),
    ).toBeInTheDocument()
  })
})

describe('page metadata', () => {
  it('gives every route a unique title and keeps personal pages out of search', async () => {
    const titles = new Map<string, string>()
    for (const key of ROUTE_KEYS) {
      const { unmount } = renderRoute(href(key, sampleParams[key]))
      await screen.findByRole('heading', { level: 1 })
      await waitFor(() => expect(document.title).not.toBe(''))
      // Exactly one <title>: the layout's default or the page's own.
      expect(document.head.querySelectorAll('title')).toHaveLength(1)
      // Account pages redirect signed-out visitors to the login page and the old packages page
      // redirects to the tours page; they share the target's title here.
      if (!['account', 'accountBooking', 'accountProfile', 'packages'].includes(key))
        titles.set(key, document.title)
      const robots = document.head.querySelector('meta[name="robots"]')?.getAttribute('content')
      if (['booking', 'login', 'account', 'bookingLookup'].includes(key)) {
        expect(robots).toContain('noindex')
      }
      unmount()
    }
    const values = [...titles.values()]
    expect(new Set(values).size).toBe(values.length)
  })

  it('adds structured data to the home page', async () => {
    renderRoute('/')
    await screen.findByRole('heading', { level: 1 })
    const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) =>
      JSON.parse(s.textContent ?? '{}'),
    )
    expect(ld.some((item) => item['@type'] === 'TravelAgency')).toBe(true)
  })
})
