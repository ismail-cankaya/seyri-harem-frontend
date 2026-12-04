import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

const t = i18n.t as unknown as (key: string, options?: Record<string, unknown>) => string

describe('content pages', () => {
  it('every footer link opens a real page', async () => {
    renderRoute('/')
    const footer = await screen.findByRole('contentinfo')
    const paths = within(footer)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href')!)
      .filter((href) => href.startsWith('/'))
    expect(paths.length).toBeGreaterThan(8)

    for (const path of paths) {
      const { unmount } = renderRoute(path)
      const heading = await screen.findByRole('heading', { level: 1 })
      expect(heading).not.toHaveTextContent(t('notFound.title'))
      unmount()
    }
  })

  it('groups the faq so the campaign link lands on its section', async () => {
    renderRoute('/sss')
    const campaign = await screen.findByRole('region', { name: t('pages:faq.categories.campaign') })
    expect(campaign).toHaveAttribute('id', 'kampanya')
    expect(within(campaign).getByText('Kampanya koşulları nelerdir?')).toBeInTheDocument()
  })

  it('shows contact channels and loads the map only on request', async () => {
    renderRoute('/iletisim')
    const load = await screen.findByRole('button', { name: t('pages:contact.loadMap') })
    expect(screen.queryByTitle(t('pages:contact.map'))).not.toBeInTheDocument()
    await userEvent.click(load)
    expect(screen.getByTitle(t('pages:contact.map'))).toHaveAttribute('loading', 'lazy')
    expect(
      within(screen.getByRole('main')).getByRole('link', { name: 'seyriharem@gmail.com' }),
    ).toHaveAttribute('href', 'mailto:seyriharem@gmail.com')
  })

  it('marks legal texts as drafts awaiting the lawyer', async () => {
    renderRoute('/kvkk-aydinlatma-metni')
    expect(await screen.findByText(t('pages:legal.draft'))).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /KVKK madde 11/ })).toBeInTheDocument()
  })
})
