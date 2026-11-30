import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { User } from '@/entities/user'
import { Checkbox, Field, Input } from '@/shared/ui'
import { contactSchema, type ContactInput, type ContactValues } from '../../model/contact'
import { ConsentText } from '../ConsentText'

export function ContactStep({
  formId,
  user,
  initial,
  onDone,
}: {
  formId: string
  user: User | null
  initial: ContactInput
  onDone: (values: ContactValues) => void
}) {
  const { t } = useTranslation('booking')
  const translate = t as unknown as (key: string) => string
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ContactInput, unknown, ContactValues>({
    resolver: zodResolver(contactSchema(Boolean(user))),
    defaultValues: initial,
  })
  const createAccount = useWatch({ control, name: 'createAccount' })
  const message = (key?: string) => (key ? translate(key) : undefined)

  return (
    <form
      id={formId}
      noValidate
      onSubmit={handleSubmit(onDone)}
      className="flex max-w-xl flex-col gap-5"
    >
      <p className="text-ink-muted">{t('contact.intro')}</p>
      {user && (
        <p className="rounded-sm bg-surface px-4 py-3 text-sm">
          {t('contact.signedIn', { email: user.email })}
        </p>
      )}
      <Field label={t('contact.fullName')} required error={message(errors.fullName?.message)}>
        {(props) => <Input {...props} autoComplete="name" {...register('fullName')} />}
      </Field>
      <Field label={t('contact.phone')} required error={message(errors.phone?.message)}>
        {(props) => (
          <Input {...props} type="tel" inputMode="tel" autoComplete="tel" {...register('phone')} />
        )}
      </Field>
      <Field
        label={t('contact.email')}
        hint={t('contact.emailHint')}
        required={createAccount && !user}
        error={message(errors.email?.message)}
      >
        {(props) => <Input {...props} type="email" autoComplete="email" {...register('email')} />}
      </Field>

      {!user && (
        <div className="flex flex-col gap-4 rounded-card bg-surface p-5">
          <Checkbox label={t('contact.createAccount')} {...register('createAccount')} />
          {createAccount && (
            <Field label={t('contact.password')} required error={message(errors.password?.message)}>
              {(props) => (
                <Input
                  {...props}
                  type="password"
                  autoComplete="new-password"
                  {...register('password')}
                />
              )}
            </Field>
          )}
        </div>
      )}

      <Checkbox
        label={<ConsentText i18nKey="contact.dataProtection" to="dataProtection" />}
        error={message(errors.dataProtection?.message)}
        {...register('dataProtection')}
      />
      <Checkbox
        label={<ConsentText i18nKey="contact.distanceSales" to="distanceSales" />}
        error={message(errors.distanceSales?.message)}
        {...register('distanceSales')}
      />
    </form>
  )
}
