import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { ApiError, useBookingLookupMutation } from '@/entities/api'
import { isValidReference } from '@/entities/booking'
import { trMobileSchema } from '@/shared/lib/phone'
import { Button, Container, Field, Input, QueryError } from '@/shared/ui'
import { BookingDetail } from '../ui/BookingDetail'

const lookupSchema = z.object({
  reference: z.string().trim().toUpperCase().refine(isValidReference, 'lookup.errors.reference'),
  phone: trMobileSchema('lookup.errors.phone'),
})

type LookupInput = z.input<typeof lookupSchema>
type LookupValues = z.output<typeof lookupSchema>

export function BookingLookupPage() {
  const { t } = useTranslation(['booking', 'common'])
  const translate = t as unknown as (key: string) => string
  const lookup = useBookingLookupMutation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LookupInput, unknown, LookupValues>({ resolver: zodResolver(lookupSchema) })

  const notFound = lookup.error instanceof ApiError && lookup.error.code === 'not_found'

  return (
    <Container className="py-12 md:py-16">
      <h1 className="text-display-sm md:text-display-md">{t('common:pages.bookingLookup')}</h1>

      {lookup.data ? (
        <div className="mt-10 flex flex-col gap-8">
          <BookingDetail view={lookup.data} />
          <Button variant="ghost" className="self-start" onClick={() => lookup.reset()}>
            {t('lookup.again')}
          </Button>
        </div>
      ) : (
        <>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">
            {t('lookup.lead')}
          </p>
          <form
            noValidate
            onSubmit={handleSubmit((values) => lookup.mutate(values))}
            className="mt-8 flex max-w-md flex-col gap-5"
          >
            {notFound && (
              <p role="alert" className="rounded-sm bg-danger/10 px-4 py-3 text-sm text-danger">
                {t('lookup.notFound')}
              </p>
            )}
            {lookup.isError && !notFound && <QueryError />}
            <Field
              label={t('lookup.reference')}
              hint={t('lookup.referenceHint')}
              error={errors.reference?.message && translate(errors.reference.message)}
            >
              {(props) => (
                <Input
                  {...props}
                  autoCapitalize="characters"
                  autoComplete="off"
                  {...register('reference')}
                />
              )}
            </Field>
            <Field
              label={t('lookup.phone')}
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
            <Button type="submit" size="lg" disabled={lookup.isPending}>
              {t('lookup.submit')}
            </Button>
          </form>
        </>
      )}
    </Container>
  )
}
