import { moveError, roomingPlan } from '@/entities/booking'
import { mockApi } from './adapter'
import { mockAdminApi } from './adminAdapter'
import { allBookings, getDb, resetMockDb } from './db'

/** An upcoming tour with shared guests of both genders waiting for a room. */
function mixedTour() {
  return getDb().tours.find((tour) => {
    const genders = new Set(
      allBookings()
        .filter(
          (booking) =>
            booking.tourId === tour.id &&
            booking.status !== 'cancelled' &&
            booking.status !== 'expired',
        )
        .flatMap((booking) => booking.rooms)
        .flatMap((room) => (room.kind === 'shared' ? [`${room.roomId}|${room.gender}`] : [])),
    )
    return (
      tour.status === 'published' &&
      [...genders].some(
        (entry) => genders.has(entry.replace('|male', '|female')) && entry.endsWith('|male'),
      )
    )
  })!
}

describe('rooming (mock API)', () => {
  beforeEach(async () => {
    resetMockDb()
    await mockApi.login('personel@seyriharem.test', 'Personel2027!')
  })

  it('places a shared guest and refuses the other gender in the same room', async () => {
    const tour = mixedTour()
    const roster = await mockAdminApi.getRoster(tour.id)
    const plan = roomingPlan(roster.tour, roster.bookings, roster.assignments)
    const shared = plan.unplaced.filter((guest) => guest.kind === 'shared')
    const man = shared.find(
      (guest) =>
        guest.gender === 'male' &&
        shared.some((other) => other.gender === 'female' && other.roomId === guest.roomId) &&
        plan.rooms.some((room) => room.use === 'empty' && moveError(guest, room) === null),
    )!
    const woman = shared.find((guest) => guest.gender === 'female' && guest.roomId === man.roomId)!
    const room = plan.rooms.find(
      (entry) => entry.use === 'empty' && moveError(man, entry) === null,
    )!

    const after = await mockAdminApi.assignRoom(tour.id, man.key, room.key)
    expect(after.assignments[man.key]).toBe(room.key)
    expect(getDb().activity[0]).toMatchObject({ type: 'rooming_updated', tourId: tour.id })

    await expect(mockAdminApi.assignRoom(tour.id, woman.key, room.key)).rejects.toMatchObject({
      code: 'validation',
      message: 'gender',
    })
  })

  it('never fills a room past its beds', async () => {
    const tour = mixedTour()
    let roster = await mockAdminApi.getRoster(tour.id)
    const plan = roomingPlan(roster.tour, roster.bookings, roster.assignments)
    const first = plan.unplaced.find(
      (guest) =>
        guest.kind === 'shared' &&
        plan.rooms.some((room) => room.use === 'empty' && moveError(guest, room) === null),
    )!
    const room = plan.rooms.find(
      (entry) => moveError(first, entry) === null && entry.use === 'empty',
    )!
    const sameKind = plan.unplaced.filter(
      (guest) =>
        guest.kind === 'shared' && guest.gender === first.gender && guest.roomId === first.roomId,
    )
    for (const guest of sameKind.slice(0, room.capacity)) {
      roster = await mockAdminApi.assignRoom(tour.id, guest.key, room.key)
    }
    const extra = sameKind[room.capacity]
    if (extra) {
      await expect(mockAdminApi.assignRoom(tour.id, extra.key, room.key)).rejects.toMatchObject({
        message: 'capacity',
      })
    }
    const full = roomingPlan(roster.tour, roster.bookings, roster.assignments).rooms.find(
      (entry) => entry.key === room.key,
    )!
    expect(full.guests.length).toBeLessThanOrEqual(full.capacity)
  })

  it('auto-places everyone waiting and logs exports for admins only', async () => {
    const tour = mixedTour()
    const roster = await mockAdminApi.autoPlaceRooming(tour.id)
    const plan = roomingPlan(roster.tour, roster.bookings, roster.assignments)
    expect(plan.unplaced.filter((guest) => guest.kind === 'shared')).toEqual([])
    for (const room of plan.rooms.filter((entry) => entry.use === 'shared')) {
      expect(room.guests.length).toBeLessThanOrEqual(room.capacity)
      expect(new Set(room.guests.map((guest) => guest.gender)).size).toBe(1)
    }

    await expect(
      mockAdminApi.logExport({ kind: 'manifest_xlsx', tourId: tour.id, rows: 3 }),
    ).rejects.toMatchObject({ code: 'unauthorized' })
    await mockApi.login('admin@seyriharem.test', 'Yonetici2027!')
    await mockAdminApi.logExport({ kind: 'manifest_xlsx', tourId: tour.id, rows: 3 })
    expect(getDb().activity[0]).toMatchObject({
      type: 'data_exported',
      data: { kind: 'manifest_xlsx' },
    })
  })
})
