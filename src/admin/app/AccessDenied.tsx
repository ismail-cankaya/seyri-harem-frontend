import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { ShieldAlert } from 'lucide-react'
import { useLogoutMutation, useSessionQuery } from '@/entities/api'
import { href } from '@/shared/routing'
import { Button, buttonClasses } from '@/shared/ui'
import { AdminLink, adminHref } from '@/admin/shared/routing'

/**
 * `account`: the signed-in account has no panel access (a customer).
 * `role`: a panel user opened a screen their role does not include.
 */
export function AccessDenied({ reason }: { reason: 'account' | 'role' }) {
  const { t } = useTranslation('admin')
  const { data: user } = useSessionQuery()
  const logout = useLogoutMutation()
  const navigate = useNavigate()

  const switchAccount = () =>
    logout.mutate(undefined, { onSuccess: () => void navigate(adminHref('login')) })

  return (
    <div
      className={
        reason === 'account'
          ? 'grid min-h-dvh place-items-center bg-bg px-4'
          : 'grid place-items-center py-16'
      }
    >
      <title>{t('meta.title', { title: t('denied.title') })}</title>
      <div className="flex max-w-md flex-col items-start gap-4 rounded-card border border-border bg-surface-raised p-8">
        <ShieldAlert aria-hidden className="size-8 text-accent" strokeWidth={1.5} />
        <h1 className="text-xl">{t('denied.title')}</h1>
        <p className="text-sm leading-relaxed text-ink-muted">
          {reason === 'account'
            ? t('denied.body', { name: user?.fullName ?? '' })
            : t('denied.roleBody')}
        </p>
        <div className="flex flex-wrap gap-2">
          {reason === 'account' ? (
            <>
              <Button size="sm" onClick={switchAccount} disabled={logout.isPending}>
                {t('denied.switchAccount')}
              </Button>
              <a href={href('home')} className={buttonClasses('outline', 'sm')}>
                {t('login.backToSite')}
              </a>
            </>
          ) : (
            <AdminLink to="dashboard" className={buttonClasses('outline', 'sm')}>
              {t('denied.toDashboard')}
            </AdminLink>
          )}
        </div>
      </div>
    </div>
  )
}
