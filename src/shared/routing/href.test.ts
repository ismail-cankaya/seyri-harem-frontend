import { href, localizePath, routePattern } from './href'
import { ROUTE_KEYS, ROUTE_PATHS } from './routes'

describe('href', () => {
  it('builds turkish paths for the default locale without a prefix', () => {
    expect(href('tours')).toBe('/umre-turlari')
    expect(href('tourDetail', { slug: 'ocak-umresi-2027' })).toBe('/umre-turlari/ocak-umresi-2027')
  })

  it('encodes params and appends non-empty query values', () => {
    expect(
      href(
        'tours',
        {},
        { query: { month: '2027-01', adults: 2, package: '', view: undefined, flexible: false } },
      ),
    ).toBe('/umre-turlari?month=2027-01&adults=2')
    expect(href('accountBooking', { reference: 'SH-7K4M2Q' }, { hash: 'odeme' })).toBe(
      '/hesabim/rezervasyonlar/SH-7K4M2Q#odeme',
    )
  })

  it('throws when a required param is missing', () => {
    expect(() => href('tourDetail')).toThrow('missing route param "slug"')
  })

  it('prefixes non-default locales', () => {
    // Only TR is enabled; the prefix rule is exercised directly.
    expect(localizePath('/tours', 'en' as never)).toBe('/en/tours')
    expect(localizePath('/', 'en' as never)).toBe('/en')
    expect(routePattern('home')).toBe('/')
  })

  it('has a unique path for every route key', () => {
    const paths = ROUTE_KEYS.map((key) => ROUTE_PATHS.tr[key])
    expect(new Set(paths).size).toBe(paths.length)
  })
})

describe('safeReturnTo', () => {
  it('keeps same-site paths and rejects everything else', async () => {
    const { safeReturnTo } = await import('./returnTo')
    expect(safeReturnTo('/hesabim', '/')).toBe('/hesabim')
    expect(safeReturnTo('//evil.test', '/')).toBe('/')
    expect(safeReturnTo('https://evil.test', '/')).toBe('/')
    expect(safeReturnTo(String.raw`/\evil.test`, '/')).toBe('/')
    expect(safeReturnTo(null, '/hesabim')).toBe('/hesabim')
  })
})
