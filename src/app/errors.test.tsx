import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
// Test-only: make the mock adapter fail like a broken network would.
import { mockApi } from '@/entities/api/mock/adapter'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'
import { RouteErrorPage } from './pages/RouteErrorPage'

const t = i18n.t as unknown as (key: string) => string

afterEach(() => {
  vi.restoreAllMocks()
})

describe('error states', () => {
  it('says the tours could not be loaded and offers a retry', async () => {
    vi.spyOn(mockApi, 'listTours').mockRejectedValue(new Error('network'))
    renderRoute('/umre-turlari?by=date')
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(t('errors.query.title'))
    expect(within(alert).getByRole('button', { name: t('errors.retry') })).toBeInTheDocument()
    expect(within(alert).getByRole('link', { name: t('errors.whatsapp') })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/'),
    )
  })

  it('shows a general error on the lookup page when the request fails', async () => {
    vi.spyOn(mockApi, 'lookupBooking').mockRejectedValue(new Error('network'))
    renderRoute('/rezervasyon-sorgula')
    await userEvent.type(
      await screen.findByLabelText(new RegExp(t('booking:lookup.reference'))),
      'SH-7K4M2Q',
    )
    await userEvent.type(screen.getByLabelText(t('booking:lookup.phone')), '0532 111 22 33')
    await userEvent.click(screen.getByRole('button', { name: t('booking:lookup.submit') }))
    expect(await screen.findByRole('alert')).toHaveTextContent(t('errors.query.title'))
  })

  it('catches a page that throws while rendering', async () => {
    const Broken = () => {
      throw new Error('boom')
    }
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const router = createMemoryRouter([
      { path: '/', Component: Broken, ErrorBoundary: RouteErrorPage },
    ])
    render(<RouterProvider router={router} />)
    expect(
      await screen.findByRole('heading', { level: 1, name: t('errors.route.title') }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: t('errors.retry') })).toBeInTheDocument()
  })
})
