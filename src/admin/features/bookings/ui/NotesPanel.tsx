import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useAddNoteMutation, type AdminBookingDetail } from '@/entities/api'
import { Button } from '@/shared/ui'
import { ActivityFeed, DenseField, DenseTextarea, Panel } from '@/admin/shared/ui'

/** Internal notes and the booking's full history in one place, newest first. */
export function NotesPanel({ detail }: { detail: AdminBookingDetail }) {
  const { t } = useTranslation(['adminBookings', 'admin'])
  const mutation = useAddNoteMutation(detail.booking.reference)
  const [text, setText] = useState('')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!text.trim()) return
    mutation.mutate(text, { onSuccess: () => setText('') })
  }

  return (
    <Panel title={t('notes.title')}>
      <form onSubmit={submit} className="flex flex-col gap-2">
        <DenseField label={t('notes.label')} hint={t('notes.hint')}>
          {(field) => (
            <DenseTextarea
              {...field}
              rows={2}
              maxLength={1000}
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          )}
        </DenseField>
        <div className="flex items-center justify-end gap-3">
          {mutation.isError && (
            <p role="alert" className="text-sm text-danger">
              {t('admin:states.error')}
            </p>
          )}
          <Button
            size="sm"
            variant="outline"
            type="submit"
            disabled={!text.trim() || mutation.isPending}
          >
            {t('notes.add')}
          </Button>
        </div>
      </form>
      <div className="mt-3 border-t border-border">
        <ActivityFeed entries={detail.activity} showReference={false} />
      </div>
    </Panel>
  )
}
