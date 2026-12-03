import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { useCreateLeadMutation } from '@/entities/api'
import {
  leadBaseSchema,
  LeadConsent,
  LeadSuccess,
  TripPreferenceFields,
  tripPreferenceSchema,
} from '@/entities/lead'
import type { PackageTier } from '@/entities/tour'
import { cn } from '@/shared/lib/cn'
import { Button, Field, Input } from '@/shared/ui'

const schema = leadBaseSchema.extend(tripPreferenceSchema)

type Input = z.input<typeof schema>
type Values = z.output<typeof schema>

/** "Yeni tarihlerden haberdar edin": we call when a date opens that fits. */
export function NotifyDatesForm({
  tourSlug,
  packageTier,
  className,
}: {
  tourSlug?: string
  packageTier?: PackageTier
  className?: string
}) {
  const { t } = useTranslation('leads')
  const message = (key?: string) => (key ? t(key as 'errors.phone') : undefined)
  const create = useCreateLeadMutation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Input, unknown, Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      phone: '',
      month: '',
      packageTier: packageTier ?? '',
      consent: false,
    },
  })

  if (create.data) return <LeadSuccess number={create.data.number} className={className} />

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) =>
        create.mutate({
          kind: 'notifyDates',
          fullName: values.fullName,
          phone: values.phone,
          month: values.month,
          packageTier: values.packageTier,
          tourSlug,
          consent: true,
        }),
      )}
      className={cn('grid gap-4 text-left sm:grid-cols-2', className)}
    >
      {create.isError && (
        <p
          role="alert"
          className="rounded-sm bg-danger/10 px-4 py-3 text-sm text-danger sm:col-span-2"
        >
          {t('errors.submit')}
        </p>
      )}
      <Field label={t('fields.fullName')} error={message(errors.fullName?.message)}>
        {(props) => <Input {...props} autoComplete="name" {...register('fullName')} />}
      </Field>
      <Field label={t('fields.phone')} error={message(errors.phone?.message)}>
        {(props) => (
          <Input {...props} type="tel" inputMode="tel" autoComplete="tel" {...register('phone')} />
        )}
      </Field>
      <TripPreferenceFields month={register('month')} packageTier={register('packageTier')} />
      <LeadConsent
        className="sm:col-span-2"
        error={message(errors.consent?.message)}
        {...register('consent')}
      />
      <div className="sm:col-span-2">
        <Button type="submit" disabled={create.isPending}>
          {create.isPending ? t('sending') : t('notify.submit')}
        </Button>
      </div>
    </form>
  )
}
