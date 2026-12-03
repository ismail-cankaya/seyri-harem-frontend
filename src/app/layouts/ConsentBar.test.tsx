import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

const t = i18n.t as unknown as (key: string) => string

const bar = () => screen.queryByRole('region', { name: t('consent.title') })

describe('cookie consent', () => {
  it('asks once and remembers "necessary only" without loading the map', async () => {
    renderRoute('/iletisim')
    const region = await screen.findByRole('region', { name: t('consent.title') })
    await userEvent.click(within(region).getByRole('button', { name: t('consent.necessaryOnly') }))
    expect(bar()).not.toBeInTheDocument()
    expect(screen.queryByTitle(t('pages:contact.map'))).not.toBeInTheDocument()
    expect(JSON.parse(window.localStorage.getItem('sh-consent')!)).toMatchObject({ media: false })
  })

  it('loads the map once media is allowed', async () => {
    renderRoute('/iletisim')
    const region = await screen.findByRole('region', { name: t('consent.title') })
    await userEvent.click(within(region).getByRole('button', { name: t('consent.acceptAll') }))
    expect(await screen.findByTitle(t('pages:contact.map'))).toBeInTheDocument()
  })

  it('reopens from the footer with the saved choice and lets it change', async () => {
    renderRoute('/')
    const region = await screen.findByRole('region', { name: t('consent.title') })
    await userEvent.click(within(region).getByRole('button', { name: t('consent.acceptAll') }))
    await userEvent.click(screen.getByRole('button', { name: t('footer.cookiePreferences') }))
    const again = await screen.findByRole('region', { name: t('consent.title') })
    await userEvent.click(within(again).getByRole('button', { name: t('consent.preferences') }))
    const media = within(again).getByRole('checkbox', { name: new RegExp(t('consent.media')) })
    expect(media).toBeChecked()
    await userEvent.click(media)
    await userEvent.click(within(again).getByRole('button', { name: t('consent.save') }))
    expect(JSON.parse(window.localStorage.getItem('sh-consent')!)).toMatchObject({ media: false })
    expect(bar()).not.toBeInTheDocument()
  })
})
