import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getDb } from '@/entities/api/mock/db'
import { signInAs, ta } from '@/test/admin'
import { renderRoute } from '@/test/renderRoute'

describe('tours list', () => {
  it('lists upcoming tours with occupancy and links each to its form', async () => {
    await signInAs('admin')
    const upcoming = getDb()
      .tours.filter((tour) => tour.status === 'published' && tour.endDate >= '2026-11-30')
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
    renderRoute('/admin/tours')

    const table = await screen.findByRole('table')
    const link = within(table).getByRole('link', { name: upcoming[0]!.title })
    expect(link).toHaveAttribute('href', `/admin/tours/${upcoming[0]!.id}`)
    expect(
      screen.getByText(ta('adminTours:result', { count: upcoming.length })),
    ).toBeInTheDocument()

    await userEvent.setup().click(screen.getByRole('link', { name: ta('adminTours:views.draft') }))
    expect(await screen.findByText(ta('adminTours:empty.title'))).toBeInTheDocument()
  })

  it('is closed to staff without the tours permission', async () => {
    await signInAs('staff')
    renderRoute('/admin/tours')
    expect(
      await screen.findByRole('heading', { name: ta('admin:denied.title') }),
    ).toBeInTheDocument()
  })
})
