import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

  it('opens the mobile menu and closes it with Escape, returning focus', async () => {
    renderHome()
    const trigger = await screen.findByRole('button', { name: i18n.t('nav.openMenu') })
    await userEvent.click(trigger)
    const dialog = screen.getByRole('dialog', { name: i18n.t('nav.menuTitle') })
    expect(within(dialog).getByRole('link', { name: i18n.t('nav.tours') })).toHaveAttribute(
      'href',
      '/umre-turlari',
    )
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('credits every photograph with its author, licence and source', async () => {
    renderHome()
    const footer = await screen.findByRole('contentinfo')
    await userEvent.click(within(footer).getByText(i18n.t('footer.credits')))
    const credit = within(footer).getByRole('link', { name: /Ayman Zaid, CC BY-SA 4.0/ })
    expect(credit).toHaveAttribute('href', expect.stringContaining('commons.wikimedia.org'))
  })

  it('lets visitors dismiss the campaign strip', async () => {
    renderHome()
    await userEvent.click(
      await screen.findByRole('button', { name: i18n.t('announcement.dismiss') }),
    )
    expect(screen.queryByText(i18n.t('announcement.text'))).not.toBeInTheDocument()
  })
})
