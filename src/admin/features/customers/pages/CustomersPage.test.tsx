import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { allBookings } from '@/entities/api/mock/db'
import { formatMoney } from '@/shared/lib/money'
import { signInAs, ta } from '@/test/admin'
import { renderRoute } from '@/test/renderRoute'

describe('customers', () => {
  it('tells members from guests', async () => {
    await signInAs('staff')
    const guest = allBookings().find((booking) => booking.userId === null)!
    const member = allBookings().find((booking) => booking.userId !== null)!
    renderRoute('/admin/customers')
    const user = userEvent.setup()

    await screen.findByRole('table')
    await user.click(
      screen.getByRole('link', { name: new RegExp(ta('adminCustomers:views.member')) }),
    )
    const members = await screen.findByRole('table', { name: ta('adminCustomers:views.member') })
    expect(within(members).queryAllByText(ta('adminCustomers:kind.guest'))).toHaveLength(0)

    await user.type(screen.getByLabelText(ta('adminCustomers:search')), member.contact.fullName)
    const memberRow = within(
      await screen.findByRole('table', { name: ta('adminCustomers:views.member') }),
    ).getAllByRole('link', { name: member.contact.fullName })[0]!
    expect(
      within(memberRow.closest('tr')!).getByText(ta('adminCustomers:kind.member')),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('link', { name: new RegExp(ta('adminCustomers:views.guest')) }),
    )
    await user.clear(screen.getByLabelText(ta('adminCustomers:search')))
    await user.type(
      screen.getByLabelText(ta('adminCustomers:search')),
      guest.contact.phone.slice(-7),
    )
    const guests = await screen.findByRole('table', { name: ta('adminCustomers:views.guest') })
    expect(within(guests).getAllByText(ta('adminCustomers:kind.guest')).length).toBeGreaterThan(0)
    expect(within(guests).queryAllByText(ta('adminCustomers:kind.member'))).toHaveLength(0)
  })

  it('shows a guest’s booking history and what they paid', async () => {
    await signInAs('staff')
    const booking = allBookings().find(
      (candidate) => candidate.userId === null && candidate.paid > 0,
    )!
    const id = `g-${booking.contact.phone.replace(/\D/g, '')}`
    const theirs = allBookings().filter(
      (candidate) => candidate.userId === null && candidate.contact.phone === booking.contact.phone,
    )
    renderRoute(`/admin/customers/${id}`)

    const history = await screen.findByRole('table', { name: ta('adminCustomers:detail.history') })
    expect(within(history).getAllByRole('row')).toHaveLength(theirs.length + 1)
    expect(within(history).getByRole('link', { name: booking.reference })).toBeInTheDocument()
    const paid = theirs
      .filter((candidate) => candidate.currency === booking.currency)
      .reduce((sum, candidate) => sum + candidate.paid, 0)
    expect(
      screen.getAllByText(new RegExp(formatMoney(paid, booking.currency).replace(/[$.]/g, '\\$&')))
        .length,
    ).toBeGreaterThan(0)
  })
})
