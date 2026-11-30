import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { usePasswordResetMutation } from '@/entities/api'
import { LocalizedLink } from '@/shared/routing'
import { Button, Field, Input } from '@/shared/ui'
import { forgotSchema, type ForgotValues } from '../model/schemas'
import { useErrorText } from '../model/useErrorText'
import { AuthShell } from '../ui/AuthShell'

export function ForgotPasswordPage() {
  const { t } = useTranslation(['auth', 'common'])
  const message = useErrorText()
  const reset = usePasswordResetMutation()
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema) })

  const onSubmit = handleSubmit(({ email }) => reset.mutate(email))

  return (
    <AuthShell
      title={t('common:pages.forgotPassword')}
      lead={t('forgot.lead')}
      footer={
        <LocalizedLink to="login" className="underline underline-offset-4">
          {t('forgot.back')}
        </LocalizedLink>
      }
    >
      {reset.isSuccess ? (
        // Same message whether or not the account exists: no account enumeration.
        <output className="block rounded-sm bg-success/10 px-4 py-3 text-success">
          {t('forgot.sent', { email: getValues('email') })}
        </output>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
          <Field label={t('fields.email')} error={message(errors.email?.message)}>
            {(props) => (
              <Input {...props} type="email" autoComplete="email" {...register('email')} />
            )}
          </Field>
          <Button type="submit" size="lg" disabled={reset.isPending}>
            {t('forgot.submit')}
          </Button>
        </form>
      )}
    </AuthShell>
  )
}
