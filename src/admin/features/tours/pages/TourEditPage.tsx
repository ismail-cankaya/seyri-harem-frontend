import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { ApiError, useAdminTourQuery, useHotelsQuery, useUpdateTourMutation } from '@/entities/api'
import { formatDateRange } from '@/shared/lib/date'
import { EmptyState, ErrorState, PageHeader, PageLoading } from '@/admin/shared/ui'
import { toFormValues, toTourInput } from '../model/tourForm'
import { TourForm } from '../ui/TourForm'
import { TourSalesPanel } from '../ui/TourSalesPanel'
import { TourStatusActions } from '../ui/TourStatusActions'
import { useApiErrorText } from '../ui/useApiErrorText'

export function TourEditPage() {
  const { id = '' } = useParams()
  const { t } = useTranslation(['adminTours', 'admin'])
  const tour = useAdminTourQuery(id)
  const hotels = useHotelsQuery()
  const mutation = useUpdateTourMutation(id)
  const apiError = useApiErrorText(mutation.error)
  // Form values come from the tour as it was when the screen opened, not every refetch.
  const [initialValues, setInitialValues] = useState<ReturnType<typeof toFormValues> | null>(null)
  if (tour.data && !initialValues) setInitialValues(toFormValues(tour.data.tour))

  const crumbs = [{ label: t('title'), to: 'tours' as const }]
  if (tour.error instanceof ApiError && tour.error.code === 'not_found') {
    return (
      <>
        <PageHeader title={t('notFound.title')} breadcrumbs={crumbs} />
        <EmptyState title={t('notFound.title')} body={t('notFound.body')} />
      </>
    )
  }
  if (tour.isError || hotels.isError) {
    return (
      <>
        <PageHeader title={t('title')} breadcrumbs={crumbs} />
        <ErrorState
          onRetry={() => {
            void tour.refetch()
            void hotels.refetch()
          }}
        />
      </>
    )
  }
  if (!tour.data || !hotels.data || !initialValues) {
    return (
      <>
        <PageHeader title={t('title')} breadcrumbs={crumbs} />
        <PageLoading />
      </>
    )
  }

  const detail = tour.data
  const completed = detail.tour.status === 'completed'
  return (
    <>
      <PageHeader
        title={detail.tour.title}
        description={`${formatDateRange(detail.tour.startDate, detail.tour.endDate)} · ${
          completed ? t('form.completedNote') : t('form.editDescription')
        }`}
        breadcrumbs={crumbs}
        actions={<TourStatusActions detail={detail} />}
      />
      <TourForm
        key={detail.tour.id}
        initialValues={initialValues}
        sold={detail.sold}
        hotels={hotels.data}
        isNew={false}
        readOnly={completed}
        pending={mutation.isPending}
        aside={<TourSalesPanel detail={detail} />}
        message={
          apiError ? (
            <p role="alert" className="text-sm text-danger">
              {apiError}
            </p>
          ) : mutation.isSuccess ? (
            <output className="text-sm text-ink-muted">{t('form.saved')}</output>
          ) : null
        }
        onSubmit={(values) => mutation.mutate(toTourInput(values))}
      />
    </>
  )
}
