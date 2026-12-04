import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { ApiError, useRecordPaymentMutation, type AdminBooking } from '@/entities/api'
import { RECORDABLE_METHODS, type PaymentMethod } from '@/entities/payment'
import { todayISO } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { Button } from '@/shared/ui'
import { moneyInputValue, parseMoneyInput } from '@/admin/shared/lib'
import { DenseField, DenseInput, DenseSelect, DenseTextarea, Dialog } from '@/admin/shared/ui'

function schema(balance: number, today: string) {
  return z.object({
    amount: z
      .string()
      .min(1, 'required')
      .refine((value) => parseMoneyInput(value) !== null, 'amountInvalid')
      .refine((value) => (parseMoneyInput(value) ?? 0) <= balance, 'amountOverBalance'),
    method: z.enum(RECORDABLE_METHODS as [PaymentMethod, ...PaymentMethod[]]),
    paidAt: z
      .string()
      .min(1, 'required')
      .refine((value) => value <= today, 'dateInFuture'),
    note: z.string().max(500, 'noteTooLong').optional(),
    receipt: z.custom<FileList | undefined>().optional(),
  })
}

type Values = z.input<ReturnType<typeof schema>>

type ErrorKey = 'required' | 'amountInvalid' | 'amountOverBalance' | 'dateInFuture' | 'noteTooLong'

/**
 * Records money staff received (bank transfer, cash…). Suggests the deposit or the whole balance;
 * the API moves the status by the new paid amount.
 */
export function RecordPaymentDialog({
  booking,
  open,
  onClose,
}: {
  booking: AdminBooking
  open: boolean
  onClose: () => void
}) {
  const { t } = useTranslation(['adminBookings', 'admin'])
  const mutation = useRecordPaymentMutation(booking.reference)
  const balance = booking.total - booking.paid
  const toDeposit = Math.max(0, booking.deposit - booking.paid)
  const today = todayISO()
  const formId = `record-payment-${booking.reference}`

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema(balance, today)),
    defaultValues: {
      amount: moneyInputValue(toDeposit > 0 ? toDeposit : balance),
      method: 'bank_transfer',
      paidAt: today,
      note: '',
    },
  })

  const close = () => {
    reset()
    mutation.reset()
    onClose()
  }

  const submit = handleSubmit((values) =>
    mutation.mutate(
      {
        amount: parseMoneyInput(values.amount) ?? 0,
        method: values.method,
        paidAt: values.paidAt,
        note: values.note,
        receiptName: values.receipt?.[0]?.name,
      },
      { onSuccess: close },
    ),
  )

  const error = (key?: string) => (key ? t(`payment.errors.${key as ErrorKey}`) : undefined)
  const money = (amount: number) => formatMoney(amount, booking.currency)

  return (
    <Dialog
      open={open}
      onClose={close}
      title={t('payment.addTitle')}
      description={t('payment.addDescription', {
        reference: booking.reference,
        balance: money(balance),
      })}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={close}>
            {t('admin:overlay.cancel')}
          </Button>
          <Button size="sm" type="submit" form={formId} disabled={mutation.isPending}>
            {t('payment.save')}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="flex flex-col gap-4">
        <DenseField label={t('payment.amount')} error={error(errors.amount?.message)} required>
          {(field) => (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <DenseInput
                  {...field}
                  {...register('amount')}
                  inputMode="decimal"
                  autoComplete="off"
                  className="w-40 tabular"
                />
                <span className="text-sm text-ink-muted">{booking.currency}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {toDeposit > 0 && toDeposit < balance && (
                  <button
                    type="button"
                    onClick={() => setValue('amount', moneyInputValue(toDeposit))}
                    className="rounded-full border border-border px-3 py-1 text-xs hover:bg-ink/5"
                  >
                    {t('payment.fillDeposit', { amount: money(toDeposit) })}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setValue('amount', moneyInputValue(balance))}
                  className="rounded-full border border-border px-3 py-1 text-xs hover:bg-ink/5"
                >
                  {t('payment.fillBalance', { amount: money(balance) })}
                </button>
              </div>
            </div>
          )}
        </DenseField>

        <div className="grid gap-4 sm:grid-cols-2">
          <DenseField label={t('payment.method')} required>
            {(field) => (
              <DenseSelect {...field} {...register('method')}>
                {RECORDABLE_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {t(`admin:paymentMethod.${method}`)}
                  </option>
                ))}
              </DenseSelect>
            )}
          </DenseField>
          <DenseField label={t('payment.date')} error={error(errors.paidAt?.message)} required>
            {(field) => <DenseInput {...field} {...register('paidAt')} type="date" max={today} />}
          </DenseField>
        </div>

        <DenseField label={t('payment.note')} error={error(errors.note?.message)}>
          {(field) => <DenseTextarea {...field} {...register('note')} rows={2} />}
        </DenseField>

        <DenseField label={t('payment.receipt')} hint={t('payment.receiptHint')}>
          {(field) => (
            <input
              {...field}
              {...register('receipt')}
              type="file"
              accept="image/*,application/pdf"
              className="text-sm file:mr-3 file:h-9 file:rounded-full file:border file:border-border file:bg-surface-raised file:px-4 file:text-sm file:font-medium hover:file:bg-ink/5"
            />
          )}
        </DenseField>

        {mutation.isError && (
          <p role="alert" className="text-sm text-danger">
            {mutation.error instanceof ApiError && mutation.error.code === 'validation'
              ? t('payment.errors.rejected')
              : t('admin:states.error')}
          </p>
        )}
      </form>
    </Dialog>
  )
}
