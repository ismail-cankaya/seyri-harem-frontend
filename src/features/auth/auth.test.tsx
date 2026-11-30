import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

const t = i18n.t as unknown as (key: string, options?: Record<string, unknown>) => string

describe('auth', () => {
  it('sends signed-out visitors from the account page to login and back after sign-in', async () => {
    const { router } = renderRoute('/hesabim')
    await screen.findByRole('heading', { level: 1, name: t('pages.login') })
    expect(router.state.location.pathname).toBe('/giris')
    expect(router.state.location.search).toBe('?returnTo=%2Fhesabim')

    await userEvent.type(screen.getByLabelText(t('auth:fields.email')), 'demo@seyriharem.test')
    await userEvent.type(screen.getByLabelText(t('auth:fields.password')), 'yanlis-sifre')
    await userEvent.click(screen.getByRole('button', { name: t('auth:login.submit') }))
    expect(await screen.findByRole('alert')).toHaveTextContent(t('auth:errors.invalidCredentials'))

    await userEvent.clear(screen.getByLabelText(t('auth:fields.password')))
    await userEvent.type(screen.getByLabelText(t('auth:fields.password')), 'Umre2027!')
    await userEvent.click(screen.getByRole('button', { name: t('auth:login.submit') }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/hesabim'))
    expect(await screen.findAllByRole('link', { name: t('nav.account') })).not.toHaveLength(0)
  })

  it('ignores off-site returnTo values', async () => {
    const { router } = renderRoute('/giris?returnTo=//evil.test')
    await userEvent.type(
      await screen.findByLabelText(t('auth:fields.email')),
      'demo@seyriharem.test',
    )
    await userEvent.type(screen.getByLabelText(t('auth:fields.password')), 'Umre2027!')
    await userEvent.click(screen.getByRole('button', { name: t('auth:login.submit') }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/hesabim'))
  })

  it('validates the registration form field by field', async () => {
    renderRoute('/kayit')
    await userEvent.click(await screen.findByRole('button', { name: t('auth:register.submit') }))
    expect(await screen.findAllByText(t('auth:errors.required'))).toHaveLength(2)
    expect(screen.getByText(t('auth:errors.phone'))).toBeInTheDocument()
    expect(screen.getByText(t('auth:errors.consent'))).toBeInTheDocument()
    expect(screen.getByLabelText(/Cep telefonu/)).toHaveAttribute('aria-invalid', 'true')
  })

  it('registers a new customer and signs them in', async () => {
    const { router } = renderRoute('/kayit')
    await userEvent.type(await screen.findByLabelText(/Ad soyad/), 'Ayşe Yılmaz')
    await userEvent.type(screen.getByLabelText(/E-posta/), 'ayse@example.test')
    await userEvent.type(screen.getByLabelText(/Cep telefonu/), '0532 111 22 33')
    await userEvent.type(screen.getByLabelText(/^Şifre \*$/), 'Parola123!')
    await userEvent.type(screen.getByLabelText(/Şifre \(tekrar\)/), 'Parola123!')
    await userEvent.click(screen.getByRole('checkbox'))
    await userEvent.click(screen.getByRole('button', { name: t('auth:register.submit') }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/hesabim'))
  })

  it('confirms a reset request without revealing whether the account exists', async () => {
    renderRoute('/sifremi-unuttum')
    await userEvent.type(await screen.findByLabelText(t('auth:fields.email')), 'kimse@example.test')
    await userEvent.click(screen.getByRole('button', { name: t('auth:forgot.submit') }))
    expect(
      await screen.findByText(t('auth:forgot.sent', { email: 'kimse@example.test' })),
    ).toBeInTheDocument()
  })
})

describe('consent label', () => {
  it('links the data protection notice', async () => {
    renderRoute('/kayit')
    expect(await screen.findByRole('link', { name: 'KVKK aydınlatma metnini' })).toHaveAttribute(
      'href',
      '/kvkk-aydinlatma-metni',
    )
  })
})
