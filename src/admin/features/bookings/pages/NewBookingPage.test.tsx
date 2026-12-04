import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getDb } from '@/entities/api/mock/db'
import { signInAs, ta } from '@/test/admin'
import { renderRoute } from '@/test/renderRoute'

/** Label text may carry a required marker and regex characters ("(WhatsApp)"). */
const label = (key: string) => new RegExp(ta(key).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))

describe('manual booking', () => {
  it('takes a phone booking on one page and opens it as a Panel booking', async () => {
    await signInAs('staff')
    const tour = getDb().tours.find(
      (candidate) =>
        candidate.status === 'published' &&
        candidate.roomMode === 'selectable' &&
        candidate.startDate > '2026-11-30' &&
        candidate.rooms.some((room) => room.sharedPrice !== null),
    )!
    const { router } = renderRoute('/admin/bookings/new')
    const user = userEvent.setup()

    await user.selectOptions(
      await screen.findByLabelText(new RegExp(`^${ta('adminBookings:new.tour')}`)),
      tour.id,
    )
    const maleBed = await screen.findAllByRole('button', {
      name: new RegExp(
        `${ta('domain:gender.male')}.*${ta('adminBookings:new.increase', { item: '' }).trim()}`,
      ),
    })
    await user.click(maleBed[0])

    const guest = await screen.findByRole('group', {
      name: new RegExp(ta('booking:guests.guestN', { n: 1 })),
    })
    await user.type(within(guest).getByLabelText(label('booking:guests.firstName')), 'Yusuf')
    await user.type(within(guest).getByLabelText(label('booking:guests.lastName')), 'Kaya')
    await user.type(within(guest).getByLabelText(label('booking:guests.birthDate')), '1970-05-05')
    await user.type(
      within(guest).getByLabelText(label('booking:guests.passportNumber')),
      'U7654321',
    )
    await user.type(
      within(guest).getByLabelText(label('booking:guests.passportExpiry')),
      '2032-01-01',
    )

    await user.type(screen.getByLabelText(label('booking:contact.fullName')), 'Yusuf Kaya')
    await user.type(screen.getByLabelText(label('booking:contact.phone')), '0532 111 22 33')
    await user.click(screen.getByRole('button', { name: ta('adminBookings:new.submit') }))

    await screen.findByRole('button', { name: ta('adminBookings:payment.add') })
    expect(router.state.location.pathname).toMatch(/^\/admin\/bookings\/SH-/)
    expect(screen.getByText(ta('admin:source.admin'))).toBeInTheDocument()
  })

  it('points at the rooms when no guest is chosen', async () => {
    await signInAs('staff')
    renderRoute('/admin/bookings/new')
    const user = userEvent.setup()
    const select = await screen.findByLabelText(new RegExp(`^${ta('adminBookings:new.tour')}`))
    await user.selectOptions(select, within(select).getAllByRole('option')[1])
    await user.click(screen.getByRole('button', { name: ta('adminBookings:new.submit') }))
    expect(await screen.findByText(ta('adminBookings:new.errors.noGuests'))).toBeInTheDocument()
  })
})
