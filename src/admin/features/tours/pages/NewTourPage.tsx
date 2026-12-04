import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useCreateTourMutation, useHotelsQuery } from '@/entities/api'
import { adminHref } from '@/admin/shared/routing'
import { ErrorState, PageHeader, PageLoading } from '@/admin/shared/ui'
import { toFormValues, toTourInput } from '../model/tourForm'
import { TourForm } from '../ui/TourForm'
import { useApiErrorText } from '../ui/useApiErrorText'

export function NewTourPage() {
  const { t } = useTranslation('adminTours')
  const navigate = useNavigate()
  const hotels = useHotelsQuery()
  const mutation = useCreateTourMutation()
  const apiError = useApiErrorText(mutation.error)
  const [initialValues] = useState(() => toFormValues())

  const header = (
    <PageHeader
      title={t('form.newTitle')}
      description={t('form.newDescription')}
      breadcrumbs={[{ label: t('title'), to: 'tours' }]}
    />
  )
  if (hotels.isError) {
    return (
      <>
        {header}
        <ErrorState onRetry={() => void hotels.refetch()} />
      </>
    )
  }
  if (!hotels.data) {
    return (
      <>
        {header}
        <PageLoading />
      </>
    )
  }

  return (
    <>
      {header}
      <TourForm
        initialValues={initialValues}
        sold={null}
        hotels={hotels.data}
        isNew
        readOnly={false}
        pending={mutation.isPending}
        message={
          apiError && (
            <p role="alert" className="text-sm text-danger">
              {apiError}
            </p>
          )
        }
        onSubmit={(values) =>
          mutation.mutate(toTourInput(values), {
            onSuccess: (detail) => navigate(adminHref('tourEdit', { id: detail.tour.id })),
          })
        }
      />
    </>
  )
}
