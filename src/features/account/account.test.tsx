import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { api } from '@/entities/api'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

const t = i18n.t as unknown as (key: string, options?: Record<string, unknown>) => string

function createBooking(createAccount?: { password: string }) {
  return api.createBooking({
    tourId: 'tour-2027-01',
    rooms: [{ kind: 'shared', roomId: 'quad', gender: 'female', adults: 1 }],
    extras: [],
    passengers: [
      {
        firstName: 'Ayşe',
        lastName: 'Yılmaz',
        birthDate: '1980-04-12',
        gender: 'female',
        nationality: 'TR',
        passportNumber: 'U1234567',
        passportExpiry: '2030-01-01',
        allocationIndex: 0,
      },
    ],
    contact: { fullName: 'Ayşe Yılmaz', phone: '+905321112233', email: 'ayse@example.test' },
    createAccount,
  })
}

describe('booking lookup', () => {
  it('finds a booking by reference and phone, without showing passport numbers', async () => {
    const { booking } = await createBooking()
    renderRoute('/rezervasyon-sorgula')
    await userEvent.type(
      await screen.findByLabelText(t('booking:lookup.reference')),
      booking.reference.toLowerCase(),
    )
    await userEvent.type(screen.getByLabelText(t('booking:lookup.phone')), '0532 111 22 33')
    await userEvent.click(screen.getByRole('button', { name: t('booking:lookup.submit') }))

    expect(await screen.findByText(booking.reference)).toBeInTheDocument()
    expect(screen.getByText('Ayşe Yılmaz')).toBeInTheDocument()
    expect(screen.queryByText('U1234567')).not.toBeInTheDocument()
  })

  it('says so when nothing matches', async () => {
    const { booking } = await createBooking()
    renderRoute('/rezervasyon-sorgula')
    await userEvent.type(
      await screen.findByLabelText(t('booking:lookup.reference')),
      booking.reference,
    )
    await userEvent.type(screen.getByLabelText(t('booking:lookup.phone')), '0532 999 99 99')
    await userEvent.click(screen.getByRole('button', { name: t('booking:lookup.submit') }))
    expect(await screen.findByRole('alert')).toHaveTextContent(t('booking:lookup.notFound'))
  })
})

describe('account', () => {
  it('lists the signed-in customer’s bookings and opens the detail', async () => {
    const { booking } = await createBooking({ password: 'Parola123!' })
    renderRoute('/hesabim')
    const list = await screen.findByRole('region', { name: t('account:bookings') })
    expect(await within(list).findByText(booking.reference)).toBeInTheDocument()
    await userEvent.click(within(list).getByRole('link', { name: t('account:details') }))
    expect(
      await screen.findByRole('heading', { level: 1, name: t('pages.accountBooking') }),
    ).toBeInTheDocument()
    expect(await screen.findByText(booking.reference)).toBeInTheDocument()
  })

  it('updates the profile', async () => {
    await createBooking({ password: 'Parola123!' })
    renderRoute('/hesabim/profil')
    const phone = await screen.findByLabelText(/Cep telefonu/)
    await userEvent.clear(phone)
    await userEvent.type(phone, '0533 000 00 00')
    await userEvent.click(screen.getByRole('button', { name: t('account:profileForm.save') }))
    expect(await screen.findByText(t('account:profileForm.saved'))).toBeInTheDocument()
  })
})
