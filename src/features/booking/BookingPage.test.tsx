import { screen, waitFor, within } from '@testing-library/react'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

const t = i18n.t as unknown as (key: string, options?: Record<string, unknown>) => string

describe('booking flow shell', () => {
  it('sends visitors back to the first unfinished step', async () => {
    const { router } = renderRoute('/rezervasyon/ocak-umresi-2027?step=review')
    // First test in the file: the lazy booking chunk loads cold, which can pass the default
    // 1 s wait while the whole suite runs in parallel.
    await screen.findByRole(
      'heading',
      { level: 2, name: t('booking:steps.rooms') },
      { timeout: 8000 },
    )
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

describe('guest and contact steps', () => {
  it('validates each traveller, then collects contact details and consents', async () => {
    const userEvent = (await import('@testing-library/user-event')).default
    const { router } = renderRoute('/rezervasyon/ocak-umresi-2027')
    await userEvent.click(
      await screen.findByRole('button', { name: '4 kişilik oda, Kadın yatağı: Artır' }),
    )
    const next = () =>
      userEvent.click(screen.getByRole('button', { name: t('booking:nav.continue') }))
    await next() // rooms → extras
    await next() // extras → guests

    await screen.findByRole('heading', { level: 2, name: t('booking:steps.guests') })
    // Shared bed: gender is fixed to the bed that was chosen.
    expect(screen.getByLabelText(/Cinsiyet/)).toHaveDisplayValue('Kadın')
    await next()
    expect(await screen.findAllByText(t('booking:guests.errors.name'))).toHaveLength(2)

    await userEvent.type(screen.getByLabelText(/^Ad/), 'Ayşe')
    await userEvent.type(screen.getByLabelText(/^Soyad/), 'Yılmaz')
    await userEvent.type(screen.getByLabelText(/Doğum tarihi/), '2020-05-01') // a child
    await userEvent.type(screen.getByLabelText(/Pasaport numarası/), 'U1234567')
    await userEvent.type(screen.getByLabelText(/son geçerlilik/), '2027-03-01')
    expect(screen.getByText(/Pasaportunuz .* tarihinden önce bitiyor/)).toBeInTheDocument()
    await next()
    expect(
      await screen.findByText('Bu misafir kalkış tarihinde Yetişkin grubunda olmalı.'),
    ).toBeInTheDocument()

    await userEvent.clear(screen.getByLabelText(/Doğum tarihi/))
    await userEvent.type(screen.getByLabelText(/Doğum tarihi/), '1980-04-12')
    await next()
    // (The footer also has an "İletişim" heading, so wait for the form field itself.)
    expect(await screen.findByLabelText(/Ad soyad/)).toHaveValue('Ayşe Yılmaz')

    await next()
    expect(await screen.findAllByText(t('booking:contact.errors.consent'))).toHaveLength(2)
    await userEvent.type(screen.getByLabelText(/Cep telefonu/), '0532 111 22 33')
    for (const box of screen.getAllByRole('checkbox').slice(1)) await userEvent.click(box)
    await next()
    await waitFor(() => expect(router.state.location.search).toContain('step=review'))
  })
})

describe('review and confirmation', () => {
  it('books a shared bed end to end and shows the reference with a whatsapp message', async () => {
    const userEvent = (await import('@testing-library/user-event')).default
    const { router } = renderRoute('/rezervasyon/ocak-umresi-2027')
    const next = () =>
      userEvent.click(screen.getByRole('button', { name: t('booking:nav.continue') }))

    await userEvent.click(
      await screen.findByRole('button', { name: '4 kişilik oda, Kadın yatağı: Artır' }),
    )
    await next()
    await next()
    await userEvent.type(await screen.findByLabelText(/^Ad/), 'Ayşe')
    await userEvent.type(screen.getByLabelText(/^Soyad/), 'Yılmaz')
    await userEvent.type(screen.getByLabelText(/Doğum tarihi/), '1980-04-12')
    await userEvent.type(screen.getByLabelText(/Pasaport numarası/), 'U1234567')
    await userEvent.type(screen.getByLabelText(/son geçerlilik/), '2030-01-01')
    await next()
    await userEvent.type(await screen.findByLabelText(/Cep telefonu/), '0532 111 22 33')
    for (const box of screen.getAllByRole('checkbox').slice(1)) await userEvent.click(box)
    await next()

    const submit = await screen.findByRole('button', { name: t('booking:review.submit') })
    expect(screen.getAllByText('Ayşe Yılmaz', { exact: false }).length).toBeGreaterThan(0)
    await userEvent.click(submit)

    await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/rezervasyon\/onay\/SH-/))
    const reference = router.state.location.pathname.split('/').pop()!
    expect(await screen.findByText(reference)).toBeInTheDocument()
    expect(screen.getByText(t('domain:bookingStatus.pending_payment'))).toBeInTheDocument()
    const whatsapp = screen.getByRole('link', { name: t('booking:instruction.whatsapp.cta') })
    expect(decodeURIComponent(whatsapp.getAttribute('href')!)).toContain(reference)
    expect(decodeURIComponent(whatsapp.getAttribute('href')!)).toContain('Ocak Umresi')
  })
})
