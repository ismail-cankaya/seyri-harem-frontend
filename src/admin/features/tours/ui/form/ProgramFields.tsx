import { useFieldArray, type UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/shared/ui'
import { DenseField, DenseInput, DenseTextarea } from '@/admin/shared/ui'
import { emptyDay, parseCount, type TourFormValues } from '../../model/tourForm'
import { useErrorText } from './useErrorText'

/** Day-by-day programme; rows are saved in day order whatever order they are typed in. */
export function ProgramFields({ form }: { form: UseFormReturn<TourFormValues> }) {
  const { t } = useTranslation('adminTours')
  const { register, control, formState, getValues } = form
  const { fields, append, remove } = useFieldArray({ control, name: 'itinerary' })
  const error = useErrorText(formState.errors)

  const addDay = () => {
    const last = Math.max(0, ...getValues('itinerary').map((day) => parseCount(day.day) ?? 0))
    append(emptyDay(last + 1))
  }

  return (
    <div className="flex flex-col gap-3">
      <ol className="flex flex-col gap-3">
        {fields.map((field, index) => {
          const path = <K extends string>(name: K) => `itinerary.${index}.${name}` as const
          return (
            <li key={field.id}>
              <fieldset className="grid gap-3 rounded-sm border border-border p-4 sm:grid-cols-[5rem_1fr_auto]">
                <legend className="sr-only">{t('form.program.legend', { n: index + 1 })}</legend>
                <DenseField label={t('form.program.day')} error={error(path('day'))} required>
                  {(props) => (
                    <DenseInput
                      {...props}
                      inputMode="numeric"
                      className="tabular"
                      {...register(path('day'))}
                    />
                  )}
                </DenseField>
                <DenseField label={t('form.program.title')} error={error(path('title'))} required>
                  {(props) => <DenseInput {...props} {...register(path('title'))} />}
                </DenseField>
                <div className="flex items-end justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(index)}
                    aria-label={t('form.program.remove', { n: index + 1 })}
                  >
                    <Trash2 aria-hidden className="size-4" />
                  </Button>
                </div>
                <DenseField label={t('form.program.description')} className="sm:col-span-3">
                  {(props) => (
                    <DenseTextarea {...props} rows={2} {...register(path('description'))} />
                  )}
                </DenseField>
              </fieldset>
            </li>
          )
        })}
      </ol>
      <div>
        <Button type="button" variant="outline" size="sm" onClick={addDay}>
          <Plus aria-hidden className="size-4" />
          {t('form.program.add')}
        </Button>
      </div>
    </div>
  )
}
