import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { ApiError, useRegisterMutation } from '@/entities/api'
import { LocalizedLink, safeReturnTo, useLocalizedHref } from '@/shared/routing'
import { Button, Checkbox, Field, Input } from '@/shared/ui'
import {
  registerSchema,
  type RegisterInputValues,
  type RegisterOutputValues,
} from '../model/schemas'
import { AuthShell, FormError } from '../ui/AuthShell'
import { ConsentLabel } from '../ui/ConsentLabel'
import { useErrorText } from '../model/useErrorText'

export function RegisterPage() {
  const { t } = useTranslation(['auth', 'common'])
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const localizedHref = useLocalizedHref()
  const registerUser = useRegisterMutation()
  const returnTo = params.get('returnTo')
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInputValues, unknown, RegisterOutputValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { consent: false },
  })

  const onSubmit = handleSubmit(({ fullName, email, phone, password }) =>
    registerUser.mutate(
      { fullName, email, phone, password },
      { onSuccess: () => void navigate(safeReturnTo(returnTo, localizedHref('account'))) },
    ),
  )

  const message = useErrorText()
  const failure =
    registerUser.error instanceof ApiError && registerUser.error.code === 'email_taken'
      ? t('errors.emailTaken')
      : registerUser.error
        ? t('errors.generic')
        : null

  return (
    <AuthShell
      title={t('common:pages.register')}
      lead={t('register.lead')}
      footer={
        <p>
          {t('register.hasAccount')}{' '}
          <LocalizedLink
            to="login"
            query={{ returnTo }}
            className="font-medium underline underline-offset-4"
          >
            {t('register.toLogin')}
          </LocalizedLink>
        </p>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <FormError message={failure} />
        <Field label={t('fields.fullName')} required error={message(errors.fullName?.message)}>
          {(props) => <Input {...props} autoComplete="name" {...register('fullName')} />}
        </Field>
        <Field label={t('fields.email')} required error={message(errors.email?.message)}>
          {(props) => <Input {...props} type="email" autoComplete="email" {...register('email')} />}
        </Field>
        <Field
          label={t('fields.phone')}
          hint={t('fields.phoneHint')}
          required
          error={message(errors.phone?.message)}
        >
          {(props) => (
            <Input
              {...props}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              {...register('phone')}
            />
          )}
        </Field>
        <Field
          label={t('fields.password')}
          hint={t('fields.passwordHint')}
          required
          error={message(errors.password?.message)}
        >
          {(props) => (
            <Input
              {...props}
              type="password"
              autoComplete="new-password"
              {...register('password')}
            />
          )}
        </Field>
        <Field
          label={t('fields.passwordConfirm')}
          required
          error={message(errors.passwordConfirm?.message)}
        >
          {(props) => (
            <Input
              {...props}
              type="password"
              autoComplete="new-password"
              {...register('passwordConfirm')}
            />
          )}
        </Field>
        <Checkbox
          label={<ConsentLabel />}
          error={message(errors.consent?.message)}
          {...register('consent')}
        />
        <Button type="submit" size="lg" disabled={registerUser.isPending}>
          {t('register.submit')}
        </Button>
      </form>
    </AuthShell>
  )
}
