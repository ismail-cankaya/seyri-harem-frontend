import type { AdminPayment } from '@/entities/api'
import { toCsv } from '@/shared/lib/csv'

type Text = (key: string) => string

/** Amounts in major units with a comma decimal, as Turkish Excel reads them. */
const amount = (minor: number) => (minor / 100).toFixed(2).replace('.', ',')

export function paymentsCsv(payments: AdminPayment[], t: Text): string {
  const columns = [
    'paidAt',
    'amount',
    'currency',
    'method',
    'reference',
    'contact',
    'tour',
    'recordedBy',
    'note',
    'receipt',
  ]
  return toCsv([
    columns.map((column) => t(`adminPayments:csv.${column}`)),
    ...payments.map((payment) => [
      payment.paidAt,
      amount(payment.amount),
      payment.currency,
      t(`admin:paymentMethod.${payment.method}`),
      payment.bookingReference,
      payment.contactName,
      payment.tourTitle,
      payment.recordedBy,
      payment.note ?? '',
      payment.receiptName ?? '',
    ]),
  ])
}
