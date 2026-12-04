import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { ApiError, useLoginMutation, useLogoutMutation, useSessionQuery } from '@/entities/api'
import { can } from '@/entities/user'
import { href, safeReturnTo } from '@/shared/routing'
import { Button, Field, Input } from '@/shared/ui'
import { adminHref } from '@/admin/shared/routing'

const schema = z.object({
  email: z.string().trim().min(1, 'required').email('invalidEmail'),
  password: z.string().min(1, 'required'),
})
type Values = z.input<typeof schema>
type Failure = 'invalidCredentials' | 'notStaff' | 'generic'

/** Only panel paths are accepted as `returnTo` here. */
function panelReturnTo(value: string | null): string {
  const target = safeReturnTo(value, adminHref('dashboard'))
  return target.startsWith(adminHref('dashboard')) && !target.startsWith(adminHref('login'))
    ? target
    : adminHref('dashboard')
}

export function AdminLoginPage() {
  const { t } = useTranslation(['admin', 'common'])
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const session = useSessionQuery()
  const login = useLoginMutation()
  const logout = useLogoutMutation()
  const [failure, setFailure] = useState<Failure | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) })
  const message = (key?: string) =>
    key ? (t as unknown as (k: string) => string)(`login.${key}`) : undefined

  if (session.data && can(session.data.role, 'panel.access') && !login.isPending) {
    return <Navigate to={panelReturnTo(params.get('returnTo'))} replace />
  }

  const onSubmit = handleSubmit((values) => {
    setFailure(null)
    login.mutate(values, {
      onSuccess: (user) => {
        if (!can(user.role, 'panel.access')) {
          setFailure('notStaff')
          logout.mutate()
          return
        }
        void navigate(panelReturnTo(params.get('returnTo')), { replace: true })
      },
      onError: (error) =>
        setFailure(
          error instanceof ApiError && error.code === 'invalid_credentials'
            ? 'invalidCredentials'
            : 'generic',
        ),
    })
  })

  return (
    <main className="grid min-h-dvh place-items-center bg-bg px-4 py-10">
      <title>{t('meta.title', { title: t('login.title') })}</title>
      <meta name="robots" content="noindex, nofollow" />
      <div className="w-full max-w-sm">
        <img
          src="/brand/logo.webp"
          width={354}
          height={144}
          alt={t('common:brand.name')}
          className="mb-8 h-12 w-auto"
        />
        <div className="rounded-card border border-border bg-surface-raised p-6 md:p-8">
          <h1 className="text-xl">{t('login.title')}</h1>
          <p className="mt-2 text-sm text-ink-muted">{t('login.lead')}</p>
          <form onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-4">
            {failure && (
              <p
                role="alert"
                className="rounded-sm border border-danger/30 bg-danger/5 px-3.5 py-2.5 text-sm text-danger"
              >
                {t(`login.${failure}`)}
              </p>
            )}
            <Field label={t('login.email')} error={message(errors.email?.message)}>
              {(props) => (
                <Input {...props} type="email" autoComplete="username" {...register('email')} />
              )}
            </Field>
            <Field label={t('login.password')} error={message(errors.password?.message)}>
              {(props) => (
                <Input
                  {...props}
                  type="password"
                  autoComplete="current-password"
                  {...register('password')}
                />
              )}
            </Field>
            <Button type="submit" disabled={login.isPending}>
              {t('login.submit')}
            </Button>
          </form>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-ink-muted">{t('login.draftNote')}</p>
        <a
          href={href('home')}
          className="mt-4 inline-block text-sm text-ink-muted underline underline-offset-4"
        >
          {t('login.backToSite')}
        </a>
      </div>
    </main>
  )
}
