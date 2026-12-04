import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSaveFaqMutation } from '@/entities/api'
import { FAQ_CATEGORIES, type Faq, type FaqCategory } from '@/entities/content'
import { DenseField, DenseInput, DenseSelect, DenseTextarea } from '@/admin/shared/ui'
import { faqInput, faqSchema, faqValues, PACKAGE_TIERS, type FaqFormValues } from '../model/forms'
import { EditorDrawer } from './EditorDrawer'
import { useFieldError } from './useFieldError'

const checkbox = 'size-4 shrink-0 accent-[var(--sh-primary)]'

/** Adds or edits one question. Mounted with a `key`, so each opening starts from its values. */
export function FaqEditor({
  faq,
  category,
  open,
  onClose,
}: {
  /** `null` adds a new question. */
  faq: Faq | null
  /** Category of a new question. */
  category?: FaqCategory
  open: boolean
  onClose: () => void
}) {
  const { t } = useTranslation(['adminContent', 'domain'])
  const formId = useId()
  const mutation = useSaveFaqMutation()
  const errorText = useFieldError()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FaqFormValues, unknown, ReturnType<typeof faqSchema.parse>>({
    resolver: zodResolver(faqSchema),
    defaultValues: faqValues(faq, category),
  })

  const submit = handleSubmit((values) =>
    mutation.mutate({ input: faqInput(values), id: faq?.id }, { onSuccess: onClose }),
  )

  return (
    <EditorDrawer
      open={open}
      onClose={onClose}
      title={faq ? t('faq.editTitle') : t('faq.new')}
      formId={formId}
      pending={mutation.isPending}
      error={mutation.isError ? t('failed') : undefined}
    >
      <form id={formId} onSubmit={submit} noValidate className="flex flex-col gap-4">
        <DenseField label={t('faq.fields.category')} className="sm:w-60">
          {(field) => (
            <DenseSelect {...field} {...register('category')}>
              {FAQ_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {t(`faq.categories.${category}`)}
                </option>
              ))}
            </DenseSelect>
          )}
        </DenseField>
        <DenseField
          label={t('faq.fields.question')}
          required
          error={errorText(errors.question, 200)}
        >
          {(field) => <DenseInput {...field} {...register('question')} />}
        </DenseField>
        <DenseField label={t('faq.fields.answer')} required error={errorText(errors.answer, 2000)}>
          {(field) => <DenseTextarea {...field} rows={7} {...register('answer')} />}
        </DenseField>
        <fieldset className="flex flex-col gap-3 rounded-sm border border-border p-4">
          <legend className="px-1 text-xs font-medium text-ink-muted">
            {t('faq.fields.placement')}
          </legend>
          <label className="flex items-start gap-2.5 text-sm">
            <input type="checkbox" className={`${checkbox} mt-0.5`} {...register('onTours')} />
            <span>
              {t('faq.fields.onTours')}
              <span className="block text-xs text-ink-muted">{t('faq.fields.onToursHint')}</span>
            </span>
          </label>
          <div>
            <p className="text-sm">{t('faq.fields.tiers')}</p>
            <p className="text-xs text-ink-muted">{t('faq.fields.tiersHint')}</p>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
              {PACKAGE_TIERS.map((tier) => (
                <label key={tier} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    value={tier}
                    className={checkbox}
                    {...register('packageTiers')}
                  />
                  {t(`domain:packageTier.${tier}`)}
                </label>
              ))}
            </div>
          </div>
        </fieldset>
      </form>
    </EditorDrawer>
  )
}
