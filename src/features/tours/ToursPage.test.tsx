import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

describe('tours page modes', () => {
  it('opens on the packages, each with its upcoming dates', async () => {
    renderRoute('/umre-turlari')
    const byPackage = await screen.findByRole('button', { name: i18n.t('tours:page.by.package') })
    expect(byPackage).toHaveAttribute('aria-pressed', 'true')
    const premium = await screen.findByRole('article', { name: 'Premium' })
    expect(within(premium).getByRole('heading', { level: 2, name: 'Premium' })).toBeInTheDocument()
    expect(within(premium).getByRole('link', { name: /26 Şubat 2027/ })).toHaveAttribute(
      'href',
      '/umre-turlari/ramazan-premium-umresi-2027',
    )
  })

  it('switches between the package and the date view through the URL', async () => {
    const { router } = renderRoute('/umre-turlari')
    await userEvent.click(await screen.findByRole('button', { name: i18n.t('tours:page.by.date') }))
    expect(new URLSearchParams(router.state.location.search).get('by')).toBe('date')
    expect(
      await screen.findByRole('form', { name: i18n.t('tours:search.label') }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('article', { name: 'Premium' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: i18n.t('tours:page.by.package') }))
    expect(router.state.location.search).toBe('')
    expect(await screen.findByRole('article', { name: 'Premium' })).toBeInTheDocument()
  })

  it('sends the old packages address to the tours page', async () => {
    const { router } = renderRoute('/paketler')
    await screen.findByRole('article', { name: 'Konforlu' })
    expect(router.state.location.pathname).toBe('/umre-turlari')
  })
})

describe('tours page', () => {
  it('lists only upcoming tours in list view', async () => {
    renderRoute('/umre-turlari?view=list')
    await screen.findByRole('link', { name: 'Ocak Umresi' })
    expect(screen.queryByText('Kasım Umresi')).not.toBeInTheDocument()
    expect(screen.getByText(i18n.t('tours:page.count', { count: 6 }))).toBeInTheDocument()
  })

  it('filters by package', async () => {
    renderRoute('/umre-turlari?view=list&package=premium')
    await screen.findByRole('link', { name: 'Ramazan Premium Umresi' })
    expect(screen.queryByRole('link', { name: 'Ocak Umresi' })).not.toBeInTheDocument()
  })

  it('shows departures on the calendar and opens the selected tour', async () => {
    renderRoute('/umre-turlari?month=2027-01')
    const day = await screen.findByRole('button', { name: /5 Ocak 2027: Ocak Umresi/ })
    await userEvent.click(day)
    expect(day).toHaveAttribute('aria-pressed', 'true')
    const dialog = screen.getByRole('dialog', { name: i18n.t('tours:page.summarySheet') })
    expect(within(dialog).getByRole('link', { name: i18n.t('tours:card.book') })).toHaveAttribute(
      'href',
      '/rezervasyon/ocak-umresi-2027?adults=2&children=0&infants=0',
    )
  })

  it('marks tours that cannot take the whole party', async () => {
    renderRoute('/umre-turlari?month=2026-12&adults=9')
    const day = await screen.findByRole('button', { name: /14 Aralık 2026: Aralık Umresi/ })
    expect(day).toHaveAccessibleName(
      expect.stringContaining(i18n.t('domain:availability.unsuitable')),
    )
  })

  it('lists both packages that leave on the same day', async () => {
    renderRoute('/umre-turlari?month=2027-02')
    await userEvent.click(await screen.findByRole('button', { name: /26 Şubat 2027/ }))
    const dialog = screen.getByRole('dialog')
    expect(
      within(dialog).getByRole('button', { name: 'Ramazan Premium Umresi' }),
    ).toBeInTheDocument()
  })
})

describe('package comparison', () => {
  it('lines the packages up in an accessible table reached from home', async () => {
    renderRoute('/umre-turlari#karsilastir')
    const table = await screen.findByRole('table', {
      name: i18n.t('tours:compare.title'),
    })
    const headers = within(table).getAllByRole('columnheader')
    expect(headers.map((th) => th.textContent)).toEqual([
      i18n.t('tours:compare.feature'),
      'Ekonomik',
      expect.stringContaining('Konforlu'),
      'Premium',
    ])
    expect(within(table).getByRole('rowheader', { name: 'Harem’e mesafe' })).toBeInTheDocument()
    expect(within(table).getByRole('cell', { name: '50–80 m' })).toBeInTheDocument()
  })

  it('home links to the table', async () => {
    renderRoute('/')
    expect(
      await screen.findByRole('link', { name: i18n.t('home:packages.compare') }),
    ).toHaveAttribute('href', '/umre-turlari#karsilastir')
  })
})
