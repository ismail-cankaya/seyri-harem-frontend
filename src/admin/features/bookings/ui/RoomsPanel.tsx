import { useTranslation } from 'react-i18next'
import { TriangleAlert } from 'lucide-react'
import type { AdminBookingDetail } from '@/entities/api'
import { describeGuests } from '@/entities/booking'
import { ageGroupOn, isPassportValidForTrip } from '@/entities/passenger'
import { findRoom } from '@/entities/tour'
import { formatDate } from '@/shared/lib/date'
import { Panel } from '@/admin/shared/ui'

/** Each room of the booking with the guests sleeping in it, plus the chosen extras. */
export function RoomsPanel({ detail }: { detail: AdminBookingDetail }) {
  const { t } = useTranslation(['adminBookings', 'domain'])
  const { booking, tour } = detail

  return (
    <Panel
      title={t('rooms.title')}
      actions={<span className="text-ink-muted">{describeGuests(booking.rooms)}</span>}
    >
      <ol className="flex flex-col gap-5">
        {booking.rooms.map((allocation, index) => {
          const room = findRoom(tour, allocation.roomId)
          const guests = booking.passengers.filter(
            (passenger) => passenger.allocationIndex === index,
          )
          return (
            <li key={index}>
              <h3 className="text-sm font-semibold normal-case">
                {room ? t(`domain:roomType.${room.roomType}`) : allocation.roomId}
                <span className="ml-2 font-normal text-ink-muted">
                  {allocation.kind === 'private'
                    ? t(tour.roomMode === 'fixed' ? 'rooms.package' : 'rooms.private')
                    : t('rooms.shared', { gender: t(`domain:gender.${allocation.gender}`) })}
                </span>
              </h3>
              {guests.length === 0 ? (
                <p className="mt-1 text-sm text-ink-muted">{t('rooms.noPassengers')}</p>
              ) : (
                <div className="-mx-5 mt-2 overflow-x-auto">
                  <table className="w-full text-sm">
                    <caption className="sr-only">{t('rooms.caption', { room: index + 1 })}</caption>
                    <thead>
                      <tr className="text-left text-xs text-ink-muted">
                        <th scope="col" className="px-5 pb-1.5 font-medium">
                          {t('rooms.name')}
                        </th>
                        <th scope="col" className="px-3 pb-1.5 font-medium">
                          {t('rooms.group')}
                        </th>
                        <th scope="col" className="px-3 pb-1.5 font-medium">
                          {t('rooms.birthDate')}
                        </th>
                        <th scope="col" className="px-3 pb-1.5 font-medium">
                          {t('rooms.passport')}
                        </th>
                        <th scope="col" className="px-5 pb-1.5 font-medium">
                          {t('rooms.expiry')}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {guests.map((passenger) => {
                        const valid = isPassportValidForTrip(passenger.passportExpiry, tour.endDate)
                        return (
                          <tr
                            key={`${passenger.firstName}-${passenger.passportNumber}`}
                            className="border-t border-border"
                          >
                            <td className="px-5 py-2">
                              {passenger.firstName} {passenger.lastName}
                              <span className="ml-1.5 text-xs text-ink-muted">
                                {t(`domain:gender.${passenger.gender}`)}
                              </span>
                            </td>
                            <td className="px-3 py-2">
                              {t(
                                `rooms.ageGroup.${ageGroupOn(passenger.birthDate, tour.startDate)}`,
                              )}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap tabular">
                              {formatDate(passenger.birthDate)}
                            </td>
                            <td className="px-3 py-2 tabular">{passenger.passportNumber}</td>
                            <td className="px-5 py-2 whitespace-nowrap tabular">
                              {valid ? (
                                formatDate(passenger.passportExpiry)
                              ) : (
                                <span className="inline-flex items-center gap-1 font-medium text-danger">
                                  <TriangleAlert aria-hidden className="size-3.5" />
                                  {formatDate(passenger.passportExpiry)}
                                  <span className="sr-only">{t('rooms.passportShort')}</span>
                                </span>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </li>
          )
        })}
      </ol>

      {booking.extras.length > 0 && (
        <section aria-labelledby="booking-extras" className="mt-5 border-t border-border pt-4">
          <h3 id="booking-extras" className="mb-2 text-xs font-medium tracking-wide text-ink-muted">
            {t('rooms.extras')}
          </h3>
          <ul className="flex flex-wrap gap-2 text-sm">
            {booking.extras.map((selection) => {
              const extra = tour.extras.find((item) => item.id === selection.extraId)
              return (
                <li key={selection.extraId} className="rounded-full border border-border px-3 py-1">
                  {extra?.name ?? selection.extraId} × {selection.quantity}
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {booking.note && (
        <section aria-labelledby="booking-note" className="mt-5 border-t border-border pt-4">
          <h3 id="booking-note" className="mb-1 text-xs font-medium tracking-wide text-ink-muted">
            {t('rooms.customerNote')}
          </h3>
          <p className="text-sm whitespace-pre-line">{booking.note}</p>
        </section>
      )}
    </Panel>
  )
}
