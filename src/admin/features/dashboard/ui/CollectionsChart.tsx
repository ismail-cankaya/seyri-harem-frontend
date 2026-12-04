import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatMoney, type Currency } from '@/shared/lib/money'
import { formatMonth } from '@/shared/lib/date'
import { formatMonthShort } from '@/admin/shared/lib'
import type { MonthTotal } from '../model/stats'

function ChartTooltip({
  active,
  payload,
  currency,
}: {
  active?: boolean
  payload?: Array<{ payload: MonthTotal }>
  currency: Currency
}) {
  if (!active || !payload?.length) return null
  const { month, amount } = payload[0].payload
  return (
    <div className="rounded-sm border border-border bg-surface-raised px-3 py-2 text-sm shadow-card">
      <p className="text-xs text-ink-muted">{formatMonth(month)}</p>
      <p className="font-medium tabular">{formatMoney(amount, currency)}</p>
    </div>
  )
}

/**
 * Money received per month: one series, one hue (no legend; the panel title names it), a quiet
 * grid and a hover tooltip. The same numbers are in a table for screen readers.
 */
export function CollectionsChart({ data, currency }: { data: MonthTotal[]; currency: Currency }) {
  const { t } = useTranslation('adminDashboard')
  const compact = (minor: number) =>
    new Intl.NumberFormat('tr-TR', { notation: 'compact', maximumFractionDigits: 1 }).format(
      minor / 100,
    )
  return (
    <div className="flex flex-1 flex-col">
      {/* Fills the panel when it sits beside a taller one; never shorter than 15rem. */}
      <div aria-hidden className="h-60 xl:h-auto xl:min-h-60 xl:flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 4, bottom: 0, left: 0 }}
            barCategoryGap={6}
          >
            <CartesianGrid vertical={false} stroke="var(--sh-border)" strokeDasharray="0" />
            <XAxis
              dataKey="month"
              tickFormatter={formatMonthShort}
              tickLine={false}
              axisLine={{ stroke: 'var(--sh-border)' }}
              tick={{ fill: 'var(--sh-ink-muted)', fontSize: 12 }}
            />
            <YAxis
              tickFormatter={compact}
              tickLine={false}
              axisLine={false}
              width={44}
              tick={{ fill: 'var(--sh-ink-muted)', fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: 'var(--sh-ink)', fillOpacity: 0.04 }}
              content={<ChartTooltip currency={currency} />}
            />
            <Bar dataKey="amount" fill="var(--sh-primary)" radius={[4, 4, 0, 0]} maxBarSize={32} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{t('chart.title')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('chart.month')}</th>
            <th scope="col">{t('chart.amount')}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.month}>
              <th scope="row">{formatMonth(row.month)}</th>
              <td>{formatMoney(row.amount, currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
