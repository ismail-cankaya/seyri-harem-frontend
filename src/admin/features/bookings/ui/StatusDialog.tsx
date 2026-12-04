import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError, useChangeStatusMutation, type AdminBooking } from '@/entities/api'
import { nextStatuses, type BookingStatus } from '@/entities/booking'
import { todayISO } from '@/shared/lib/date'
import { Button } from '@/shared/ui'
import { DenseField, DenseSelect, DenseTextarea, Dialog } from '@/admin/shared/ui'
import { selectableStatuses } from '../model/plan'

/** Moves a booking along ADR-0003; cancelling asks why, for the log. */
export function StatusDialog({
  booking,
  open,
  onClose,
}: {
  booking: AdminBooking
  open: boolean
  onClose: () => void
}) {
  const { t } = useTranslation(['adminBookings', 'admin', 'domain'])
  const mutation = useChangeStatusMutation(booking.reference)
  const options = selectableStatuses(
    nextStatuses(booking.status),
    booking,
    booking.tour.endDate < todayISO(),
  )
  const [to, setTo] = useState<BookingStatus | ''>('')
  const [reason, setReason] = useState('')
  const [touched, setTouched] = useState(false)
  const needsReason = to === 'cancelled'
  const reasonMissing = needsReason && reason.trim() === ''

  const close = () => {
    setTo('')
    setReason('')
    setTouched(false)
    mutation.reset()
    onClose()
  }

  const submit = () => {
    setTouched(true)
    if (!to || reasonMissing) return
    mutation.mutate({ to, reason: reason.trim() || undefined }, { onSuccess: close })
  }

  const failure =
    mutation.error instanceof ApiError && mutation.error.code === 'unavailable'
      ? t('status.errors.unavailable')
      : mutation.isError
        ? t('admin:states.error')
        : null

  return (
    <Dialog
      open={open}
      onClose={close}
      size="sm"
      title={t('status.title')}
      description={t('status.current', { status: t(`domain:bookingStatus.${booking.status}`) })}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={close}>
            {t('admin:overlay.cancel')}
          </Button>
          <Button
            size="sm"
            variant={to === 'cancelled' ? 'outline' : 'primary'}
            onClick={submit}
            disabled={!to || mutation.isPending}
            className={
              to === 'cancelled' ? 'border-danger text-danger hover:bg-danger/5' : undefined
            }
          >
            {to === 'cancelled' ? t('status.confirmCancel') : t('status.confirm')}
          </Button>
        </>
      }
    >
      {options.length === 0 ? (
        <p className="text-sm text-ink-muted">{t('status.none')}</p>
      ) : (
        <div className="flex flex-col gap-4">
          <DenseField label={t('status.to')} required>
            {(field) => (
              <DenseSelect
                {...field}
                value={to}
                onChange={(event) => setTo(event.target.value as BookingStatus)}
              >
                <option value="">{t('status.choose')}</option>
                {options.map((status) => (
                  <option key={status} value={status}>
                    {t(`domain:bookingStatus.${status}`)}
                  </option>
                ))}
              </DenseSelect>
            )}
          </DenseField>
          {to && <p className="text-sm text-ink-muted">{t(`status.effects.${to}`)}</p>}
          <DenseField
            label={t('status.reason')}
            required={needsReason}
            error={touched && reasonMissing ? t('status.errors.reason') : undefined}
          >
            {(field) => (
              <DenseTextarea
                {...field}
                rows={2}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            )}
          </DenseField>
          {failure && (
            <p role="alert" className="text-sm text-danger">
              {failure}
            </p>
          )}
        </div>
      )}
    </Dialog>
  )
}
