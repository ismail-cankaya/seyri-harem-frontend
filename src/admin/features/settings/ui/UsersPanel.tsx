import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { UserPlus } from 'lucide-react'
import {
  ApiError,
  usePanelUsersQuery,
  useSessionQuery,
  useSetPanelUserRoleMutation,
  type PanelUser,
} from '@/entities/api'
import { formatTrMobile } from '@/shared/lib/phone'
import { Badge, Button } from '@/shared/ui'
import {
  dangerButtonClass,
  DenseSelect,
  Dialog,
  ErrorState,
  PageLoading,
  Panel,
} from '@/admin/shared/ui'
import { InviteDialog } from './InviteDialog'

const dangerLink =
  'rounded-sm text-sm font-medium text-danger underline-offset-4 hover:underline disabled:opacity-40'

/** Staff and admins, their roles, invitations; admins only (users.manage). */
export function UsersPanel() {
  const { t } = useTranslation(['adminSettings', 'admin'])
  const users = usePanelUsersQuery()
  const { data: me } = useSessionQuery()
  const setRole = useSetPanelUserRoleMutation()
  const [inviting, setInviting] = useState(false)
  const [removing, setRemoving] = useState<PanelUser | null>(null)

  const ruleError =
    setRole.error instanceof ApiError && setRole.error.code === 'forbidden'
      ? t(`users.errors.${setRole.error.message === 'self' ? 'self' : 'last_admin'}`)
      : setRole.isError
        ? t('users.errors.failed')
        : null

  const closeRemove = () => {
    setRole.reset()
    setRemoving(null)
  }

  return (
    <Panel
      title={t('users.title')}
      bodyClassName="pb-2"
      actions={
        <Button size="sm" variant="outline" onClick={() => setInviting(true)}>
          <UserPlus aria-hidden className="size-4" />
          {t('users.invite')}
        </Button>
      }
    >
      <p className="px-5 pt-4 text-sm text-ink-muted">{t('users.hint')}</p>
      {ruleError && !removing && (
        <p role="alert" className="mx-5 mt-3 text-sm text-danger">
          {ruleError}
        </p>
      )}
      {users.isError ? (
        <div className="p-5">
          <ErrorState onRetry={() => void users.refetch()} />
        </div>
      ) : !users.data ? (
        <div className="p-5">
          <PageLoading rows={3} />
        </div>
      ) : (
        <div className="relative mt-3 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-sm">
            <caption className="sr-only">{t('users.title')}</caption>
            <thead>
              <tr className="border-y border-border text-left text-xs text-ink-muted">
                <th scope="col" className="px-5 py-2 font-medium">
                  {t('users.name')}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t('users.phone')}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t('users.role')}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t('users.status')}
                </th>
                <th scope="col" className="px-5 py-2">
                  <span className="sr-only">{t('users.remove')}</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.data.map((user) => {
                const self = user.id === me?.id
                return (
                  <tr key={user.id}>
                    <td className="px-5 py-3">
                      <p className="flex items-center gap-2 font-medium">
                        {user.fullName}
                        {self && <Badge tone="accent">{t('users.you')}</Badge>}
                      </p>
                      <p className="text-xs text-ink-muted">{user.email}</p>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap tabular">
                      {formatTrMobile(user.phone)}
                    </td>
                    <td className="px-3 py-3">
                      <DenseSelect
                        aria-label={t('users.roleOf', { name: user.fullName })}
                        value={user.role}
                        disabled={self || setRole.isPending}
                        onChange={(event) =>
                          setRole.mutate({
                            id: user.id,
                            role: event.target.value as PanelUser['role'],
                          })
                        }
                        className="w-36"
                      >
                        <option value="staff">{t('admin:roles.staff')}</option>
                        <option value="admin">{t('admin:roles.admin')}</option>
                      </DenseSelect>
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={user.invited ? 'warning' : 'success'}>
                        {user.invited ? t('users.invited') : t('users.active')}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right">
                      {!self && (
                        <button
                          type="button"
                          onClick={() => setRemoving(user)}
                          className={dangerLink}
                          aria-label={`${t('users.remove')}: ${user.fullName}`}
                        >
                          {t('users.remove')}
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {inviting && <InviteDialog onClose={() => setInviting(false)} />}
      <Dialog
        open={removing !== null}
        onClose={closeRemove}
        size="sm"
        title={t('users.removeTitle')}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={closeRemove}>
              {t('admin:overlay.cancel')}
            </Button>
            <button
              type="button"
              disabled={setRole.isPending}
              onClick={() =>
                removing &&
                setRole.mutate({ id: removing.id, role: null }, { onSuccess: closeRemove })
              }
              className={dangerButtonClass}
            >
              {t('users.remove')}
            </button>
          </>
        }
      >
        <p className="text-sm text-ink-muted">
          {t('users.removeBody', { name: removing?.fullName ?? '' })}
        </p>
        {ruleError && removing && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {ruleError}
          </p>
        )}
      </Dialog>
    </Panel>
  )
}
