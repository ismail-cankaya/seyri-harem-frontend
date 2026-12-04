import { useTranslation } from 'react-i18next'
import { useSettingsQuery } from '@/entities/api'
import { useCan } from '@/admin/shared/auth'
import { ErrorState, PageHeader, PageLoading } from '@/admin/shared/ui'
import { SettingsForm } from '../ui/SettingsForm'
import { UsersPanel } from '../ui/UsersPanel'

export function SettingsPage() {
  const { t } = useTranslation('adminSettings')
  const settings = useSettingsQuery()
  const canManageUsers = useCan('users.manage')

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      {settings.isError ? (
        <ErrorState onRetry={() => void settings.refetch()} />
      ) : !settings.data ? (
        <PageLoading />
      ) : (
        <div className="flex flex-col gap-5">
          <SettingsForm settings={settings.data} />
          {canManageUsers && <UsersPanel />}
        </div>
      )}
    </>
  )
}
