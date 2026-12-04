import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { ApiError, useInvitePanelUserMutation } from '@/entities/api'
import { phoneToE164 } from '@/entities/content'
import { Button } from '@/shared/ui'
import { DenseField, DenseInput, DenseSelect, Dialog } from '@/admin/shared/ui'
import { inviteSchema, type InviteFormValues } from '../model/settingsForm'
import { useFieldError } from './useFieldError'

/** Invites a colleague to the panel as staff or admin. Mounted fresh for each opening. */
export function InviteDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation(['adminSettings', 'admin'])
  const formId = useId()
  const mutation = useInvitePanelUserMutation()
  const errorText = useFieldError()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<InviteFormValues, unknown, ReturnType<typeof inviteSchema.parse>>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { fullName: '', email: '', phone: '', role: 'staff' },
  })

  const submit = handleSubmit((values) =>
    mutation.mutate(
      { ...values, email: values.email.toLowerCase(), phone: phoneToE164(values.phone)! },
      {
        onSuccess: onClose,
        onError: (error) => {
          if (error instanceof ApiError && error.code === 'email_taken') {
            setError('email', { message: 'errors.emailTaken' }, { shouldFocus: true })
          }
        },
      },
    ),
  )
  const emailTaken = mutation.error instanceof ApiError && mutation.error.code === 'email_taken'

  return (
    <Dialog
      open
      onClose={onClose}
      title={t('users.inviteTitle')}
      description={t('users.inviteBody')}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            {t('admin:overlay.cancel')}
          </Button>
          <Button type="submit" form={formId} size="sm" disabled={mutation.isPending}>
            {t('users.send')}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="flex flex-col gap-4">
        <DenseField label={t('users.name')} required error={errorText(errors.fullName)}>
          {(props) => <DenseInput {...props} autoComplete="off" {...register('fullName')} />}
        </DenseField>
        <div className="grid gap-4 sm:grid-cols-2">
          <DenseField label={t('users.email')} required error={errorText(errors.email)}>
            {(props) => (
              <DenseInput {...props} type="email" autoComplete="off" {...register('email')} />
            )}
          </DenseField>
          <DenseField label={t('users.phone')} required error={errorText(errors.phone)}>
            {(props) => <DenseInput {...props} type="tel" {...register('phone')} />}
          </DenseField>
        </div>
        <DenseField label={t('users.role')} className="sm:w-56">
          {(props) => (
            <DenseSelect {...props} {...register('role')}>
              <option value="staff">{t('admin:roles.staff')}</option>
              <option value="admin">{t('admin:roles.admin')}</option>
            </DenseSelect>
          )}
        </DenseField>
        {mutation.isError && !emailTaken && (
          <p role="alert" className="text-sm text-danger">
            {t('users.errors.failed')}
          </p>
        )}
      </form>
    </Dialog>
  )
}
