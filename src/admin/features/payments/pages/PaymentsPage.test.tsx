import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getDb } from '@/entities/api/mock/db'
import { formatMoney } from '@/shared/lib/money'
import { signInAs, ta } from '@/test/admin'
import { renderRoute } from '@/test/renderRoute'

const sum = (method?: string) =>
  getDb()
    .payments.filter(
      (payment) =>
        payment.currency === 'USD' &&
        payment.paidAt >= '2026-11-01' &&
        payment.paidAt <= '2026-11-30' &&
        (!method || payment.method === method),
    )
    .reduce((total, payment) => total + payment.amount, 0)

describe('payments', () => {
  it('opens on this month from the dashboard and the total follows the method filter', async () => {
    await signInAs('staff')
    renderRoute('/admin/payments?range=thisMonth')
    const user = userEvent.setup()

    const card = (await screen.findByText(ta('adminPayments:totals.label', { currency: 'USD' })))
      .parentElement!
    expect(within(card).getByText(formatMoney(sum(), 'USD'))).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: ta('adminPayments:periods.thisMonth') }),
    ).toHaveAttribute('aria-current', 'page')

    await user.selectOptions(screen.getByLabelText(ta('adminPayments:filters.method')), 'cash')
    const filtered = (
      await screen.findByText(ta('adminPayments:totals.label', { currency: 'USD' }))
    ).parentElement!
    expect(within(filtered).getByText(formatMoney(sum('cash'), 'USD'))).toBeInTheDocument()
  })
})
