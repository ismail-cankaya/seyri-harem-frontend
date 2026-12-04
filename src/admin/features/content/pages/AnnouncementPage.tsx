import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import { useSettingsQuery, useUpdateAnnouncementMutation } from '@/entities/api'
import { ANNOUNCEMENT_MAX, type Announcement } from '@/entities/content'
import { cn } from '@/shared/lib/cn'
import { Badge, Button } from '@/shared/ui'
import {
  dangerButtonClass,
  DenseField,
  DenseInput,
  DenseSelect,
  DenseTextarea,
  ErrorState,
  PageLoading,
  Panel,
} from '@/admin/shared/ui'
import {
  announcementInput,
  announcementSchema,
  announcementValues,
  TARGET_KEYS,
  type AnnouncementFormValues,
} from '../model/forms'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { ContentHeader } from '../ui/ContentHeader'
import { useFieldError } from '../ui/useFieldError'

export function AnnouncementPage() {
  const settings = useSettingsQuery()
  const header = <ContentHeader section="announcement" />
  if (settings.isError) {
    return (
      <>
        {header}
        <ErrorState onRetry={() => void settings.refetch()} />
      </>
    )
  }
  if (!settings.data) {
    return (
      <>
        {header}
        <PageLoading rows={3} />
      </>
    )
  }
  return (
    <>
      {header}
      <AnnouncementForm current={settings.data.announcement} />
    </>
  )
}

/** The strip as the site draws it (accent band, centred text, a close cross). */
function StripPreview({ text, linkLabel }: { text: string; linkLabel: string }) {
  return (
    <div className="flex items-center gap-3 rounded-sm bg-accent px-4 py-2 text-sm text-on-accent">
      <p className="flex-1 text-center break-words">
        {text}
        {linkLabel && (
          <>
            {' '}
            <span className="underline underline-offset-4">{linkLabel}</span>
          </>
        )}
      </p>
      <X aria-hidden className="size-4 shrink-0" />
    </div>
  )
}

function AnnouncementForm({ current }: { current: Announcement | null }) {
  const { t } = useTranslation('adminContent')
  const mutation = useUpdateAnnouncementMutation()
  const errorText = useFieldError()
  const [saved, setSaved] = useState(false)
  const [confirmingTakeDown, setConfirmingTakeDown] = useState(false)
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isDirty },
  } = useForm<AnnouncementFormValues, unknown, ReturnType<typeof announcementSchema.parse>>({
    resolver: zodResolver(announcementSchema),
    defaultValues: announcementValues(current),
  })
  const [text = '', target = '', linkLabel = ''] = useWatch({
    control,
    name: ['text', 'target', 'linkLabel'],
  })
  const live = current !== null

  const done = (announcement: Announcement | null) => {
    reset(announcementValues(announcement))
    setSaved(true)
  }

  const submit = handleSubmit((values) => {
    setSaved(false)
    mutation.mutate(announcementInput(values), {
      onSuccess: (settings) => done(settings.announcement),
    })
  })

  const takeDown = () =>
    mutation.mutate(null, {
      onSuccess: (settings) => {
        setConfirmingTakeDown(false)
        done(settings.announcement)
      },
    })

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      <Panel
        title={t('announcement.panel')}
        actions={
          <Badge tone={live ? 'success' : 'neutral'}>
            {t(live ? 'announcement.status.live' : 'announcement.status.off')}
          </Badge>
        }
      >
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <DenseField
            label={t('announcement.fields.text')}
            hint={
              <span className="flex justify-between gap-3">
                <span>{t('announcement.fields.textHint')}</span>
                <span
                  className={cn('tabular', text.length > ANNOUNCEMENT_MAX && 'text-danger')}
                  aria-hidden
                >
                  {t('announcement.fields.counter', {
                    count: text.length,
                    max: ANNOUNCEMENT_MAX,
                  })}
                </span>
              </span>
            }
            required
            error={errorText(errors.text, ANNOUNCEMENT_MAX)}
          >
            {(field) => <DenseTextarea {...field} rows={3} {...register('text')} />}
          </DenseField>
          <div className="grid gap-4 sm:grid-cols-2">
            <DenseField label={t('announcement.fields.link')}>
              {(field) => (
                <DenseSelect {...field} {...register('target')}>
                  <option value="">{t('announcement.fields.noLink')}</option>
                  {TARGET_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {t(`announcement.targets.${key}`)}
                    </option>
                  ))}
                </DenseSelect>
              )}
            </DenseField>
            {target && (
              <DenseField
                label={t('announcement.fields.linkLabel')}
                required
                error={errorText(errors.linkLabel, 40)}
              >
                {(field) => <DenseInput {...field} {...register('linkLabel')} />}
              </DenseField>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
            <Button type="submit" size="sm" disabled={mutation.isPending || (live && !isDirty)}>
              {live ? t('announcement.update') : t('announcement.publish')}
            </Button>
            {live && (
              <button
                type="button"
                onClick={() => setConfirmingTakeDown(true)}
                className={dangerButtonClass}
              >
                {t('announcement.takeDown')}
              </button>
            )}
            <output className="text-sm text-ink-muted" aria-live="polite">
              {saved && !isDirty ? t('saved') : ''}
            </output>
            {mutation.isError && !confirmingTakeDown && (
              <p role="alert" className="w-full text-sm text-danger">
                {t('failed')}
              </p>
            )}
          </div>
        </form>
      </Panel>

      <Panel title={t('announcement.preview')}>
        {text.trim() ? (
          <StripPreview text={text.trim()} linkLabel={target ? linkLabel.trim() : ''} />
        ) : (
          <p className="text-sm text-ink-muted">{t('announcement.previewEmpty')}</p>
        )}
      </Panel>

      <ConfirmDialog
        open={confirmingTakeDown}
        title={t('announcement.takeDownTitle')}
        body={t('announcement.takeDownBody')}
        confirmLabel={t('announcement.takeDown')}
        pending={mutation.isPending}
        failed={mutation.isError}
        onConfirm={takeDown}
        onClose={() => {
          mutation.reset()
          setConfirmingTakeDown(false)
        }}
      />
    </div>
  )
}
