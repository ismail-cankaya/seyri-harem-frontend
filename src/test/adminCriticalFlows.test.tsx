import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { api } from '@/entities/api'
import { mockAdminApi } from '@/entities/api/mock/adminAdapter'
import { allBookings, findTour, getDb } from '@/entities/api/mock/db'
import {
  bedsUsed,
  isActiveBooking,
  roomingPlan,
  seatBreakdown,
  seatedGuests,
} from '@/entities/booking'
import type { Passenger } from '@/entities/passenger'
import { can, type Permission, type UserRole } from '@/entities/user'
import { signInAs, ta } from './admin'
import { renderRoute } from './renderRoute'

/**
 * Phase 5 acceptance (docs/prompts/frontend/phase-05-admin.md, step 15): the flows the panel
 * exists for, end to end through the screens, the mock API and the site.
 */

const guest = (firstName: string, gender: Passenger['gender']): Passenger => ({
  firstName,
  lastName: 'Kaya',
  birthDate: '1975-03-03',
  gender,
  nationality: 'TR',
  passportNumber: 'U7654321',
  passportExpiry: '2031-01-01',
  allocationIndex: 0,
})

function seatsOf(tourId: string) {
  const tour = findTour(tourId)!
  return seatBreakdown(
    tour,
    allBookings().filter((booking) => booking.tourId === tourId),
  )
}

describe('admin critical flows', () => {
  it('a payment moves the booking to deposit paid and its seats to the deposit bar', async () => {
    await signInAs('staff')
    const booking = allBookings().find(
      (candidate) =>
        candidate.status === 'pending_payment' &&
        candidate.paid === 0 &&
        (candidate.holdExpiresAt ?? '') > new Date().toISOString(),
    )!
    const tour = findTour(booking.tourId)!
    const seats = seatedGuests(booking.rooms)
    const before = seatsOf(tour.id)
    const remaining = (await api.getTour(tour.slug)).availability.remaining

    renderRoute(`/admin/bookings/${booking.reference}`)
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: ta('adminBookings:payment.add') }))
    const dialog = await screen.findByRole('dialog', { name: ta('adminBookings:payment.addTitle') })
    await user.click(within(dialog).getByRole('button', { name: ta('adminBookings:payment.save') }))
    expect(await screen.findByText(ta('domain:bookingStatus.deposit_paid'))).toBeInTheDocument()

    const after = seatsOf(tour.id)
    expect(after.pending).toBe(before.pending - seats)
    expect(after.deposit).toBe(before.deposit + seats)
    // Paying does not take or free places: the site sells the same number.
    expect((await api.getTour(tour.slug)).availability.remaining).toBe(remaining)
  })

  it('a phone booking from the panel takes places the site then stops selling', async () => {
    await signInAs('staff')
    const before = (await api.getTour('aralik-umresi-2026')).availability.remaining
    await mockAdminApi.createBooking({
      tourId: 'tour-2026-12',
      rooms: [{ kind: 'shared', roomId: 'quad', gender: 'male', adults: 2 }],
      extras: [],
      passengers: [guest('Yusuf', 'male'), guest('Ömer', 'male')],
      contact: { fullName: 'Yusuf Kaya', phone: '+905321112244' },
    })

    renderRoute('/umre-turlari?month=2026-12')
    const day = await screen.findByRole('button', { name: /14 Aralık 2026: Aralık Umresi/ })
    expect(day).toHaveAccessibleName(
      expect.stringContaining(ta('domain:availability.limited', { count: before - 2 })),
    )
  })

  it('auto placement keeps every rooming rule on every tour', async () => {
    await signInAs('staff')
    const tourIds = [
      ...new Set(
        allBookings()
          .filter(isActiveBooking)
          .map((booking) => booking.tourId),
      ),
    ]
    expect(tourIds.length).toBeGreaterThan(3)
    for (const tourId of tourIds) {
      const roster = await mockAdminApi.autoPlaceRooming(tourId)
      const plan = roomingPlan(roster.tour, roster.bookings, roster.assignments)
      for (const room of plan.rooms) {
        expect(bedsUsed(room)).toBeLessThanOrEqual(room.capacity)
        expect(room.guests.every((entry) => entry.roomId === room.roomId)).toBe(true)
        if (room.use === 'private') {
          expect(new Set(room.guests.map((entry) => entry.reference)).size).toBe(1)
        }
        if (room.use === 'shared') {
          expect(room.guests.every((entry) => entry.kind === 'shared')).toBe(true)
          expect(new Set(room.guests.map((entry) => entry.gender)).size).toBe(1)
        }
      }
    }
  })

  it('every booking filter lists exactly the bookings it describes', async () => {
    await signInAs('admin')
    const { router } = renderRoute('/admin/bookings')
    await screen.findByRole('table', { name: ta('adminBookings:title') })
    const cases: Array<[string, (booking: ReturnType<typeof allBookings>[number]) => boolean]> = [
      ['status=paid', (booking) => booking.status === 'paid'],
      ['status=cancelled', (booking) => booking.status === 'cancelled'],
      ['status=active', (booking) => isActiveBooking(booking) && booking.status !== 'completed'],
      ['source=admin', (booking) => booking.source === 'admin'],
      [
        'tour=tour-2026-12&status=deposit_paid',
        (booking) => booking.tourId === 'tour-2026-12' && booking.status === 'deposit_paid',
      ],
    ]
    for (const [query, matches] of cases) {
      await router.navigate(`/admin/bookings?${query}`)
      const count = allBookings().filter(matches).length
      expect(
        await screen.findByText(ta('adminBookings:result', { count })),
        query,
      ).toBeInTheDocument()
    }
  })

  it('opens each screen only to the roles allowed to use it', async () => {
    const screens: Array<[string, Permission]> = [
      ['/admin', 'panel.access'],
      ['/admin/bookings', 'bookings.manage'],
      ['/admin/payments', 'payments.record'],
      ['/admin/tours', 'tours.manage'],
      ['/admin/content/faq', 'content.manage'],
      ['/admin/settings', 'settings.manage'],
    ]
    for (const role of ['staff', 'admin'] as UserRole[]) {
      await signInAs(role)
      for (const [path, permission] of screens) {
        const view = renderRoute(path)
        const heading = await screen.findByRole('heading', { level: 1 })
        if (can(role, permission)) {
          expect(heading, `${role} ${path}`).not.toHaveTextContent(ta('admin:denied.title'))
        } else {
          expect(heading, `${role} ${path}`).toHaveTextContent(ta('admin:denied.title'))
        }
        view.unmount()
      }
    }
  })

  it('refuses the same calls on the API, whatever the screen shows', async () => {
    await signInAs('customer')
    await expect(mockAdminApi.listBookings()).rejects.toMatchObject({ code: 'unauthorized' })

    await signInAs('staff')
    const settings = structuredClone(getDb().settings)
    const adminOnly: Array<() => Promise<unknown>> = [
      () => mockAdminApi.listHotels(),
      () => mockAdminApi.setTourStatus('tour-2026-12', 'closed'),
      () => mockAdminApi.logExport({ kind: 'bookings_csv', rows: 1 }),
      () => mockAdminApi.updateAnnouncement(null),
      () => mockAdminApi.deleteFaq(getDb().faqs[0]!.id),
      () =>
        mockAdminApi.updateSettings({
          contact: settings.contact,
          holdHours: 12,
          paymentMethods: settings.paymentMethods,
        }),
      () => mockAdminApi.listPanelUsers(),
    ]
    for (const call of adminOnly) {
      await expect(call()).rejects.toMatchObject({ code: 'unauthorized' })
    }
    expect(getDb().settings).toEqual(settings)
    await expect(mockAdminApi.listBookings()).resolves.not.toHaveLength(0)
  })
})
