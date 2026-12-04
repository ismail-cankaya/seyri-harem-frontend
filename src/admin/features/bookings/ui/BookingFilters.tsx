import { useTranslation } from 'react-i18next'
import { Search } from 'lucide-react'
import type { TourWithAvailability } from '@/entities/api'
import { formatShortDate } from '@/admin/shared/lib'
import { DateRangePicker, DenseField, DenseInput, DenseSelect } from '@/admin/shared/ui'
import {
  BOOKING_STATUSES,
  PAYMENT_STATES,
  ROOM_TYPES,
  SOURCES,
  type BookingFilter,
} from '../model/filter'

type Props = {
  filter: BookingFilter
  onChange: (patch: Partial<BookingFilter>) => void
}

/** Reference, name or phone; stays open on phones. */
export function BookingSearch({ filter, onChange }: Props) {
  const { t } = useTranslation('adminBookings')
  return (
    <DenseField label={t('filters.search')} className="sm:col-span-2">
      {(field) => (
        <div className="relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-muted"
          />
          <DenseInput
            {...field}
            type="search"
            value={filter.q ?? ''}
            onChange={(event) => onChange({ q: event.target.value })}
            placeholder={t('filters.searchPlaceholder')}
            className="w-full pl-8"
          />
        </div>
      )}
    </DenseField>
  )
}

/** The list's filter controls; every change goes straight to the URL. */
export function BookingFilters({
  filter,
  tours,
  onChange,
}: {
  filter: BookingFilter
  tours: TourWithAvailability[]
  onChange: (patch: Partial<BookingFilter>) => void
}) {
  const { t } = useTranslation(['adminBookings', 'admin', 'domain'])
  const sortedTours = [...tours].sort((a, b) => b.startDate.localeCompare(a.startDate))

  return (
    <>
      <DenseField label={t('filters.tour')}>
        {(field) => (
          <DenseSelect
            {...field}
            value={filter.tour ?? ''}
            onChange={(event) => onChange({ tour: event.target.value })}
          >
            <option value="">{t('admin:filters.all')}</option>
            {sortedTours.map((tour) => (
              <option key={tour.id} value={tour.id}>
                {tour.title} · {formatShortDate(tour.startDate)}
              </option>
            ))}
          </DenseSelect>
        )}
      </DenseField>

      <DenseField label={t('filters.status')}>
        {(field) => (
          <DenseSelect
            {...field}
            value={filter.status ?? ''}
            onChange={(event) =>
              onChange({ status: (event.target.value || undefined) as BookingFilter['status'] })
            }
          >
            <option value="">{t('admin:filters.all')}</option>
            <option value="active">{t('filters.active')}</option>
            {BOOKING_STATUSES.map((status) => (
              <option key={status} value={status}>
                {t(`domain:bookingStatus.${status}`)}
              </option>
            ))}
          </DenseSelect>
        )}
      </DenseField>

      <DenseField label={t('filters.payment')}>
        {(field) => (
          <DenseSelect
            {...field}
            value={filter.payment ?? ''}
            onChange={(event) =>
              onChange({ payment: (event.target.value || undefined) as BookingFilter['payment'] })
            }
          >
            <option value="">{t('admin:filters.all')}</option>
            {PAYMENT_STATES.map((state) => (
              <option key={state} value={state}>
                {t(`admin:paymentState.${state}`)}
              </option>
            ))}
          </DenseSelect>
        )}
      </DenseField>

      <DenseField label={t('filters.room')}>
        {(field) => (
          <DenseSelect
            {...field}
            value={filter.room ?? ''}
            onChange={(event) =>
              onChange({ room: (event.target.value || undefined) as BookingFilter['room'] })
            }
          >
            <option value="">{t('admin:filters.all')}</option>
            {ROOM_TYPES.map((room) => (
              <option key={room} value={room}>
                {t(`domain:roomType.${room}`)}
              </option>
            ))}
          </DenseSelect>
        )}
      </DenseField>

      <DenseField label={t('filters.source')}>
        {(field) => (
          <DenseSelect
            {...field}
            value={filter.source ?? ''}
            onChange={(event) =>
              onChange({ source: (event.target.value || undefined) as BookingFilter['source'] })
            }
          >
            <option value="">{t('admin:filters.all')}</option>
            {SOURCES.map((source) => (
              <option key={source} value={source}>
                {t(`admin:source.${source}`)}
              </option>
            ))}
          </DenseSelect>
        )}
      </DenseField>

      <DateRangePicker
        label={t('filters.created')}
        value={{ from: filter.from, to: filter.to }}
        onChange={(range) => onChange({ from: range.from, to: range.to })}
        className="sm:col-span-2 lg:col-span-3"
      />
    </>
  )
}
