import { useTranslation } from 'react-i18next'
import { buttonClasses } from '@/shared/ui'
import { AdminLink } from '@/admin/shared/routing'
import { PageHeader } from '@/admin/shared/ui'

export function AdminNotFound() {
  const { t } = useTranslation('admin')
  return (
    <div>
      <PageHeader title={t('notFound.title')} description={t('notFound.body')} />
      <AdminLink to="dashboard" className={buttonClasses('outline', 'sm')}>
        {t('denied.toDashboard')}
      </AdminLink>
    </div>
  )
}
