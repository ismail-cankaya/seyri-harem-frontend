import { mockApi } from '@/entities/api/mock/adapter'
import { mockAdminApi } from '@/entities/api/mock/adminAdapter'
import { resetMockDb } from '@/entities/api/mock/db'
import { isPaymentDue } from '@/entities/booking'
import { paymentState } from '@/entities/payment'
import {
  activeFilterCount,
  filterBookings,
  istanbulDate,
  matchesSearch,
  parseBookingFilter,
  roomTypeIndex,
} from './filter'

async function load() {
  await mockApi.login('personel@seyriharem.test', 'Personel2027!')
  const [bookings, tours] = await Promise.all([
    mockAdminApi.listBookings(),
    mockAdminApi.listTours(),
  ])
  return { bookings, tours, rooms: roomTypeIndex(tours) }
}

describe('booking filter', () => {
  beforeEach(() => resetMockDb())

  it('reads only known values from the URL', () => {
    const filter = parseBookingFilter(
      new URLSearchParams('q=+ayşe+&status=paid&payment=bogus&room=quad&from=2026-11-01&to=x'),
    )
    expect(filter).toEqual({
      q: 'ayşe',
      tour: undefined,
      status: 'paid',
      payment: undefined,
      room: 'quad',
      source: undefined,
      from: '2026-11-01',
      to: undefined,
      view: undefined,
    })
    expect(activeFilterCount(filter)).toBe(4)
  })

  it('finds a booking by reference, any spelling of the phone, or a passenger name', async () => {
    const { bookings } = await load()
    const booking = bookings.find((item) => item.contact.phone.startsWith('+90'))!
    const local = booking.contact.phone.slice(3)
    expect(matchesSearch(booking, booking.reference.toLowerCase())).toBe(true)
    expect(matchesSearch(booking, `0${local.slice(0, 3)} ${local.slice(3, 6)}`)).toBe(true)
    expect(matchesSearch(booking, booking.contact.phone)).toBe(true)
    const passenger = booking.passengers[0]
    expect(matchesSearch(booking, passenger.lastName.toLocaleUpperCase('tr-TR'))).toBe(true)
    expect(matchesSearch(booking, 'zzz-not-a-name')).toBe(false)
  })

  it('applies every filter and the search together', async () => {
    const { bookings, rooms } = await load()
    const target = bookings.find(
      (booking) => booking.status === 'deposit_paid' && booking.source === 'web',
    )!
    const day = istanbulDate(target.createdAt)
    const lastName = target.contact.fullName.split(' ').at(-1)!
    const roomType = rooms.get(`${target.tourId}:${target.rooms[0].roomId}`)!

    const result = filterBookings(
      bookings,
      {
        q: lastName,
        tour: target.tourId,
        status: 'deposit_paid',
        payment: 'partial',
        room: roomType,
        source: 'web',
        from: day,
        to: day,
      },
      rooms,
    )
    expect(result).toContainEqual(target)
    for (const booking of result) {
      expect(booking.tourId).toBe(target.tourId)
      expect(booking.status).toBe('deposit_paid')
      expect(paymentState(booking)).toBe('partial')
      expect(booking.source).toBe('web')
      expect(istanbulDate(booking.createdAt)).toBe(day)
      expect(matchesSearch(booking, lastName)).toBe(true)
    }

    // Each filter narrows on its own: dropping the search can only widen the list.
    const withoutSearch = filterBookings(bookings, { tour: target.tourId, status: 'deposit_paid' })
    expect(withoutSearch.length).toBeGreaterThanOrEqual(result.length)
    expect(filterBookings(bookings, { tour: target.tourId, q: 'zzz-not-a-name' })).toEqual([])
  })

  it('groups the place-holding statuses and orders the worklist by urgency', async () => {
    const { bookings } = await load()
    const active = filterBookings(bookings, { status: 'active' })
    expect(
      active.every((b) => ['pending_payment', 'deposit_paid', 'paid'].includes(b.status)),
    ).toBe(true)
    const due = filterBookings(bookings, { view: 'due' })
    expect(due.length).toBe(bookings.filter(isPaymentDue).length)
    const holds = due.filter((booking) => booking.status === 'pending_payment')
    expect(due.slice(0, holds.length)).toEqual(holds)
  })
})
