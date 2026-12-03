import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { ApiError, useLoginMutation } from '@/entities/api'
import { LocalizedLink, safeReturnTo, useLocalizedHref } from '@/shared/routing'
import { Button, Field, Input } from '@/shared/ui'
import { loginSchema, type LoginValues } from '../model/schemas'
import { useErrorText } from '../model/useErrorText'
import { AuthShell, FormError } from '../ui/AuthShell'

export function LoginPage() {
  const { t } = useTranslation(['auth', 'common'])
  const message = useErrorText()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const localizedHref = useLocalizedHref()
  const login = useLoginMutation()
  const returnTo = params.get('returnTo')
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) })

  const onSubmit = handleSubmit((values) =>
    login.mutate(values, {
      onSuccess: () => void navigate(safeReturnTo(returnTo, localizedHref('account'))),
    }),
  )

  const failure =
    login.error instanceof ApiError && login.error.code === 'invalid_credentials'
      ? t('errors.invalidCredentials')
      : login.error
        ? t('errors.generic')
        : null

  return (
    <AuthShell
      title={t('common:pages.login')}
      lead={t('login.lead')}
      footer={
        <>
          <p>
            {t('login.noAccount')}{' '}
            <LocalizedLink
              to="register"
              query={{ returnTo }}
              className="font-medium underline underline-offset-4"
            >
              {t('login.toRegister')}
            </LocalizedLink>
          </p>
          <p className="mt-3 text-ink-muted">{t('login.guestNote')}</p>
          {import.meta.env.DEV && (
            <p className="mt-3 text-xs text-ink-muted">{t('login.draftNote')}</p>
          )}
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <FormError message={failure} />
        <Field label={t('fields.email')} error={message(errors.email?.message)}>
          {(props) => <Input {...props} type="email" autoComplete="email" {...register('email')} />}
        </Field>
        <Field label={t('fields.password')} error={message(errors.password?.message)}>
          {(props) => (
            <Input
              {...props}
              type="password"
              autoComplete="current-password"
              {...register('password')}
            />
          )}
        </Field>
        <Button type="submit" size="lg" disabled={login.isPending}>
          {t('login.submit')}
        </Button>
        <LocalizedLink
          to="forgotPassword"
          className="text-sm text-ink-muted underline underline-offset-4"
        >
          {t('login.forgot')}
        </LocalizedLink>
      </form>
    </AuthShell>
  )
}
