import { sitemapPaths, sitemapXml } from './sitemap'

describe('sitemap', () => {
  const paths = sitemapPaths('2026-11-30')

  it('lists public pages, upcoming tours and guides', () => {
    expect(paths).toContain('/')
    expect(paths).toContain('/umre-turlari')
    expect(paths).toContain('/umre-turlari/ocak-umresi-2027')
    expect(paths).toContain('/bilgi-merkezi/umre-nedir')
  })

  it('leaves out personal pages, redirects and past tours', () => {
    expect(paths).not.toContain('/hesabim')
    expect(paths).not.toContain('/giris')
    expect(paths).not.toContain('/rezervasyon-sorgula')
    expect(paths).not.toContain('/paketler')
    expect(paths.some((path) => path.includes(':'))).toBe(false)
    expect(paths.some((path) => path.includes('kasim'))).toBe(false)
  })

  it('writes absolute urls', () => {
    expect(sitemapXml('2026-11-30')).toContain(
      '<loc>https://seyriharemturizm.com/umre-turlari</loc>',
    )
  })
})
