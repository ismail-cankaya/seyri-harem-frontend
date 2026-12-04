import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getDb } from '@/entities/api/mock/db'
import { signInAs, ta } from '@/test/admin'
import { renderRoute } from '@/test/renderRoute'

describe('settings', () => {
  it('changes the phone on the site and the hold time of new bookings', async () => {
    await signInAs('admin')
    const { router } = renderRoute('/admin/settings')
    const user = userEvent.setup()

    const phone = await screen.findByRole('textbox', { name: ta('adminSettings:contact.phone') })
    await user.clear(phone)
    await user.type(phone, '0216 555 12 34')
    await user.click(
      screen.getByRole('button', { name: ta('adminSettings:booking.preset', { count: 24 }) }),
    )
    await user.click(screen.getByRole('button', { name: ta('adminSettings:save') }))
    expect(await screen.findByText(ta('adminSettings:saved'))).toBeInTheDocument()
    expect(getDb().settings.holdHours).toBe(24)
    expect(getDb().settings.contact.phone).toEqual({
      display: '0216 555 12 34',
      e164: '+902165551234',
    })

    await router.navigate('/iletisim')
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: ta('adminSettings:title') })).toBeNull(),
    )
    const links = await screen.findAllByRole('link', { name: '0216 555 12 34' })
    expect(links[0]).toHaveAttribute('href', 'tel:+902165551234')
  })

  it('shows what is wrong before saving', async () => {
    await signInAs('admin')
    renderRoute('/admin/settings')
    const user = userEvent.setup()

    const hold = await screen.findByRole('textbox', { name: ta('adminSettings:booking.holdHours') })
    await user.clear(hold)
    await user.type(hold, '500')
    await user.click(screen.getByRole('button', { name: ta('adminSettings:save') }))
    expect(
      await screen.findByText(ta('adminSettings:errors.holdHours', { min: 6, max: 168 })),
    ).toBeInTheDocument()
    expect(getDb().settings.holdHours).toBe(48)
  })

  it('lists payment methods that are not ready as coming soon', async () => {
    await signInAs('admin')
    renderRoute('/admin/settings')
    const panel = (
      await screen.findByRole('heading', { name: ta('adminSettings:payments.title') })
    ).closest('section')!
    expect(within(panel).getByText(ta('adminSettings:payments.on'))).toBeInTheDocument()
    expect(within(panel).getAllByText(ta('adminSettings:payments.soon'))).toHaveLength(2)
  })

  it('invites a colleague and never lets admins change their own role', async () => {
    await signInAs('admin')
    renderRoute('/admin/settings')
    const user = userEvent.setup()

    const table = await screen.findByRole('table', { name: ta('adminSettings:users.title') })
    expect(
      within(table).getByRole('combobox', {
        name: ta('adminSettings:users.roleOf', { name: 'Demo Yönetici' }),
      }),
    ).toBeDisabled()

    await user.click(screen.getByRole('button', { name: ta('adminSettings:users.invite') }))
    const dialog = await screen.findByRole('dialog', {
      name: ta('adminSettings:users.inviteTitle'),
    })
    await user.type(within(dialog).getByLabelText(/Ad soyad/), 'Zeynep Kaya')
    await user.type(within(dialog).getByLabelText(/E-posta/), 'zeynep@seyriharem.test')
    await user.type(within(dialog).getByLabelText(/Telefon/), '0555 111 22 33')
    await user.click(within(dialog).getByRole('button', { name: ta('adminSettings:users.send') }))

    const row = (await within(table).findByText('Zeynep Kaya')).closest('tr')!
    expect(within(row).getByText(ta('adminSettings:users.invited'))).toBeInTheDocument()
  })

  it('is for admins only', async () => {
    await signInAs('staff')
    renderRoute('/admin/settings')
    expect(await screen.findByRole('heading', { level: 1 })).not.toHaveTextContent(
      ta('adminSettings:title'),
    )
  })
})
