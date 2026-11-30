import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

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
