import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { useCreateLeadMutation } from '@/entities/api'
import {
  leadBaseSchema,
  LeadConsent,
  LeadSuccess,
  optionalEmail,
  TripPreferenceFields,
  tripPreferenceSchema,
} from '@/entities/lead'
import { Button, Field, Input, Textarea } from '@/shared/ui'

const schema = leadBaseSchema.extend({
  ...tripPreferenceSchema,
  organization: z.string().trim().min(2, 'errors.organization'),
  email: optionalEmail,
  guests: z
    .string()
    .trim()
    .regex(/^\d{1,3}$/, 'errors.guests')
    .transform(Number)
    .refine((value) => value >= 1, 'errors.guests'),
  message: z.string().trim(),
})

type Input = z.input<typeof schema>
type Values = z.output<typeof schema>

/** Group umrah request: who is asking, how many people, when and which package. */
export function GroupRequestForm() {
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
      organization: '',
      fullName: '',
      phone: '',
      email: '',
      guests: '',
      month: '',
      packageTier: '',
      message: '',
      consent: false,
    },
  })

  if (create.data) return <LeadSuccess number={create.data.number} />

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) =>
        create.mutate({
          kind: 'group',
          organization: values.organization,
          fullName: values.fullName,
          phone: values.phone,
          email: values.email,
          guests: values.guests,
          month: values.month,
          packageTier: values.packageTier,
          message: values.message || undefined,
          consent: true,
        }),
      )}
      className="grid gap-5 md:grid-cols-2"
    >
      {create.isError && (
        <p
          role="alert"
          className="rounded-sm bg-danger/10 px-4 py-3 text-sm text-danger md:col-span-2"
        >
          {t('errors.submit')}
        </p>
      )}
      <Field
        label={t('fields.organization')}
        hint={t('fields.organizationHint')}
        error={message(errors.organization?.message)}
        className="md:col-span-2"
      >
        {(props) => <Input {...props} autoComplete="organization" {...register('organization')} />}
      </Field>
      <Field label={t('fields.contactPerson')} error={message(errors.fullName?.message)}>
        {(props) => <Input {...props} autoComplete="name" {...register('fullName')} />}
      </Field>
      <Field label={t('fields.phone')} error={message(errors.phone?.message)}>
        {(props) => (
          <Input {...props} type="tel" inputMode="tel" autoComplete="tel" {...register('phone')} />
        )}
      </Field>
      <Field label={t('fields.email')} error={message(errors.email?.message)}>
        {(props) => <Input {...props} type="email" autoComplete="email" {...register('email')} />}
      </Field>
      <Field label={t('fields.groupSize')} error={message(errors.guests?.message)}>
        {(props) => <Input {...props} inputMode="numeric" {...register('guests')} />}
      </Field>
      <TripPreferenceFields month={register('month')} packageTier={register('packageTier')} />
      <Field label={t('fields.note')} className="md:col-span-2">
        {(props) => <Textarea {...props} rows={4} {...register('message')} />}
      </Field>
      <LeadConsent
        className="md:col-span-2"
        error={message(errors.consent?.message)}
        {...register('consent')}
      />
      <div className="md:col-span-2">
        <Button type="submit" size="lg" disabled={create.isPending}>
          {create.isPending ? t('sending') : t('group.submit')}
        </Button>
      </div>
    </form>
  )
}
