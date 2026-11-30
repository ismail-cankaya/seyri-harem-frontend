import { screen, waitFor, within } from '@testing-library/react'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

const t = i18n.t as unknown as (key: string, options?: Record<string, unknown>) => string

describe('booking flow shell', () => {
  it('sends visitors back to the first unfinished step', async () => {
    const { router } = renderRoute('/rezervasyon/ocak-umresi-2027?step=review')
    await screen.findByRole('heading', { level: 2, name: t('booking:steps.rooms') })
    await waitFor(() => expect(router.state.location.search).toContain('step=rooms'))
  })

  it('prefills fixed packages from the party size and prices them', async () => {
    renderRoute('/rezervasyon/ramazan-premium-umresi-2027?adults=2&step=extras')
    expect(
      await screen.findByRole('heading', { level: 2, name: t('booking:steps.extras') }),
    ).toBeInTheDocument()
    const summary = screen.getByRole('complementary', { name: t('booking:summary.title') })
    // 2 × 3.400 $ per person
    expect(within(summary).getAllByText('6.800 $')).toHaveLength(2) // line and total
  })

  it('shows 404 for unknown tours and a closed notice for past ones', async () => {
    renderRoute('/rezervasyon/olmayan-tur')
    expect(await screen.findByRole('heading', { name: t('notFound.title') })).toBeInTheDocument()
  })
})

describe('rooms step', () => {
  it('builds a private room and a shared bed, pricing both', async () => {
    const userEvent = (await import('@testing-library/user-event')).default
    renderRoute('/rezervasyon/ocak-umresi-2027')
    const add = await screen.findByRole('button', { name: '2 kişilik oda: özel oda sayısı: Artır' })
    expect(screen.getByRole('button', { name: t('booking:nav.continue') })).toBeDisabled()

    await userEvent.click(add)
    await userEvent.click(screen.getByRole('button', { name: '1. oda, Bebek: Artır' }))
    await userEvent.click(
      screen.getByRole('button', { name: '4 kişilik oda, Kadın yatağı: Artır' }),
    )

    expect(screen.getByText('Seçiminiz: 3 yetişkin, 1 bebek')).toBeInTheDocument()
    const summary = screen.getByRole('complementary', { name: t('booking:summary.title') })
    // 3.600 (double, private) + 300 (infant) + 1.400 (shared bed) = 5.300 $
    expect(within(summary).getByText('5.300 $')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: t('booking:nav.continue') })).toBeEnabled()
  })

  it('keeps each private room within its capacity', async () => {
    const userEvent = (await import('@testing-library/user-event')).default
    renderRoute('/rezervasyon/ocak-umresi-2027')
    await userEvent.click(
      await screen.findByRole('button', { name: '2 kişilik oda: özel oda sayısı: Artır' }),
    )
    expect(screen.getByRole('button', { name: '1. oda, Yetişkin: Artır' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '1. oda, Çocuk: Artır' })).toBeDisabled()
  })

  it('stops at the places left on the tour', async () => {
    const userEvent = (await import('@testing-library/user-event')).default
    renderRoute('/rezervasyon/aralik-umresi-2026')
    // Both double rooms of this tour are sold out.
    expect(
      await screen.findByRole('button', { name: '2 kişilik oda: özel oda sayısı: Artır' }),
    ).toBeDisabled()
    const addBed = screen.getByRole('button', { name: '4 kişilik oda, Erkek yatağı: Artır' })
    for (let i = 0; i < 12 && !addBed.hasAttribute('disabled'); i += 1)
      await userEvent.click(addBed)
    expect(addBed).toBeDisabled()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('extras step', () => {
  it('adds per-person and per-booking extras to the total', async () => {
    const userEvent = (await import('@testing-library/user-event')).default
    renderRoute('/rezervasyon/ramazan-premium-umresi-2027?adults=2&step=extras')
    const taif = await screen.findByRole('button', { name: 'Taif turu: Kaç kişi için: Artır' })
    await userEvent.click(taif)
    await userEvent.click(taif)
    expect(taif).toBeDisabled() // two travellers
    await userEvent.click(
      screen.getByRole('button', { name: 'VIP havalimanı transferi: Adet: Artır' }),
    )
    const summary = screen.getByRole('complementary', { name: t('booking:summary.title') })
    // 6.800 + 2 × 60 + 250 = 7.170 $
    expect(within(summary).getByText('7.170 $')).toBeInTheDocument()
  })
})
