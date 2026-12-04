import type { AdminBooking, AdminTourRoster } from '@/entities/api'
import { roomOf, type PhysicalRoom, type RoomingPlan } from '@/entities/booking'
import {
  ageGroupOn,
  isPassportValidForTrip,
  type AgeGroup,
  type Passenger,
} from '@/entities/passenger'
import type { Sheet } from '@/shared/lib/xlsx'
import { formatNumericDate } from '@/admin/shared/lib'

export type ManifestRow = Passenger & {
  key: string
  no: number
  ageGroup: AgeGroup
  /** Passport ends within six months of the return flight (Saudi entry rule). */
  passportWarning: boolean
  room: PhysicalRoom | null
  booking: AdminBooking
}

/** Every passenger of the tour's active bookings, in booking order, with their room. */
export function manifestRows(roster: AdminTourRoster, plan: RoomingPlan): ManifestRow[] {
  let no = 0
  return roster.bookings.flatMap((booking) =>
    booking.passengers.map((passenger, index) => {
      const key = `${booking.reference}:${index}`
      no += 1
      return {
        ...passenger,
        key,
        no,
        ageGroup: ageGroupOn(passenger.birthDate, roster.tour.startDate),
        passportWarning: !isPassportValidForTrip(passenger.passportExpiry, roster.tour.endDate),
        room: roomOf(plan, key),
        booking,
      }
    }),
  )
}

const fold = (text: string) => text.toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim()

export function filterManifest(rows: ManifestRow[], query: string, warningsOnly: boolean) {
  const q = fold(query)
  return rows.filter(
    (row) =>
      (!warningsOnly || row.passportWarning) &&
      (!q ||
        fold(`${row.firstName} ${row.lastName}`).includes(q) ||
        fold(row.passportNumber).includes(q) ||
        fold(row.booking.reference).includes(q)),
  )
}

export function manifestCounts(rows: ManifestRow[]) {
  return {
    total: rows.length,
    adult: rows.filter((row) => row.ageGroup === 'adult').length,
    child: rows.filter((row) => row.ageGroup === 'child').length,
    infant: rows.filter((row) => row.ageGroup === 'infant').length,
    warnings: rows.filter((row) => row.passportWarning).length,
  }
}

type Text = (key: string, options?: Record<string, unknown>) => string

/** The visa / airline list: one row per passenger, dates as dd.mm.yyyy text. */
export function manifestSheet(
  rows: ManifestRow[],
  t: Text,
  roomLabel: (room: PhysicalRoom) => string,
): Sheet {
  const header = [
    'no',
    'firstName',
    'lastName',
    'gender',
    'birthDate',
    'ageGroup',
    'nationality',
    'passportNumber',
    'passportExpiry',
    'passportWarning',
    'room',
    'reference',
    'status',
    'contact',
    'phone',
  ].map((column) => t(`adminManifest:xlsx.${column}`))
  return {
    name: t('adminManifest:xlsx.sheet'),
    rows: [
      header,
      ...rows.map((row) => [
        row.no,
        row.firstName,
        row.lastName,
        t(`domain:gender.${row.gender}`),
        formatNumericDate(row.birthDate),
        t(`booking:guests.group.${row.ageGroup}`),
        row.nationality,
        row.passportNumber,
        formatNumericDate(row.passportExpiry),
        row.passportWarning ? t('adminManifest:xlsx.yes') : '',
        row.room ? roomLabel(row.room) : t('adminManifest:unplaced'),
        row.booking.reference,
        t(`domain:bookingStatus.${row.booking.status}`),
        row.booking.contact.fullName,
        row.booking.contact.phone,
      ]),
    ],
  }
}
