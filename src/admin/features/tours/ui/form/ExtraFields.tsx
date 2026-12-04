import { useFieldArray, type UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/shared/ui'
import { DenseField, DenseInput, DenseSelect } from '@/admin/shared/ui'
import { emptyExtra, type TourFormValues } from '../../model/tourForm'
import { useErrorText } from './useErrorText'

/** Optional services guests add in the booking flow (Taif tour, insurance…). */
export function ExtraFields({ form }: { form: UseFormReturn<TourFormValues> }) {
  const { t } = useTranslation(['adminTours', 'domain'])
  const { register, control, formState } = form
  const { fields, append, remove } = useFieldArray({ control, name: 'extras' })
  const error = useErrorText(formState.errors)

  return (
    <div className="flex flex-col gap-4">
      {fields.length === 0 && <p className="text-sm text-ink-muted">{t('form.extras.empty')}</p>}
      {fields.map((field, index) => {
        const path = <K extends string>(name: K) => `extras.${index}.${name}` as const
        return (
          <fieldset key={field.id} className="rounded-sm border border-border p-4">
            <legend className="px-1 text-sm font-semibold">
              {t('form.extras.legend', { n: index + 1 })}
            </legend>
            <input type="hidden" {...register(path('extraId'))} />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <DenseField
                label={t('form.extras.name')}
                error={error(path('name'))}
                required
                className="sm:col-span-2"
              >
                {(props) => <DenseInput {...props} {...register(path('name'))} />}
              </DenseField>
              <DenseField label={t('form.extras.price')} error={error(path('price'))} required>
                {(props) => (
                  <DenseInput
                    {...props}
                    inputMode="decimal"
                    className="tabular"
                    {...register(path('price'))}
                  />
                )}
              </DenseField>
              <DenseField label={t('form.extras.pricing')} required>
                {(props) => (
                  <DenseSelect {...props} {...register(path('pricing'))}>
                    {(['per_person', 'per_booking'] as const).map((pricing) => (
                      <option key={pricing} value={pricing}>
                        {t(`domain:extraPricing.${pricing}`)}
                      </option>
                    ))}
                  </DenseSelect>
                )}
              </DenseField>
              <DenseField
                label={t('form.extras.description')}
                className="sm:col-span-2 xl:col-span-3"
              >
                {(props) => <DenseInput {...props} {...register(path('description'))} />}
              </DenseField>
              <DenseField
                label={t('form.extras.maxQuantity')}
                error={error(path('maxQuantity'))}
                hint={t('form.extras.maxQuantityHint')}
              >
                {(props) => (
                  <DenseInput
                    {...props}
                    inputMode="numeric"
                    className="tabular"
                    {...register(path('maxQuantity'))}
                  />
                )}
              </DenseField>
            </div>
            <div className="mt-3 flex justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => remove(index)}
                aria-label={t('form.extras.remove', { n: index + 1 })}
              >
                <Trash2 aria-hidden className="size-4" />
              </Button>
            </div>
          </fieldset>
        )
      })}
      <div>
        <Button type="button" variant="outline" size="sm" onClick={() => append(emptyExtra())}>
          <Plus aria-hidden className="size-4" />
          {t('form.extras.add')}
        </Button>
      </div>
    </div>
  )
}
