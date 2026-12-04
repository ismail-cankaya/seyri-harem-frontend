import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { signInAs, ta } from '@/test/admin'
import { renderRoute } from '@/test/renderRoute'

function dataRows() {
  const table = screen.getByRole('table', { name: ta('adminBookings:title') })
  return within(table).getAllByRole('row').slice(1)
}

describe('bookings list', () => {
  it('keeps the filter in the URL and narrows the list as staff type', async () => {
    await signInAs('staff')
    const { router } = renderRoute('/admin/bookings?status=paid')
    await screen.findByRole('table', { name: ta('adminBookings:title') })
    expect(screen.getByLabelText(ta('adminBookings:filters.status'))).toHaveValue('paid')
    const paidRows = dataRows()
    expect(paidRows.length).toBeGreaterThan(0)

    const reference = within(paidRows[0]).getAllByRole('link')[0].textContent!
    await userEvent.type(screen.getByLabelText(ta('adminBookings:filters.search')), reference)
    expect(new URLSearchParams(router.state.location.search).get('q')).toBe(reference)
    expect(dataRows()).toHaveLength(1)
    expect(screen.getByText(ta('adminBookings:result', { count: 1 }))).toBeInTheDocument()
  })

  it('shows staff no export and admins the CSV button', async () => {
    await signInAs('staff')
    renderRoute('/admin/bookings')
    await screen.findByRole('table', { name: ta('adminBookings:title') })
    expect(screen.queryByRole('button', { name: /CSV/ })).not.toBeInTheDocument()
  })

  it('opens the payment worklist from the URL', async () => {
    await signInAs('admin')
    renderRoute('/admin/bookings?view=due')
    expect(
      await screen.findByRole('table', { name: ta('adminBookings:views.due') }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: ta('adminBookings:views.due') })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('button', { name: /CSV/ })).toBeInTheDocument()
  })
})
