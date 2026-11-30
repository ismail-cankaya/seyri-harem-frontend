import { screen } from '@testing-library/react'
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
