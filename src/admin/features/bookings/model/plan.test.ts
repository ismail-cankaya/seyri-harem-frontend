import { paymentPlan, selectableStatuses } from './plan'

describe('paymentPlan', () => {
  const price = { deposit: 3000, installments: [3500, 3500] }

  it('fills the deposit first, then each installment in order', () => {
    expect(paymentPlan(price, 0).map((step) => step.state)).toEqual(['open', 'open', 'open'])
    expect(paymentPlan(price, 4000).map((step) => [step.state, step.covered])).toEqual([
      ['paid', 3000],
      ['partial', 1000],
      ['open', 0],
    ])
    expect(paymentPlan(price, 10000).every((step) => step.state === 'paid')).toBe(true)
  })
})

describe('selectableStatuses', () => {
  it('offers paid stages only when the money is there and completion only after the trip', () => {
    const options = ['deposit_paid', 'paid', 'cancelled', 'expired'] as const
    expect(selectableStatuses([...options], { paid: 0, total: 100, deposit: 30 }, false)).toEqual([
      'cancelled',
      'expired',
    ])
    expect(
      selectableStatuses(['paid', 'completed'], { paid: 100, total: 100, deposit: 30 }, false),
    ).toEqual(['paid'])
    expect(selectableStatuses(['completed'], { paid: 100, total: 100, deposit: 30 }, true)).toEqual(
      ['completed'],
    )
  })
})
