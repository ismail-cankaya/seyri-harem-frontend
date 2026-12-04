import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { useCreateLeadMutation } from '@/entities/api'
import { leadBaseSchema, LeadConsent, LeadSuccess, optionalEmail } from '@/entities/lead'
import { Button, Field, Input, Select, Textarea } from '@/shared/ui'

const CONTACT_SUBJECTS = ['tours', 'booking', 'documents', 'group', 'other'] as const

const schema = leadBaseSchema.extend({
  email: optionalEmail,
  subject: z.enum(CONTACT_SUBJECTS, 'errors.subject'),
  message: z.string().trim().min(10, 'errors.message'),
})

type Input = z.input<typeof schema>
type Values = z.output<typeof schema>

/** "Bize yazın": a written question for the office, answered by phone or e-mail. */
export function ContactForm() {
  const { t } = useTranslation(['pages', 'leads'])
  const message = (key?: string) => (key ? t(`leads:${key}` as 'leads:errors.phone') : undefined)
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
      email: '',
      subject: 'tours',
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
          kind: 'contact',
          fullName: values.fullName,
          phone: values.phone,
          email: values.email,
          subject: values.subject,
          message: values.message,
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
          {t('leads:errors.submit')}
        </p>
      )}
      <Field label={t('leads:fields.fullName')} error={message(errors.fullName?.message)}>
        {(props) => <Input {...props} autoComplete="name" {...register('fullName')} />}
      </Field>
      <Field label={t('leads:fields.phone')} error={message(errors.phone?.message)}>
        {(props) => (
          <Input {...props} type="tel" inputMode="tel" autoComplete="tel" {...register('phone')} />
        )}
      </Field>
      <Field label={t('leads:fields.email')} error={message(errors.email?.message)}>
        {(props) => <Input {...props} type="email" autoComplete="email" {...register('email')} />}
      </Field>
      <Field label={t('leads:fields.subject')} error={message(errors.subject?.message)}>
        {(props) => (
          <Select {...props} {...register('subject')}>
            {CONTACT_SUBJECTS.map((subject) => (
              <option key={subject} value={subject}>
                {t(`contact.subjects.${subject}`)}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field
        label={t('leads:fields.message')}
        error={message(errors.message?.message)}
        className="md:col-span-2"
      >
        {(props) => <Textarea {...props} rows={5} {...register('message')} />}
      </Field>
      <LeadConsent
        className="md:col-span-2"
        error={message(errors.consent?.message)}
        {...register('consent')}
      />
      <div className="md:col-span-2">
        <Button type="submit" size="lg" disabled={create.isPending}>
          {create.isPending ? t('leads:sending') : t('leads:submit')}
        </Button>
      </div>
    </form>
  )
}
