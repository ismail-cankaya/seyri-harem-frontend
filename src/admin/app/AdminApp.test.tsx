import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { signInAs, ta } from '@/test/admin'
import { renderRoute } from '@/test/renderRoute'

async function findPanelNav() {
  const sidebar = await screen.findAllByRole('navigation', { name: ta('admin:nav.label') })
  return sidebar[0]
}

describe('admin shell', () => {
  it('sends signed-out visitors to the admin login and keeps the target', async () => {
    const { router } = renderRoute('/admin/bookings?status=paid')
    expect(
      await screen.findByRole('heading', { level: 1, name: ta('admin:login.title') }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/admin/login')
    expect(new URLSearchParams(router.state.location.search).get('returnTo')).toBe(
      '/admin/bookings?status=paid',
    )
  })

  it('keeps customers out of the panel', async () => {
    await signInAs('customer')
    renderRoute('/admin')
    expect(
      await screen.findByRole('heading', { level: 1, name: ta('admin:denied.title') }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('navigation', { name: ta('admin:nav.label') }),
    ).not.toBeInTheDocument()
  })

  it('shows staff only the screens their role includes', async () => {
    await signInAs('staff')
    renderRoute('/admin')
    const nav = await findPanelNav()
    const links = within(nav)
      .getAllByRole('link')
      .map((link) => link.textContent)
    expect(links).toEqual([
      ta('admin:nav.dashboard'),
      ta('admin:nav.calendar'),
      ta('admin:nav.bookings'),
      ta('admin:nav.payments'),
      ta('admin:nav.customers'),
    ])
  })

  it('shows admins every screen', async () => {
    await signInAs('admin')
    renderRoute('/admin')
    const nav = await findPanelNav()
    expect(within(nav).getByRole('link', { name: ta('admin:nav.tours') })).toHaveAttribute(
      'href',
      '/admin/tours',
    )
    expect(within(nav).getByRole('link', { name: ta('admin:nav.settings') })).toBeInTheDocument()
  })

  it('stops staff at admin-only screens opened by address', async () => {
    await signInAs('staff')
    renderRoute('/admin/settings')
    expect(
      await screen.findByRole('heading', { level: 1, name: ta('admin:denied.title') }),
    ).toBeInTheDocument()
    expect(screen.getByText(ta('admin:denied.roleBody'))).toBeInTheDocument()
  })

  it('signs a staff member in and returns to the requested screen', async () => {
    const { router } = renderRoute('/admin/login?returnTo=%2Fadmin%2Fcalendar')
    await userEvent.type(
      await screen.findByLabelText(ta('admin:login.email')),
      'personel@seyriharem.test',
    )
    await userEvent.type(screen.getByLabelText(ta('admin:login.password')), 'Personel2027!')
    await userEvent.click(screen.getByRole('button', { name: ta('admin:login.submit') }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/calendar'))
  })

  it('refuses customer accounts on the admin login', async () => {
    renderRoute('/admin/login')
    await userEvent.type(
      await screen.findByLabelText(ta('admin:login.email')),
      'demo@seyriharem.test',
    )
    await userEvent.type(screen.getByLabelText(ta('admin:login.password')), 'Umre2027!')
    await userEvent.click(screen.getByRole('button', { name: ta('admin:login.submit') }))
    expect(await screen.findByRole('alert')).toHaveTextContent(ta('admin:login.notStaff'))
  })

  it('collapses the sidebar and remembers it', async () => {
    await signInAs('admin')
    renderRoute('/admin')
    const toggle = await screen.findByRole('button', { name: ta('admin:nav.collapse') })
    await userEvent.click(toggle)
    expect(screen.getByRole('button', { name: ta('admin:nav.expand') })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(window.localStorage.getItem('sh-admin-sidebar')).toBe('collapsed')
  })

  it('searches bookings from the top bar', async () => {
    await signInAs('staff')
    const { router } = renderRoute('/admin')
    await userEvent.type(
      await screen.findByRole('searchbox', { name: ta('admin:topbar.searchLabel') }),
      'SH-ABC234{Enter}',
    )
    expect(router.state.location.pathname).toBe('/admin/bookings')
    expect(router.state.location.search).toBe('?q=SH-ABC234')
  })
})
