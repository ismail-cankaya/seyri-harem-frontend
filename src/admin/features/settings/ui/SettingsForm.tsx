import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useUpdateSettingsMutation } from '@/entities/api'
import type { SiteSettings } from '@/entities/content'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui'
import { DenseField, DenseInput, Panel } from '@/admin/shared/ui'
import {
  HOLD_PRESETS,
  SOCIAL_NETWORKS,
  settingsInput,
  settingsSchema,
  settingsValues,
  type SettingsFormValues,
} from '../model/settingsForm'
import { PaymentMethodsPanel } from './PaymentMethodsPanel'
import { useFieldError } from './useFieldError'

const sectionTitle = 'text-xs font-semibold tracking-wider text-ink-muted uppercase'

/** Contact details, hold time and payment methods: one form, saved together. */
export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const { t } = useTranslation('adminSettings')
  const mutation = useUpdateSettingsMutation()
  const errorText = useFieldError()
  const [saved, setSaved] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty, isSubmitted, isValid },
  } = useForm<SettingsFormValues, unknown, ReturnType<typeof settingsSchema.parse>>({
    resolver: zodResolver(settingsSchema),
    defaultValues: settingsValues(settings),
    mode: 'onTouched',
  })

  const submit = handleSubmit((values) => {
    setSaved(false)
    mutation.mutate(settingsInput(values, settings), {
      onSuccess: (next) => {
        reset(settingsValues(next))
        setSaved(true)
      },
    })
  })

  const field = (
    name: keyof SettingsFormValues,
    options: {
      required?: boolean
      hint?: string
      type?: string
      className?: string
      placeholder?: string
    } = {},
  ) => (
    <DenseField
      label={t(`contact.${name}` as 'contact.phone')}
      hint={options.hint}
      required={options.required}
      error={errorText(errors[name])}
      className={options.className}
    >
      {(props) => (
        <DenseInput
          {...props}
          type={options.type ?? 'text'}
          placeholder={options.placeholder}
          {...register(name)}
        />
      )}
    </DenseField>
  )

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <Panel title={t('contact.title')}>
        <p className="mb-4 text-sm text-ink-muted">{t('contact.hint')}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {field('phone', { required: true, type: 'tel' })}
          {field('whatsapp', { required: true, type: 'tel', hint: t('contact.whatsappHint') })}
          {field('email', { required: true, type: 'email', className: 'sm:col-span-2' })}
          {field('street', { required: true, className: 'sm:col-span-2' })}
          {field('district', { required: true })}
          {field('city', { required: true })}
        </div>

        <fieldset className="mt-6">
          <legend className={sectionTitle}>{t('contact.hours')}</legend>
          <div className="mt-3 grid grid-cols-2 gap-4 sm:max-w-sm">
            {field('opens', { required: true, placeholder: '08:30' })}
            {field('closes', { required: true, placeholder: '23:30' })}
          </div>
        </fieldset>

        <fieldset className="mt-6">
          <legend className={sectionTitle}>{t('contact.social')}</legend>
          <p className="mt-1 text-xs text-ink-muted">{t('contact.socialHint')}</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {SOCIAL_NETWORKS.map((network) => (
              <div key={network}>{field(network, { type: 'url' })}</div>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 sm:max-w-sm">{field('tursab', { hint: t('contact.tursabHint') })}</div>
      </Panel>

      <div className="flex flex-col gap-5 xl:sticky xl:top-20 xl:self-start">
        <Panel title={t('booking.title')}>
          <DenseField
            label={t('booking.holdHours')}
            hint={t('booking.holdHoursHint')}
            required
            error={errorText(errors.holdHours)}
          >
            {(props) => (
              <div className="flex items-center gap-2">
                <div className="w-24">
                  <DenseInput
                    {...props}
                    inputMode="numeric"
                    className="tabular"
                    {...register('holdHours')}
                  />
                </div>
                <span className="text-sm text-ink-muted">{t('booking.hours')}</span>
              </div>
            )}
          </DenseField>
          <fieldset className="mt-3">
            <legend className="sr-only">{t('booking.presets')}</legend>
            <div className="flex gap-2">
              {HOLD_PRESETS.map((hours) => (
                <button
                  key={hours}
                  type="button"
                  onClick={() =>
                    setValue('holdHours', String(hours), {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  className="h-8 rounded-full border border-border px-3 text-xs font-medium text-ink-muted hover:border-ink hover:text-ink"
                >
                  {t('booking.preset', { count: hours })}
                </button>
              ))}
            </div>
          </fieldset>
        </Panel>

        <PaymentMethodsPanel methods={settings.paymentMethods} />

        <div className="sticky bottom-0 z-10 flex flex-col gap-2 rounded-card border border-border bg-surface-raised p-3 xl:static">
          <Button type="submit" disabled={mutation.isPending || !isDirty} className="w-full">
            {mutation.isPending ? t('saving') : t('save')}
          </Button>
          <output
            aria-live="polite"
            className={cn(
              'text-center text-sm',
              mutation.isError || (isSubmitted && !isValid) ? 'text-danger' : 'text-ink-muted',
            )}
          >
            {mutation.isError || (isSubmitted && !isValid)
              ? t('failed')
              : isDirty
                ? t('unsaved')
                : saved
                  ? t('saved')
                  : ''}
          </output>
        </div>
      </div>
    </form>
  )
}
