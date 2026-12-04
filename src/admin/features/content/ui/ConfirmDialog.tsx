import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui'
import { Dialog } from '@/admin/shared/ui'

/** Outlined in the danger colour; `Button` variants would fight over the text colour. */
export const dangerButton =
  'inline-flex h-9 items-center justify-center rounded-full border border-danger px-4 text-sm font-medium whitespace-nowrap text-danger transition-colors hover:bg-danger/5 disabled:pointer-events-none disabled:opacity-45'

/** Asks once before something leaves the site (a question, a guide, the campaign strip). */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  pending,
  failed,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  body: ReactNode
  confirmLabel: string
  pending: boolean
  failed: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  const { t } = useTranslation(['admin', 'adminContent'])
  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="sm"
      title={title}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            {t('overlay.cancel')}
          </Button>
          <button type="button" onClick={onConfirm} disabled={pending} className={dangerButton}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm text-ink-muted">{body}</p>
      {failed && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {t('adminContent:failed')}
        </p>
      )}
    </Dialog>
  )
}
