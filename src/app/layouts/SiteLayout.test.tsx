import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
// Test-only: change what the mock API returns.
import { mockApi } from '@/entities/api/mock/adapter'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

function renderHome() {
  return renderRoute('/')
}

describe('SiteLayout', () => {
  beforeEach(() => window.sessionStorage.clear())

  it('links phone and whatsapp to the configured number', async () => {
    renderHome()
    const footer = await screen.findByRole('contentinfo')
    expect(within(footer).getByRole('link', { name: '0505 769 07 51' })).toHaveAttribute(
      'href',
      'tel:+905057690751',
    )
    const whatsappLinks = screen.getAllByRole('link', { name: i18n.t('whatsapp.floating') })
    expect(whatsappLinks).toHaveLength(2)
    for (const link of whatsappLinks) {
      expect(link.getAttribute('href')).toContain('https://wa.me/905057690751?text=')
    }
  })

  it('shows the main links, phone, sign-in and sign-up in the header', async () => {
    renderHome()
    const header = await screen.findByRole('banner')
    const main = within(header).getByRole('navigation', { name: i18n.t('nav.label') })
    expect(
      within(main)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual([
      i18n.t('nav.tours'),
      i18n.t('nav.guides'),
      i18n.t('nav.about'),
      i18n.t('nav.contact'),
    ])
    expect(within(header).getByRole('link', { name: i18n.t('nav.login') })).toHaveAttribute(
      'href',
      '/giris',
    )
    expect(within(header).getByRole('link', { name: i18n.t('nav.register') })).toHaveAttribute(
      'href',
      '/kayit',
    )
    expect(within(header).getByRole('link', { name: '0505 769 07 51' })).toHaveAttribute(
      'href',
      'tel:+905057690751',
    )
  })

  it('opens the grouped menu and closes it with Escape, returning focus', async () => {
    renderHome()
    const trigger = await screen.findByRole('button', { name: i18n.t('nav.openMenu') })
    await userEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const menu = screen.getByRole('navigation', { name: i18n.t('menu.label') })
    expect(within(menu).getByRole('link', { name: /Tarih takvimi/ })).toHaveAttribute(
      'href',
      '/umre-turlari?by=date',
    )
    expect(within(menu).getByRole('link', { name: /Rezervasyon sorgula/ })).toHaveAttribute(
      'href',
      '/rezervasyon-sorgula',
    )
    expect(within(menu).getByRole('link', { name: /Paketleri karşılaştır/ })).toHaveAttribute(
      'href',
      '/umre-turlari?by=package#karsilastir',
    )
    // No two entries of the grouped menu lead to the same place (the phone-only header links
    // above the groups repeat the desktop header on purpose).
    const targets = within(menu)
      .getAllByRole('list')
      .filter((list) => list.hasAttribute('aria-labelledby'))
      .flatMap((list) => within(list).getAllByRole('link'))
      .map((link) => link.getAttribute('href'))
    expect(new Set(targets).size).toBe(targets.length)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('navigation', { name: i18n.t('menu.label') })).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('closes the menu when a link in it is followed', async () => {
    renderHome()
    await userEvent.click(await screen.findByRole('button', { name: i18n.t('nav.openMenu') }))
    const menu = screen.getByRole('navigation', { name: i18n.t('menu.label') })
    await userEvent.click(within(menu).getByRole('link', { name: /Sık sorulan sorular/ }))
    expect(screen.queryByRole('navigation', { name: i18n.t('menu.label') })).not.toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
  })

  it('credits every photograph with its author, licence and source', async () => {
    renderHome()
    const footer = await screen.findByRole('contentinfo')
    await userEvent.click(within(footer).getByText(i18n.t('footer.credits')))
    const [credit] = within(footer).getAllByRole('link', { name: /TheHadiRahim, CC0/ })
    expect(credit).toHaveAttribute('href', expect.stringContaining('commons.wikimedia.org'))
  })

  it('lets visitors dismiss the campaign strip', async () => {
    renderHome()
    await userEvent.click(
      await screen.findByRole('button', { name: i18n.t('announcement.dismiss') }),
    )
    expect(screen.queryByText(/50 \$ indirim/)).not.toBeInTheDocument()
  })

  it('shows the campaign strip only while a campaign is set', async () => {
    const real = await mockApi.getSettings()
    vi.spyOn(mockApi, 'getSettings').mockResolvedValue({ ...real, announcement: null })
    renderHome()
    // The page heading renders after the (immediately resolved) settings request.
    await screen.findByRole('heading', { level: 1 })
    expect(
      screen.queryByRole('button', { name: i18n.t('announcement.dismiss') }),
    ).not.toBeInTheDocument()
    vi.restoreAllMocks()
  })

  it('shows a dismissed strip again for a new campaign', async () => {
    window.sessionStorage.setItem('sh-announcement-dismissed', 'eski-kampanya')
    renderHome()
    expect(await screen.findByText(/50 \$ indirim/)).toBeInTheDocument()
  })
})
