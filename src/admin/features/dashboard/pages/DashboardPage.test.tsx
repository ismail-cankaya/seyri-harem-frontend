import { screen, within } from '@testing-library/react'
import { signInAs, ta } from '@/test/admin'
import { renderRoute } from '@/test/renderRoute'

describe('dashboard', () => {
  it('shows the headline cards, the payment worklist and links each booking', async () => {
    await signInAs('staff')
    renderRoute('/admin')
    expect(
      await screen.findByRole('heading', { level: 1, name: ta('adminDashboard:title') }),
    ).toBeInTheDocument()

    const pendingCard = await screen.findByRole('link', {
      name: new RegExp(ta('adminDashboard:cards.pending')),
    })
    expect(pendingCard).toHaveAttribute('href', '/admin/bookings?view=due')

    const worklist = screen.getByRole('table', { name: ta('adminDashboard:worklist.title') })
    const rows = within(worklist).getAllByRole('row').slice(1)
    expect(rows.length).toBeGreaterThan(0)
    const firstLink = within(rows[0]).getAllByRole('link')[0]
    expect(firstLink.getAttribute('href')).toMatch(/^\/admin\/bookings\/SH-/)

    expect(
      screen.getByRole('heading', { level: 2, name: ta('adminDashboard:upcoming.title') }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('table', { name: ta('adminDashboard:chart.title') }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: ta('adminDashboard:activity.title') }),
    ).toBeInTheDocument()
  })
})
