import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

const t = i18n.t as unknown as (key: string) => string

const bar = () => screen.queryByRole('region', { name: t('consent.title') })

describe('cookie consent', () => {
  it('asks once and remembers a rejection without loading the map', async () => {
    renderRoute('/iletisim')
    const region = await screen.findByRole('region', { name: t('consent.title') })
    await userEvent.click(within(region).getByRole('button', { name: t('consent.reject') }))
    expect(bar()).not.toBeInTheDocument()
    expect(screen.queryByTitle(t('pages:contact.map'))).not.toBeInTheDocument()
    expect(JSON.parse(window.localStorage.getItem('sh-consent')!)).toMatchObject({ media: false })
  })

  it('loads the map once media is allowed', async () => {
    renderRoute('/iletisim')
    const region = await screen.findByRole('region', { name: t('consent.title') })
    await userEvent.click(within(region).getByRole('button', { name: t('consent.accept') }))
    expect(await screen.findByTitle(t('pages:contact.map'))).toBeInTheDocument()
  })

  it('reopens from the footer and lets the visitor change their answer', async () => {
    renderRoute('/')
    const region = await screen.findByRole('region', { name: t('consent.title') })
    await userEvent.click(within(region).getByRole('button', { name: t('consent.accept') }))
    expect(JSON.parse(window.localStorage.getItem('sh-consent')!)).toMatchObject({ media: true })
    await userEvent.click(screen.getByRole('button', { name: t('footer.cookiePreferences') }))
    const again = await screen.findByRole('region', { name: t('consent.title') })
    await userEvent.click(within(again).getByRole('button', { name: t('consent.reject') }))
    expect(JSON.parse(window.localStorage.getItem('sh-consent')!)).toMatchObject({ media: false })
    expect(bar()).not.toBeInTheDocument()
  })
})
