import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSaveTestimonialMutation } from '@/entities/api'
import type { Testimonial } from '@/entities/content'
import { PHOTO_KEYS, type PhotoKey } from '@/shared/config/photos'
import { Photo } from '@/shared/ui'
import { DenseField, DenseInput, DenseSelect, DenseTextarea } from '@/admin/shared/ui'
import {
  PACKAGE_TIERS,
  testimonialInput,
  testimonialSchema,
  testimonialValues,
  type TestimonialFormValues,
} from '../model/forms'
import { EditorDrawer } from './EditorDrawer'
import { useFieldError } from './useFieldError'

/** Guest photos come from the archive's guest set first; any site photo may be picked. */
const PHOTOS = [
  ...PHOTO_KEYS.filter((key) => key.startsWith('guest')),
  ...PHOTO_KEYS.filter((key) => !key.startsWith('guest')),
]

/** Adds or edits one guest story. */
export function TestimonialEditor({
  testimonial,
  open,
  onClose,
}: {
  /** `null` adds a new story. */
  testimonial: Testimonial | null
  open: boolean
  onClose: () => void
}) {
  const { t } = useTranslation(['adminContent', 'domain', 'common'])
  const formId = useId()
  const mutation = useSaveTestimonialMutation()
  const errorText = useFieldError()
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<TestimonialFormValues, unknown, ReturnType<typeof testimonialSchema.parse>>({
    resolver: zodResolver(testimonialSchema),
    defaultValues: testimonialValues(testimonial, PHOTOS[0]!),
  })
  const photo = useWatch({ control, name: 'photo' }) as PhotoKey

  const submit = handleSubmit((values) =>
    mutation.mutate(
      { input: testimonialInput(values), id: testimonial?.id },
      { onSuccess: onClose },
    ),
  )

  return (
    <EditorDrawer
      open={open}
      onClose={onClose}
      title={testimonial ? t('testimonials.editTitle') : t('testimonials.new')}
      formId={formId}
      pending={mutation.isPending}
      error={mutation.isError ? t('failed') : undefined}
    >
      <form id={formId} onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <DenseField
            label={t('testimonials.fields.name')}
            hint={t('testimonials.fields.nameHint')}
            required
            error={errorText(errors.name, 60)}
          >
            {(field) => <DenseInput {...field} {...register('name')} />}
          </DenseField>
          <DenseField
            label={t('testimonials.fields.city')}
            required
            error={errorText(errors.city, 60)}
          >
            {(field) => <DenseInput {...field} {...register('city')} />}
          </DenseField>
          <DenseField
            label={t('testimonials.fields.tourTitle')}
            required
            error={errorText(errors.tourTitle, 120)}
          >
            {(field) => <DenseInput {...field} {...register('tourTitle')} />}
          </DenseField>
          <DenseField label={t('testimonials.fields.packageTier')}>
            {(field) => (
              <DenseSelect {...field} {...register('packageTier')}>
                <option value="">{t('testimonials.fields.noTier')}</option>
                {PACKAGE_TIERS.map((tier) => (
                  <option key={tier} value={tier}>
                    {t(`domain:packageTier.${tier}`)}
                  </option>
                ))}
              </DenseSelect>
            )}
          </DenseField>
        </div>
        <DenseField
          label={t('testimonials.fields.quote')}
          required
          error={errorText(errors.quote, 600)}
        >
          {(field) => <DenseTextarea {...field} rows={6} {...register('quote')} />}
        </DenseField>
        <div className="grid gap-4 sm:grid-cols-[1fr_8rem] sm:items-start">
          <DenseField
            label={t('testimonials.fields.photo')}
            hint={t('testimonials.fields.photoHint')}
          >
            {(field) => (
              <DenseSelect {...field} {...register('photo')}>
                {PHOTOS.map((key) => (
                  <option key={key} value={key}>
                    {t(`common:photos.${key}`)}
                  </option>
                ))}
              </DenseSelect>
            )}
          </DenseField>
          <Photo
            name={photo}
            decorative
            className="aspect-[4/3] w-32 overflow-hidden rounded-sm bg-surface sm:mt-5"
          />
        </div>
        <label className="flex items-start gap-2.5 rounded-sm border border-border p-4 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 size-4 shrink-0 accent-[var(--sh-primary)]"
            {...register('placeholder')}
          />
          <span>
            {t('testimonials.fields.placeholder')}
            <span className="block text-xs text-ink-muted">
              {t('testimonials.fields.placeholderHint')}
            </span>
          </span>
        </label>
      </form>
    </EditorDrawer>
  )
}
