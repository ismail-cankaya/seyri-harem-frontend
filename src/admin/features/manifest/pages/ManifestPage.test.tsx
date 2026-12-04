import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { allBookings, getDb, saveDb } from '@/entities/api/mock/db'
import { signInAs, ta } from '@/test/admin'
import { renderRoute } from '@/test/renderRoute'

describe('passenger manifest', () => {
  it('flags passports that end too soon after the return flight', async () => {
    await signInAs('staff')
    const tour = getDb().tours.find((candidate) => candidate.id === 'tour-2027-01')!
    const booking = allBookings().find(
      (candidate) => candidate.tourId === tour.id && candidate.status === 'paid',
    )!
    booking.passengers[0]!.passportExpiry = '2027-03-01'
    saveDb()
    renderRoute(`/admin/tours/${tour.id}/manifest`)

    const table = await screen.findByRole('table')
    const name = `${booking.passengers[0]!.firstName} ${booking.passengers[0]!.lastName}`
    expect(within(table).getAllByText(name).length).toBeGreaterThan(0)
    expect(screen.getByText(ta('adminManifest:stats.warnings'))).toBeInTheDocument()

    await userEvent
      .setup()
      .click(screen.getByRole('checkbox', { name: ta('adminManifest:warningsOnly') }))
    const rows = within(screen.getByRole('table')).getAllByRole('row').slice(1)
    expect(rows.length).toBeGreaterThan(0)
    expect(
      within(screen.getByRole('table')).getAllByText(
        ta('adminManifest:passportWarning', { date: '24.07.2027' }),
      ),
    ).toHaveLength(rows.length)
    // Exports are an admin permission (ADR-0004).
    expect(
      screen.queryByRole('button', { name: ta('adminManifest:export') }),
    ).not.toBeInTheDocument()
  })

  it('offers the Excel export to admins', async () => {
    await signInAs('admin')
    renderRoute('/admin/tours/tour-2027-01/manifest')
    expect(
      await screen.findByRole('button', { name: ta('adminManifest:export') }),
    ).toBeInTheDocument()
  })
})
