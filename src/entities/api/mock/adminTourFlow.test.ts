import { ApiError } from '../client'
import type { TourInput } from '../admin'
import { mockApi } from './adapter'
import { mockAdminApi } from './adminAdapter'
import { allBookings, getDb, resetMockDb } from './db'

const signIn = (role: 'admin' | 'staff') =>
  role === 'admin'
    ? mockApi.login('admin@seyriharem.test', 'Yonetici2027!')
    : mockApi.login('personel@seyriharem.test', 'Personel2027!')

/** The tour back as the form would send it, with `patch` applied. */
async function inputOf(id: string, patch: Partial<TourInput> = {}): Promise<TourInput> {
  const { tour } = await mockAdminApi.getTour(id)
  const { id: _id, status: _status, hotels, availability: _availability, ...rest } = tour
  return { ...rest, hotelIds: hotels.map((hotel) => hotel.id), ...patch }
}

/** An upcoming tour that has sold places. */
function soldTour() {
  const tour = getDb().tours.find(
    (candidate) =>
      candidate.status === 'published' &&
      candidate.roomMode === 'selectable' &&
      allBookings().some((booking) => booking.tourId === candidate.id && booking.status === 'paid'),
  )!
  return tour
}

describe('tour management (mock API)', () => {
  beforeEach(() => resetMockDb())

  it('refuses seat capacity or room counts below what is sold', async () => {
    await signIn('admin')
    const { id } = soldTour()
    const { sold, tour } = await mockAdminApi.getTour(id)
    expect(sold.seats).toBeGreaterThan(0)

    await expect(
      mockAdminApi.updateTour(id, await inputOf(id, { seatCapacity: sold.seats - 1 })),
    ).rejects.toMatchObject({ code: 'below_sold' })

    const used = tour.rooms.find((room) => (sold.rooms[room.id]?.rooms ?? 0) > 0)!
    const rooms = tour.rooms.map((room) =>
      room.id === used.id ? { ...room, roomCount: sold.rooms[used.id]!.rooms - 1 } : room,
    )
    await expect(mockAdminApi.updateTour(id, await inputOf(id, { rooms }))).rejects.toBeInstanceOf(
      ApiError,
    )

    // Exactly the sold floor is fine, and the site sees no free seat left.
    const saved = await mockAdminApi.updateTour(id, await inputOf(id, { seatCapacity: sold.seats }))
    expect(saved.tour.seatCapacity).toBe(sold.seats)
    const site = (await mockApi.listTours()).find((candidate) => candidate.id === id)!
    expect(site.availability.status).toBe('full')
  })

  it('creates a draft, publishes it and the site lists it', async () => {
    await signIn('admin')
    const template = await inputOf(soldTour().id)
    const created = await mockAdminApi.createTour({
      ...template,
      slug: 'nisan-umresi-2027',
      title: 'Nisan Umresi',
      startDate: '2027-04-10',
      endDate: '2027-04-24',
      makkahNights: 7,
      madinahNights: 7,
      rooms: template.rooms.map(({ id: _id, ...room }) => room),
      extras: [],
    })
    expect(created.tour.status).toBe('draft')
    expect(created.tour.rooms.every((room) => room.id)).toBe(true)
    expect((await mockApi.listTours()).some((tour) => tour.slug === 'nisan-umresi-2027')).toBe(
      false,
    )

    await mockAdminApi.setTourStatus(created.tour.id, 'published')
    expect((await mockApi.listTours()).some((tour) => tour.slug === 'nisan-umresi-2027')).toBe(true)
    await expect(mockAdminApi.setTourStatus(created.tour.id, 'completed')).rejects.toMatchObject({
      code: 'validation',
    })
  })

  it('keeps addresses unique and the tours screen admin-only', async () => {
    await signIn('admin')
    const { id } = soldTour()
    const other = getDb().tours.find((tour) => tour.id !== id)!
    await expect(
      mockAdminApi.updateTour(id, await inputOf(id, { slug: other.slug })),
    ).rejects.toMatchObject({ code: 'slug_taken' })

    await signIn('staff')
    await expect(mockAdminApi.getTour(id)).rejects.toMatchObject({ code: 'unauthorized' })
  })
})
