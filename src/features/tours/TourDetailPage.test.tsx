import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

describe('tour detail page', () => {
  it('shows dates, room prices and the booking CTA with the chosen guests', async () => {
    renderRoute('/umre-turlari/ocak-umresi-2027?adults=3')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Ocak Umresi' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('5–24 Ocak 2027').length).toBeGreaterThan(0)
    const rooms = screen.getByRole('region', { name: i18n.t('tourDetail:rooms.title') })
    expect(within(rooms).getByRole('heading', { name: '2 kişilik oda' })).toBeInTheDocument()
    expect(within(rooms).getAllByText('3.600 $').length).toBeGreaterThan(0)
    const ctas = screen.getAllByRole('link', { name: i18n.t('tourDetail:panel.cta') })
    expect(ctas[0]).toHaveAttribute(
      'href',
      '/rezervasyon/ocak-umresi-2027?adults=3&children=0&infants=0',
    )
  })

  it('shows each hotel with its walk, gate, map and photos', async () => {
    renderRoute('/umre-turlari/ocak-umresi-2027')
    const stay = await screen.findByRole('region', { name: i18n.t('tourDetail:hotels') })
    const hotels = within(stay).getAllByRole('article')
    expect(hotels).toHaveLength(2)
    const [madinah] = hotels
    expect(within(madinah).getByText(i18n.t('tourDetail:hotel.sample'))).toBeInTheDocument()
    expect(within(madinah).getByText(/yürüyerek yaklaşık/)).toBeInTheDocument()
    expect(
      within(madinah).getByRole('link', { name: i18n.t('tourDetail:hotel.mapArea') }),
    ).toHaveAttribute('href', expect.stringContaining('google.com/maps'))

    await userEvent.click(within(madinah).getAllByRole('button')[0])
    const viewer = screen.getByRole('dialog', { name: i18n.t('lightbox.label') })
    expect(within(viewer).getByText(i18n.t('tourDetail:hotel.representative'))).toBeInTheDocument()
  })

  it('explains fixed packages', async () => {
    renderRoute('/umre-turlari/ramazan-premium-umresi-2027')
    expect(await screen.findByText(i18n.t('tourDetail:rooms.fixedIntro'))).toBeInTheDocument()
  })

  it('closes booking on full and completed tours', async () => {
    renderRoute('/umre-turlari/kasim-umresi-2026')
    expect(await screen.findByText(i18n.t('tourDetail:completed'))).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: i18n.t('tourDetail:panel.cta') }),
    ).not.toBeInTheDocument()
  })

  it('renders 404 for an unknown tour', async () => {
    renderRoute('/umre-turlari/olmayan-tur')
    expect(
      await screen.findByRole('heading', { name: i18n.t('notFound.title') }),
    ).toBeInTheDocument()
  })
})

describe('tour detail extras', () => {
  it('opens the photo gallery and answers questions of this package', async () => {
    renderRoute('/umre-turlari/ramazan-premium-umresi-2027')
    await screen.findByRole('heading', { level: 1 })
    await userEvent.click(screen.getByRole('button', { name: /^Tüm fotoğraflar/ }))
    expect(screen.getByRole('dialog', { name: i18n.t('lightbox.label') })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')

    const faq = screen.getByRole('region', { name: i18n.t('tourDetail:faq.title') })
    // Premium questions come before the general ones.
    const questions = within(faq).getAllByRole('group')
    expect(questions[0]).toHaveTextContent('Yemekler nasıl veriliyor?')
    expect(questions[1]).toHaveTextContent('Harem manzaralı oda garanti mi?')
    expect(questions).toHaveLength(6)

    const stories = screen.getByRole('region', { name: i18n.t('tourDetail:stories.title') })
    expect(within(stories).getAllByRole('figure')).toHaveLength(3)
    expect(within(stories).getByText(/Ramazan Umresi 2026/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: i18n.t('tourDetail:print') })).toBeInTheDocument()
  })
})
