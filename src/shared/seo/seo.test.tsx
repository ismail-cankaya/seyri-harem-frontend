import { screen, waitFor, within } from '@testing-library/react'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

const t = i18n.t as unknown as (key: string) => string

function jsonLdTypes(): string[] {
  return [...document.querySelectorAll('script[type="application/ld+json"]')].map(
    (script) => (JSON.parse(script.textContent ?? '{}') as { '@type': string })['@type'],
  )
}

describe('share and structured data', () => {
  it('gives every page a share image', async () => {
    renderRoute('/hakkimizda')
    await screen.findByRole('heading', { level: 1 })
    await waitFor(() =>
      expect(document.head.querySelector('meta[property="og:image"]')).toHaveAttribute(
        'content',
        'https://seyriharemturizm.com/og/default.jpg',
      ),
    )
    expect(document.head.querySelector('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    )
  })

  it('shows a breadcrumb and article data on a guide', async () => {
    renderRoute('/bilgi-merkezi/umre-nedir')
    const trail = await screen.findByRole('navigation', { name: t('breadcrumbs') })
    expect(within(trail).getByRole('link', { name: t('pages.guides') })).toHaveAttribute(
      'href',
      '/bilgi-merkezi',
    )
    expect(within(trail).getByText('Umre nedir?')).toHaveAttribute('aria-current', 'page')
    await waitFor(() => expect(jsonLdTypes()).toEqual(['BreadcrumbList', 'Article']))
  })

  it('adds a breadcrumb trail to tour pages', async () => {
    renderRoute('/umre-turlari/ocak-umresi-2027')
    const trail = await screen.findByRole('navigation', { name: t('breadcrumbs') })
    expect(within(trail).getByRole('link', { name: t('pages.tours') })).toBeInTheDocument()
    await waitFor(() => expect(jsonLdTypes()).toContain('BreadcrumbList'))
  })
})
