import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui'
import { Drawer } from '@/admin/shared/ui'

/** Side panel holding one content form; the save button submits the form by id. */
export function EditorDrawer({
  open,
  title,
  formId,
  pending,
  error,
  onClose,
  children,
}: {
  open: boolean
  title: string
  formId: string
  pending: boolean
  /** Shown above the buttons when the save failed. */
  error?: string
  onClose: () => void
  children: ReactNode
}) {
  const { t } = useTranslation(['adminContent', 'admin'])
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          {error && (
            <p role="alert" className="mr-auto self-center text-sm text-danger">
              {error}
            </p>
          )}
          <Button variant="ghost" size="sm" onClick={onClose}>
            {t('admin:overlay.cancel')}
          </Button>
          <Button type="submit" form={formId} size="sm" disabled={pending}>
            {pending ? t('saving') : t('save')}
          </Button>
        </>
      }
    >
      {children}
    </Drawer>
  )
}
