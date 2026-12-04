import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { allBookings } from '@/entities/api/mock/db'
import { signInAs, ta } from '@/test/admin'
import { renderRoute } from '@/test/renderRoute'

function pendingReference() {
  return allBookings().find(
    (booking) =>
      booking.status === 'pending_payment' &&
      booking.paid === 0 &&
      (booking.holdExpiresAt ?? '') > new Date().toISOString(),
  )!.reference
}

describe('booking detail', () => {
  it('records the deposit and shows the new status and payment', async () => {
    await signInAs('staff')
    const reference = pendingReference()
    renderRoute(`/admin/bookings/${reference}`)
    // The h1 shows while loading too; wait for the loaded screen's own action.
    const add = await screen.findByRole('button', { name: ta('adminBookings:payment.add') })
    expect(screen.getByRole('heading', { level: 1, name: reference })).toBeInTheDocument()
    expect(screen.getByText(ta('domain:bookingStatus.pending_payment'))).toBeInTheDocument()

    await userEvent.click(add)
    const dialog = await screen.findByRole('dialog', { name: ta('adminBookings:payment.addTitle') })
    // The amount starts at what the deposit still needs.
    expect(
      within(dialog).getByLabelText(new RegExp(ta('adminBookings:payment.amount'))),
    ).not.toHaveValue('')
    await userEvent.click(
      within(dialog).getByRole('button', { name: ta('adminBookings:payment.save') }),
    )

    expect(await screen.findByText(ta('domain:bookingStatus.deposit_paid'))).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const history = screen.getByRole('table', { name: ta('adminBookings:payment.history') })
    expect(within(history).getAllByRole('row')).toHaveLength(2)
    expect(within(history).getByText('Demo Personel')).toBeInTheDocument()
  })

  it('explains a mistyped amount instead of saving it', async () => {
    await signInAs('staff')
    renderRoute(`/admin/bookings/${pendingReference()}`)
    await userEvent.click(
      await screen.findByRole('button', { name: ta('adminBookings:payment.add') }),
    )
    const dialog = await screen.findByRole('dialog')
    const amount = within(dialog).getByLabelText(new RegExp(ta('adminBookings:payment.amount')))
    await userEvent.clear(amount)
    await userEvent.type(amount, '99999999')
    await userEvent.click(
      within(dialog).getByRole('button', { name: ta('adminBookings:payment.save') }),
    )
    expect(
      await within(dialog).findByText(ta('adminBookings:payment.errors.amountOverBalance')),
    ).toBeInTheDocument()
  })

  it('asks why before cancelling', async () => {
    await signInAs('staff')
    renderRoute(`/admin/bookings/${pendingReference()}`)
    await userEvent.click(
      await screen.findByRole('button', { name: ta('adminBookings:status.open') }),
    )
    const dialog = await screen.findByRole('dialog', { name: ta('adminBookings:status.title') })
    await userEvent.selectOptions(
      within(dialog).getByLabelText(new RegExp(ta('adminBookings:status.to'))),
      'cancelled',
    )
    await userEvent.click(
      within(dialog).getByRole('button', { name: ta('adminBookings:status.confirmCancel') }),
    )
    expect(within(dialog).getByText(ta('adminBookings:status.errors.reason'))).toBeInTheDocument()
    await userEvent.type(
      within(dialog).getByLabelText(new RegExp(ta('adminBookings:status.reason'))),
      'Müşteri vazgeçti',
    )
    await userEvent.click(
      within(dialog).getByRole('button', { name: ta('adminBookings:status.confirmCancel') }),
    )
    expect(await screen.findByText(ta('domain:bookingStatus.cancelled'))).toBeInTheDocument()
  })

  it('says when a reference does not exist', async () => {
    await signInAs('staff')
    renderRoute('/admin/bookings/SH-NOPE00')
    expect(await screen.findByText(ta('adminBookings:detail.notFound'))).toBeInTheDocument()
  })
})
