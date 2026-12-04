import { useFieldArray, type UseFormReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Lock, Plus, Trash2 } from 'lucide-react'
import { roomInUse, type SoldInventory } from '@/entities/booking'
import type { RoomMode } from '@/entities/tour'
import { Button } from '@/shared/ui'
import { DenseField, DenseInput, DenseSelect, DenseTextarea } from '@/admin/shared/ui'
import { emptyRoom, ROOM_TYPES, type TourFormValues } from '../../model/tourForm'
import { useErrorText } from './useErrorText'

/**
 * Room inventory (ADR-0005): one block per room type. A room type that holds bookings keeps its
 * type and cannot be removed; its room count shows what is in use, the floor of any edit.
 */
export function RoomFields({
  form,
  sold,
  roomMode,
}: {
  form: UseFormReturn<TourFormValues>
  sold: SoldInventory | null
  roomMode: RoomMode
}) {
  const { t } = useTranslation(['adminTours', 'domain'])
  const { register, control, formState } = form
  const { fields, append, remove } = useFieldArray({ control, name: 'rooms' })
  const error = useErrorText(formState.errors)
  const fixed = roomMode === 'fixed'

  return (
    <div className="flex flex-col gap-4">
      {fields.map((field, index) => {
        const inUse = sold !== null && field.roomId !== '' && roomInUse(sold, field.roomId)
        const used = (sold && field.roomId && sold.rooms[field.roomId]?.rooms) || 0
        const path = <K extends string>(name: K) => `rooms.${index}.${name}` as const
        return (
          <fieldset key={field.id} className="rounded-sm border border-border p-4">
            <legend className="px-1 text-sm font-semibold">
              {t('form.room.legend', { n: index + 1 })}
            </legend>
            <input type="hidden" {...register(path('roomId'))} />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <DenseField label={t('form.room.roomType')} required>
                {(props) =>
                  inUse ? (
                    <>
                      <input type="hidden" {...register(path('roomType'))} />
                      <DenseInput
                        {...props}
                        readOnly
                        value={t(`domain:roomType.${field.roomType}`)}
                      />
                    </>
                  ) : (
                    <DenseSelect {...props} {...register(path('roomType'))}>
                      {ROOM_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {t(`domain:roomType.${type}`)}
                        </option>
                      ))}
                    </DenseSelect>
                  )
                }
              </DenseField>
              <DenseField
                label={t('form.room.roomCount')}
                error={error(`${path('roomCount')}`, { min: used })}
                hint={used > 0 ? t('form.room.sold', { count: used }) : undefined}
                required
              >
                {(props) => (
                  <DenseInput
                    {...props}
                    inputMode="numeric"
                    className="tabular"
                    {...register(path('roomCount'))}
                  />
                )}
              </DenseField>
              {!fixed && (
                <DenseField
                  label={t('form.room.privatePrice')}
                  error={error(path('privatePrice'))}
                  hint={t('form.room.priceHint')}
                >
                  {(props) => (
                    <DenseInput
                      {...props}
                      inputMode="decimal"
                      className="tabular"
                      {...register(path('privatePrice'))}
                    />
                  )}
                </DenseField>
              )}
              <DenseField
                label={fixed ? t('form.room.packagePrice') : t('form.room.sharedPrice')}
                error={error(path('sharedPrice'))}
                hint={fixed ? undefined : t('form.room.priceHint')}
                required={fixed}
              >
                {(props) => (
                  <DenseInput
                    {...props}
                    inputMode="decimal"
                    className="tabular"
                    {...register(path('sharedPrice'))}
                  />
                )}
              </DenseField>
              <DenseField
                label={t('form.room.childPrice')}
                error={error(path('childPrice'))}
                required
              >
                {(props) => (
                  <DenseInput
                    {...props}
                    inputMode="decimal"
                    className="tabular"
                    {...register(path('childPrice'))}
                  />
                )}
              </DenseField>
              <DenseField
                label={t('form.room.infantPrice')}
                error={error(path('infantPrice'))}
                required
              >
                {(props) => (
                  <DenseInput
                    {...props}
                    inputMode="decimal"
                    className="tabular"
                    {...register(path('infantPrice'))}
                  />
                )}
              </DenseField>
              <DenseField
                label={t('form.room.features')}
                hint={t('form.linesHint')}
                className="sm:col-span-2"
              >
                {(props) => <DenseTextarea {...props} rows={2} {...register(path('features'))} />}
              </DenseField>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              {inUse ? (
                <p className="flex items-center gap-1.5 text-xs text-ink-muted">
                  <Lock aria-hidden className="size-3.5" />
                  {t('form.room.inUse')}
                </p>
              ) : (
                <span />
              )}
              {!inUse && fields.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(index)}
                  aria-label={t('form.room.remove', { n: index + 1 })}
                >
                  <Trash2 aria-hidden className="size-4" />
                </Button>
              )}
            </div>
          </fieldset>
        )
      })}
      {error('rooms') && (
        <p role="alert" className="text-xs text-danger">
          {error('rooms')}
        </p>
      )}
      <div>
        <Button type="button" variant="outline" size="sm" onClick={() => append(emptyRoom())}>
          <Plus aria-hidden className="size-4" />
          {t('form.room.add')}
        </Button>
      </div>
    </div>
  )
}
