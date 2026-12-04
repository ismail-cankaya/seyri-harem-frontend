import type { AdminTourRoster } from '@/entities/api'
import type { PhysicalRoom, RoomingGuest, RoomingPlan } from '@/entities/booking'
import type { Sheet } from '@/shared/lib/xlsx'

type Text = (key: string, options?: Record<string, unknown>) => string

/** The list the hotel receives: every room with its guests, then whoever is not placed yet. */
export function roomingSheet(
  roster: AdminTourRoster,
  plan: RoomingPlan,
  t: Text,
  roomLabel: (room: PhysicalRoom) => string,
): Sheet {
  const passport = (guest: RoomingGuest) =>
    roster.bookings.find((booking) => booking.reference === guest.reference)?.passengers[
      guest.index
    ]?.passportNumber ?? ''
  const use = (room: PhysicalRoom) =>
    room.use === 'private'
      ? t('adminRooming:use.private', { reference: room.reference })
      : room.use === 'shared' && room.gender
        ? t(`adminRooming:use.${room.gender}`)
        : t('adminRooming:use.empty')
  const guestCells = (guest: RoomingGuest) => [
    guest.firstName,
    guest.lastName,
    t(`domain:gender.${guest.gender}`),
    t(`booking:guests.group.${guest.ageGroup}`),
    passport(guest),
    guest.reference,
  ]
  const header = [
    'room',
    'use',
    'bed',
    'firstName',
    'lastName',
    'gender',
    'ageGroup',
    'passportNumber',
    'reference',
  ].map((column) => t(`adminRooming:xlsx.${column}`))

  return {
    name: t('adminRooming:xlsx.sheet'),
    rows: [
      header,
      ...plan.rooms
        .filter((room) => room.guests.length > 0)
        .flatMap((room) =>
          room.guests.map((guest, bed) => [
            roomLabel(room),
            use(room),
            bed + 1,
            ...guestCells(guest),
          ]),
        ),
      ...plan.unplaced.map((guest) => [
        t('adminRooming:xlsx.unplaced'),
        '',
        '',
        ...guestCells(guest),
      ]),
    ],
  }
}
