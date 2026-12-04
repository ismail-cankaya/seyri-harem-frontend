import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useExtendHoldMutation, type AdminBooking } from '@/entities/api'
import { Button } from '@/shared/ui'
import { formatDateTime } from '@/admin/shared/lib'
import { Dialog } from '@/admin/shared/ui'

const CHOICES = [12, 24, 48, 72]

/** Gives an unpaid booking more time before its places are released. */
export function ExtendHoldDialog({
  booking,
  open,
  onClose,
}: {
  booking: AdminBooking
  open: boolean
  onClose: () => void
}) {
  const { t } = useTranslation(['adminBookings', 'admin'])
  const mutation = useExtendHoldMutation(booking.reference)
  const [hours, setHours] = useState(24)

  const close = () => {
    mutation.reset()
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      size="sm"
      title={t('hold.title')}
      description={
        booking.holdExpiresAt
          ? t('hold.current', { until: formatDateTime(booking.holdExpiresAt) })
          : undefined
      }
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={close}>
            {t('admin:overlay.cancel')}
          </Button>
          <Button
            size="sm"
            onClick={() => mutation.mutate(hours, { onSuccess: close })}
            disabled={mutation.isPending}
          >
            {t('hold.confirm', { count: hours })}
          </Button>
        </>
      }
    >
      <fieldset>
        <legend className="mb-2 text-xs font-medium text-ink-muted">{t('hold.by')}</legend>
        <div className="grid grid-cols-4 gap-2">
          {CHOICES.map((choice) => (
            <label
              key={choice}
              className="flex h-10 cursor-pointer items-center justify-center rounded-sm border border-border text-sm has-checked:border-ink has-checked:bg-ink has-checked:text-surface"
            >
              <input
                type="radio"
                name="hold-hours"
                value={choice}
                checked={hours === choice}
                onChange={() => setHours(choice)}
                className="sr-only"
              />
              {t('hold.hours', { count: choice })}
            </label>
          ))}
        </div>
      </fieldset>
      {mutation.isError && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {t('admin:states.error')}
        </p>
      )}
    </Dialog>
  )
}
