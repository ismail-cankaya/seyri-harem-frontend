import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { useCreateLeadMutation } from '@/entities/api'
import { cn } from '@/shared/lib/cn'
import { Button, Field, Input, Select } from '@/shared/ui'
import { PREFERRED_TIMES } from '../model'
import { leadBaseSchema } from '../schema'
import { LeadConsent } from './LeadConsent'
import { LeadSuccess } from './LeadSuccess'

const GUEST_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

const schema = leadBaseSchema.extend({
  preferredTime: z.enum(PREFERRED_TIMES),
  guests: z.string(),
})

type Input = z.input<typeof schema>
type Values = z.output<typeof schema>

/**
 * "Sizi arayalım": name, phone and a good time to call. Given a tour it becomes a quote request
 * for that tour and also asks how many people are going.
 */
export function CallbackForm({ tour, className }: { tour?: { slug: string }; className?: string }) {
  const { t } = useTranslation('leads')
  const message = (key?: string) => (key ? t(key as 'errors.phone') : undefined)
  const create = useCreateLeadMutation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Input, unknown, Values>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', phone: '', preferredTime: 'any', guests: '2', consent: false },
  })

  if (create.data) return <LeadSuccess number={create.data.number} className={className} />

  const onSubmit = handleSubmit((values) =>
    create.mutate({
      kind: tour ? 'quote' : 'callback',
      fullName: values.fullName,
      phone: values.phone,
      preferredTime: values.preferredTime,
      ...(tour ? { tourSlug: tour.slug, guests: Number(values.guests) } : {}),
      consent: true,
    }),
  )

  return (
    <form noValidate onSubmit={onSubmit} className={cn('flex flex-col gap-4', className)}>
      {create.isError && (
        <p role="alert" className="rounded-sm bg-danger/10 px-4 py-3 text-sm text-danger">
          {t('errors.submit')}
        </p>
      )}
      <Field label={t('fields.fullName')} error={message(errors.fullName?.message)}>
        {(props) => <Input {...props} autoComplete="name" {...register('fullName')} />}
      </Field>
      <Field
        label={t('fields.phone')}
        hint={t('fields.phoneHint')}
        error={message(errors.phone?.message)}
      >
        {(props) => (
          <Input {...props} type="tel" inputMode="tel" autoComplete="tel" {...register('phone')} />
        )}
      </Field>
      <div className={cn('grid gap-4', tour && 'grid-cols-[1fr_6rem]')}>
        <Field label={t('fields.preferredTime')}>
          {(props) => (
            <Select {...props} {...register('preferredTime')}>
              {PREFERRED_TIMES.map((time) => (
                <option key={time} value={time}>
                  {t(`preferredTimes.${time}`)}
                </option>
              ))}
            </Select>
          )}
        </Field>
        {tour && (
          <Field label={t('fields.guests')}>
            {(props) => (
              <Select {...props} {...register('guests')}>
                {GUEST_OPTIONS.map((count) => (
                  <option key={count} value={count}>
                    {count === GUEST_OPTIONS.length ? `${count}+` : count}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        )}
      </div>
      <LeadConsent error={message(errors.consent?.message)} {...register('consent')} />
      <Button type="submit" disabled={create.isPending}>
        {create.isPending ? t('sending') : t('submit')}
      </Button>
    </form>
  )
}
