import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getAvailability } from '@/entities/booking'
import { allBookings, getDb } from '@/entities/api/mock/db'
import { signInAs, ta } from '@/test/admin'
import { renderRoute } from '@/test/renderRoute'

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const label = (key: string) => new RegExp(`^${escape(ta(key))}`)

/** An upcoming, published tour with seats sold, and how many. */
function soldTour() {
  const tour = getDb().tours.find(
    (candidate) =>
      candidate.status === 'published' &&
      allBookings().some((booking) => booking.tourId === candidate.id && booking.status === 'paid'),
  )!
  const seats = getAvailability(
    tour,
    allBookings().filter((booking) => booking.tourId === tour.id),
  ).seatsUsed
  return { tour, seats }
}

describe('tour edit', () => {
  it('will not take seat capacity below the seats already sold', async () => {
    await signInAs('admin')
    const { tour, seats } = soldTour()
    renderRoute(`/admin/tours/${tour.id}`)
    const user = userEvent.setup()

    const capacity = await screen.findByLabelText(label('adminTours:form.seatCapacity'))
    expect(screen.getByText(ta('adminTours:form.soldSeats', { count: seats }))).toBeInTheDocument()
    await user.clear(capacity)
    await user.type(capacity, String(seats - 1))
    await user.click(screen.getByRole('button', { name: ta('adminTours:form.save') }))

    expect(
      await screen.findByText(ta('adminTours:form.errors.seatsBelowSold', { min: seats })),
    ).toBeInTheDocument()
    expect(getDb().tours.find((candidate) => candidate.id === tour.id)!.seatCapacity).toBe(
      tour.seatCapacity,
    )

    // A room type with bookings keeps its type and cannot be removed.
    const firstRoom = screen.getByRole('group', {
      name: ta('adminTours:form.room.legend', { n: 1 }),
    })
    expect(within(firstRoom).getByText(ta('adminTours:form.room.inUse'))).toBeInTheDocument()
    expect(
      within(firstRoom).queryByRole('button', {
        name: ta('adminTours:form.room.remove', { n: 1 }),
      }),
    ).not.toBeInTheDocument()
  })

  it('saves an edit at the sold floor and closes the tour to sales', async () => {
    await signInAs('admin')
    const { tour, seats } = soldTour()
    renderRoute(`/admin/tours/${tour.id}`)
    const user = userEvent.setup()

    const capacity = await screen.findByLabelText(label('adminTours:form.seatCapacity'))
    await user.clear(capacity)
    await user.type(capacity, String(seats))
    await user.click(screen.getByRole('button', { name: ta('adminTours:form.save') }))
    expect(await screen.findByText(ta('adminTours:form.saved'))).toBeInTheDocument()
    expect(getDb().tours.find((candidate) => candidate.id === tour.id)!.seatCapacity).toBe(seats)

    await user.click(screen.getByRole('button', { name: ta('adminTours:status.close') }))
    expect(
      await screen.findByRole('button', { name: ta('adminTours:status.reopen') }),
    ).toBeInTheDocument()
    expect(getDb().tours.find((candidate) => candidate.id === tour.id)!.status).toBe('closed')
  })
})
