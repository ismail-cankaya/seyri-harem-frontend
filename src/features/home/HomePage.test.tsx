import { act, fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

describe('home slideshow', () => {
  it('opens with a full-screen photo slideshow whose title is the page h1', async () => {
    renderRoute('/')
    const show = await screen.findByRole('region', { name: i18n.t('home:slideshow.label') })
    expect(within(show).getByRole('heading', { level: 1 })).toHaveTextContent(
      'Kâbe’yi ilk gördüğünüz an',
    )
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(within(show).getAllByRole('img')[0]).toHaveAttribute('fetchpriority', 'high')
  })

  it('moves with the buttons and the keyboard', async () => {
    renderRoute('/')
    const show = await screen.findByRole('region', { name: i18n.t('home:slideshow.label') })
    const title = () => within(show).getByRole('heading', { level: 1 })

    await userEvent.click(within(show).getByRole('button', { name: i18n.t('home:slideshow.next') }))
    expect(title()).toHaveTextContent('Efendimiz’in şehrinde')

    fireEvent.keyDown(show, { key: 'ArrowLeft' })
    expect(title()).toHaveTextContent('Kâbe’yi ilk gördüğünüz an')

    // No progress bars or slide labels under the copy (phase 2 feedback).
    expect(within(show).queryByRole('list')).not.toBeInTheDocument()
    expect(within(show).queryByText('Mescid-i Haram')).not.toBeInTheDocument()

    await userEvent.click(
      within(show).getByRole('button', { name: i18n.t('home:slideshow.previous') }),
    )
    expect(title()).toHaveTextContent('İçiniz rahat gidin')
    await userEvent.click(within(show).getByRole('button', { name: i18n.t('home:slideshow.next') }))
    expect(title()).toHaveTextContent('Kâbe’yi ilk gördüğünüz an')
  })
})

describe('home vuslat intro', () => {
  it('follows the slideshow and the journey steps', async () => {
    renderRoute('/')
    const vuslat = await screen.findByRole('region', { name: i18n.t('home:vuslat.title') })
    const journey = screen.getByRole('region', { name: i18n.t('home:journey.title') })
    expect(journey.compareDocumentPosition(vuslat) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('lists the next bookable departures, soonest first', async () => {
    renderRoute('/')
    const board = (await screen.findByRole('heading', { name: i18n.t('home:board.title') }))
      .parentElement!.parentElement!
    await within(board).findByText('Aralık Umresi')
    const items = within(board).getAllByRole('listitem')
    expect(items).toHaveLength(4)
    // The completed November tour never shows; December is first.
    expect(items[0]).toHaveTextContent('Aralık Umresi')
    expect(within(board).queryByText('Kasım Umresi')).not.toBeInTheDocument()
  })

  it('writes the search into the tours URL', async () => {
    const { router } = renderRoute('/')
    const search = await screen.findByRole('form', { name: i18n.t('tours:search.label') })
    await userEvent.selectOptions(
      within(search).getByLabelText(i18n.t('tours:search.package')),
      'premium',
    )
    await userEvent.click(
      within(search).getByRole('button', { name: i18n.t('tours:search.guests') }),
    )
    await userEvent.click(screen.getByRole('button', { name: 'Çocuk: Artır' }))
    await userEvent.click(
      within(search).getByRole('button', { name: i18n.t('tours:search.submit') }),
    )

    expect(router.state.location.pathname).toBe('/umre-turlari')
    expect(new URLSearchParams(router.state.location.search).get('package')).toBe('premium')
    expect(new URLSearchParams(router.state.location.search).get('children')).toBe('1')
  })
})

describe('home journey', () => {
  it('walks the route from istanbul to medina, mecca and home in five stops', async () => {
    renderRoute('/')
    const section = await screen.findByRole('region', { name: i18n.t('home:journey.title') })
    const stops = within(section).getAllByRole('heading', { level: 3 })
    expect(stops.map((stop) => stop.textContent)).toEqual([
      'Yerinizi ayırın',
      'Yola hazırlanın',
      'Efendimiz’in şehrinde',
      'Umreniz',
      'Döndükten sonra',
    ])
  })

  it('names the way between the cities', async () => {
    renderRoute('/')
    const section = await screen.findByRole('region', { name: i18n.t('home:journey.title') })
    expect(within(section).getByText('İstanbul’dan Medine’ye uçuş')).toBeInTheDocument()
    expect(within(section).getByText(/Zülhuleyfe’de ihrama girip/)).toBeInTheDocument()
    expect(within(section).getByText(/Cidde’den İstanbul’a uçuş/)).toBeInTheDocument()
  })

  it('links to the tour dates', async () => {
    renderRoute('/')
    const section = await screen.findByRole('region', { name: i18n.t('home:journey.title') })
    expect(within(section).getByRole('link', { name: i18n.t('home:journey.cta') })).toHaveAttribute(
      'href',
      '/umre-turlari',
    )
  })
})

describe('home sections', () => {
  it('shows the three packages as cards with prices and links to their tours', async () => {
    renderRoute('/')
    const section = await screen.findByRole('region', { name: i18n.t('home:packages.title') })
    const cards = await within(section).findAllByRole('article')
    expect(cards).toHaveLength(3)
    const premium = within(section).getByRole('article', { name: 'Premium' })
    expect(within(premium).getByRole('img')).toHaveAccessibleName(i18n.t('photos.packagePremium'))
    expect(within(premium).getByText(/\$/)).toBeInTheDocument()
    expect(within(premium).getByRole('link', { name: 'Premium turlarını gör' })).toHaveAttribute(
      'href',
      '/umre-turlari?by=date&package=premium',
    )
  })

  it('shows a real photograph next to the trust facts', async () => {
    renderRoute('/')
    expect(
      await screen.findByRole('img', { name: i18n.t('photos.trustKaabaNight') }),
    ).toBeInTheDocument()
  })

  it('shows six guest stories, labelled as samples with representative photos', async () => {
    renderRoute('/')
    const section = await screen.findByRole('region', { name: i18n.t('home:testimonials.title') })
    await within(section).findByText(/İlk umremdi/)
    expect(within(section).getAllByRole('figure')).toHaveLength(6)
    expect(
      within(section).getAllByText(i18n.t('domain:testimonial.representativePhoto')),
    ).toHaveLength(6)
    expect(within(section).getByText(i18n.t('home:testimonials.placeholder'))).toBeInTheDocument()
    expect(
      within(section).getByText(i18n.t('home:testimonials.placeholderNote')),
    ).toBeInTheDocument()
  })

  it('previews four questions and links to the faq page', async () => {
    renderRoute('/')
    const section = await screen.findByRole('region', { name: i18n.t('home:faq.title') })
    await within(section).findByText('Fiyata neler dahil?')
    expect(section.querySelectorAll('details')).toHaveLength(4)
    expect(within(section).getByRole('link', { name: i18n.t('home:faq.all') })).toHaveAttribute(
      'href',
      '/sss',
    )
  })
})

describe('home slideshow autoplay', () => {
  it('advances to the next photo after a few seconds', async () => {
    // Fake the slide timer too; keep "today" pinned like src/test/setup.ts does.
    const today = new Date('2026-11-30T09:00:00Z')
    vi.useFakeTimers({
      toFake: ['Date', 'setTimeout', 'clearTimeout'],
      shouldAdvanceTime: true,
      now: today,
    })
    try {
      renderRoute('/')
      const show = await screen.findByRole('region', { name: i18n.t('home:slideshow.label') })
      expect(within(show).getByRole('heading', { level: 1 })).toHaveTextContent(
        'Kâbe’yi ilk gördüğünüz an',
      )
      await act(() => vi.advanceTimersByTimeAsync(7000))
      expect(within(show).getByRole('heading', { level: 1 })).toHaveTextContent(
        'Efendimiz’in şehrinde',
      )
    } finally {
      vi.useFakeTimers({ toFake: ['Date'], now: today })
    }
  })

  it('links the trust facts to the travel assurance page', async () => {
    renderRoute('/')
    expect(
      await screen.findByRole('link', { name: i18n.t('home:trust.assurance') }),
    ).toHaveAttribute('href', '/seyahat-guvencesi')
  })
})
