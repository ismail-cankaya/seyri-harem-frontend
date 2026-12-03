import { useTranslation } from 'react-i18next'
import { Container } from '@/shared/ui'
import { GroupRequestForm } from '../ui/GroupRequestForm'

const POINTS = ['dates', 'rooms', 'leader', 'payment'] as const

/** Group umrah for associations, mosque communities and companies. */
export function GroupRequestPage() {
  const { t } = useTranslation(['pages', 'common'])
  return (
    <Container className="grid gap-12 py-12 md:py-16 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <h1 className="text-display-sm md:text-display-md">{t('common:pages.groupRequest')}</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">{t('group.lead')}</p>
        <h2 className="mt-10 text-2xl">{t('group.pointsTitle')}</h2>
        <dl className="mt-4 divide-y divide-border border-y border-border">
          {POINTS.map((point) => (
            <div key={point} className="py-4">
              <dt className="font-medium">{t(`group.points.${point}.title`)}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-ink-muted">
                {t(`group.points.${point}.body`)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="lg:col-span-7">
        <div className="rounded-xl bg-surface p-6 md:p-8">
          <h2 className="text-2xl">{t('group.formTitle')}</h2>
          <p className="mt-2 text-sm text-ink-muted">{t('group.formLead')}</p>
          <div className="mt-6">
            <GroupRequestForm />
          </div>
        </div>
      </div>
    </Container>
  )
}
