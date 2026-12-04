import { zodResolver } from '@hookform/resolvers/zod'
import { useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Lock } from 'lucide-react'
import { ApiError, useSaveGuideMutation } from '@/entities/api'
import { splitParagraphs, type Guide } from '@/entities/content'
import { slugify } from '@/shared/lib/slug'
import { DenseField, DenseInput, DenseSelect, DenseTextarea } from '@/admin/shared/ui'
import {
  GUIDE_CATEGORIES,
  guideInput,
  guideSchema,
  guideValues,
  type GuideFormValues,
} from '../model/forms'
import { EditorDrawer } from './EditorDrawer'
import { useFieldError } from './useFieldError'

/** Adds or edits one guide article. A new guide's address follows its title until typed over. */
export function GuideEditor({
  guide,
  open,
  onClose,
}: {
  /** `null` adds a new guide. */
  guide: Guide | null
  open: boolean
  onClose: () => void
}) {
  const { t } = useTranslation('adminContent')
  const formId = useId()
  const mutation = useSaveGuideMutation()
  const errorText = useFieldError()
  const [slugTyped, setSlugTyped] = useState(false)
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<GuideFormValues, unknown, ReturnType<typeof guideSchema.parse>>({
    resolver: zodResolver(guideSchema),
    defaultValues: guideValues(guide),
  })
  const body = useWatch({ control, name: 'body' })
  const paragraphs = splitParagraphs(body ?? '').length

  const title = register('title', {
    onChange: (event: { target: { value: string } }) => {
      if (!guide && !slugTyped) {
        setValue('slug', slugify(event.target.value), { shouldValidate: Boolean(errors.slug) })
      }
    },
  })

  const submit = handleSubmit((values) =>
    mutation.mutate(
      { input: guideInput(values), slug: guide?.slug },
      {
        onSuccess: onClose,
        onError: (error) => {
          if (error instanceof ApiError && error.code === 'slug_taken') {
            setError('slug', { message: 'guides.fields.slugTaken' }, { shouldFocus: true })
          }
        },
      },
    ),
  )
  const slugTaken = mutation.error instanceof ApiError && mutation.error.code === 'slug_taken'

  return (
    <EditorDrawer
      open={open}
      onClose={onClose}
      title={guide ? t('guides.editTitle') : t('guides.new')}
      formId={formId}
      pending={mutation.isPending}
      error={mutation.isError && !slugTaken ? t('failed') : undefined}
    >
      <form id={formId} onSubmit={submit} noValidate className="flex flex-col gap-4">
        <DenseField label={t('guides.fields.title')} required error={errorText(errors.title, 120)}>
          {(field) => <DenseInput {...field} {...title} />}
        </DenseField>
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <DenseField label={t('guides.fields.category')}>
            {(field) => (
              <DenseSelect {...field} {...register('category')}>
                {GUIDE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {t(`guides.categories.${category}`)}
                  </option>
                ))}
              </DenseSelect>
            )}
          </DenseField>
          <DenseField
            label={t('guides.fields.slug')}
            hint={guide ? t('guides.fields.slugLocked') : t('guides.fields.slugHint')}
            error={errorText(errors.slug)}
          >
            {(field) =>
              guide ? (
                <div className="relative">
                  <DenseInput {...field} {...register('slug')} readOnly className="pr-8" />
                  <Lock
                    aria-hidden
                    className="absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-ink-muted"
                  />
                </div>
              ) : (
                <DenseInput
                  {...field}
                  {...register('slug', {
                    onChange: () => setSlugTyped(true),
                  })}
                />
              )
            }
          </DenseField>
        </div>
        <DenseField
          label={t('guides.fields.summary')}
          hint={t('guides.fields.summaryHint')}
          required
          error={errorText(errors.summary, 300)}
        >
          {(field) => <DenseTextarea {...field} rows={3} {...register('summary')} />}
        </DenseField>
        <DenseField
          label={t('guides.fields.body')}
          hint={`${t('guides.fields.bodyHint')} ${t('guides.paragraphs', { count: paragraphs })}`}
          required
          error={errorText(errors.body)}
        >
          {(field) => (
            <DenseTextarea {...field} rows={16} className="leading-relaxed" {...register('body')} />
          )}
        </DenseField>
      </form>
    </EditorDrawer>
  )
}
