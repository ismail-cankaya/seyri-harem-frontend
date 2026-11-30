import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { ChevronLeft } from 'lucide-react'
import { z } from 'zod'
import { useSessionQuery, useUpdateProfileMutation } from '@/entities/api'
import { formatTrMobile, trMobileSchema } from '@/shared/lib/phone'
import { LocalizedLink } from '@/shared/routing'
import { Button, Container, Field, Input } from '@/shared/ui'

const profileSchema = z.object({
  fullName: z.string().trim().min(3, 'profileForm.errors.required'),
  phone: trMobileSchema('profileForm.errors.phone'),
})
type ProfileInput = z.input<typeof profileSchema>
type ProfileValues = z.output<typeof profileSchema>

export function AccountProfilePage() {
  const { t } = useTranslation(['account', 'common'])
  const translate = t as unknown as (key: string) => string
  const { data: user } = useSessionQuery()
  const update = useUpdateProfileMutation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileInput, unknown, ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: user ? { fullName: user.fullName, phone: formatTrMobile(user.phone) } : undefined,
  })

  return (
    <Container className="py-12 md:py-16">
      <LocalizedLink
        to="account"
        className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink"
      >
        <ChevronLeft aria-hidden className="size-4" />
        {t('back')}
      </LocalizedLink>
      <h1 className="mt-4 text-display-sm">{t('common:pages.accountProfile')}</h1>
      <p className="mt-3 max-w-xl text-ink-muted">{t('profileForm.lead')}</p>

      <form
        noValidate
        onSubmit={handleSubmit((values) => update.mutate(values))}
        className="mt-8 flex max-w-md flex-col gap-5"
      >
        {update.isSuccess && (
          <output className="block rounded-sm bg-success/10 px-4 py-3 text-sm text-success">
            {t('profileForm.saved')}
          </output>
        )}
        <Field
          label={t('profileForm.fullName')}
          required
          error={errors.fullName?.message && translate(errors.fullName.message)}
        >
          {(props) => <Input {...props} autoComplete="name" {...register('fullName')} />}
        </Field>
        <Field label={t('profileForm.email')} hint={t('profileForm.emailHint')}>
          {(props) => <Input {...props} type="email" value={user?.email ?? ''} readOnly />}
        </Field>
        <Field
          label={t('profileForm.phone')}
          required
          error={errors.phone?.message && translate(errors.phone.message)}
        >
          {(props) => (
            <Input
              {...props}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              {...register('phone')}
            />
          )}
        </Field>
        <Button type="submit" size="lg" disabled={update.isPending}>
          {t('profileForm.save')}
        </Button>
      </form>
    </Container>
  )
}
