import type { Passenger } from '@/entities/passenger'
import type { SettingsInput } from '@/entities/content'
import type { CreateBookingInput } from '../client'
import { mockApi } from './adapter'
import { mockAdminApi } from './adminAdapter'
import { getDb, resetMockDb } from './db'

const signIn = (role: 'admin' | 'staff') =>
  role === 'admin'
    ? mockApi.login('admin@seyriharem.test', 'Yonetici2027!')
    : mockApi.login('personel@seyriharem.test', 'Personel2027!')

const passenger: Passenger = {
  firstName: 'Ayşe',
  lastName: 'Yılmaz',
  birthDate: '1980-04-12',
  gender: 'female',
  nationality: 'TR',
  passportNumber: 'U12345678',
  passportExpiry: '2030-01-01',
  allocationIndex: 0,
}

const booking: CreateBookingInput = {
  tourId: 'tour-2027-01',
  rooms: [{ kind: 'private', roomId: 'double', adults: 1, children: 0, infants: 0 }],
  extras: [],
  passengers: [passenger],
  contact: { fullName: 'Ayşe Yılmaz', phone: '0532 111 22 33', email: 'ayse@example.test' },
}

function current(): SettingsInput {
  const { contact, holdHours, paymentMethods } = structuredClone(getDb().settings)
  return { contact, holdHours, paymentMethods }
}

const HOUR = 3_600_000

describe('settings (mock API)', () => {
  beforeEach(() => resetMockDb())

  it('applies a new hold time to bookings made from then on', async () => {
    await signIn('admin')
    const before = await mockApi.createBooking(booking)
    expect(Date.parse(before.booking.holdExpiresAt!) - Date.now()).toBe(48 * HOUR)

    await mockAdminApi.updateSettings({ ...current(), holdHours: 24 })
    const after = await mockApi.createBooking(booking)
    expect(Date.parse(after.booking.holdExpiresAt!) - Date.now()).toBe(24 * HOUR)
    // Bookings already holding places keep their deadline.
    expect(
      getDb().bookings.find((entry) => entry.reference === before.booking.reference)!.holdExpiresAt,
    ).toBe(before.booking.holdExpiresAt)

    const { booking: phoned } = await mockAdminApi.createBooking({ ...booking })
    expect(Date.parse(phoned.holdExpiresAt!) - Date.now()).toBe(24 * HOUR)
    expect(getDb().activity.some((entry) => entry.type === 'settings_updated')).toBe(true)
  })

  it('sends the payment message to the WhatsApp line in the settings', async () => {
    await signIn('admin')
    const input = current()
    input.contact.whatsapp.e164 = '+905321234567'
    await mockAdminApi.updateSettings(input)
    expect((await mockApi.getSettings()).contact.whatsapp.e164).toBe('+905321234567')
    const view = await mockApi.createBooking(booking)
    expect(view.instruction).toMatchObject({ type: 'whatsapp', phoneE164: '+905321234567' })
  })

  it('refuses invalid settings, payment methods that do not work yet and staff', async () => {
    await signIn('admin')
    await expect(mockAdminApi.updateSettings({ ...current(), holdHours: 1 })).rejects.toMatchObject(
      { code: 'validation', message: 'holdHours' },
    )
    await expect(
      mockAdminApi.updateSettings({
        ...current(),
        paymentMethods: { whatsapp: true, bankTransfer: false, online: true },
      }),
    ).rejects.toMatchObject({ code: 'validation', message: 'paymentMethods.online' })

    await signIn('staff')
    await expect(mockAdminApi.updateSettings(current())).rejects.toMatchObject({
      code: 'unauthorized',
    })
    await expect(mockAdminApi.listPanelUsers()).rejects.toMatchObject({ code: 'unauthorized' })
  })

  it('invites panel users and guards roles', async () => {
    await signIn('admin')
    const users = await mockAdminApi.invitePanelUser({
      fullName: 'Zeynep Kaya',
      email: 'Zeynep@Seyriharem.test',
      phone: '+905551112233',
      role: 'staff',
    })
    const invited = users.find((user) => user.email === 'zeynep@seyriharem.test')!
    expect(invited).toMatchObject({ role: 'staff', invited: true })
    await expect(mockApi.login('zeynep@seyriharem.test', '')).rejects.toMatchObject({
      code: 'invalid_credentials',
    })
    await expect(
      mockAdminApi.invitePanelUser({ ...invited, email: 'personel@seyriharem.test' }),
    ).rejects.toMatchObject({ code: 'email_taken' })

    // Nobody changes their own role; the last admin stays an admin.
    await expect(mockAdminApi.setPanelUserRole('u-admin', 'staff')).rejects.toMatchObject({
      code: 'forbidden',
      message: 'self',
    })
    const promoted = await mockAdminApi.setPanelUserRole(invited.id, 'admin')
    expect(promoted.filter((user) => user.role === 'admin')).toHaveLength(2)
    await mockAdminApi.setPanelUserRole(invited.id, 'staff')

    // Taking access away leaves a customer account that cannot open the panel.
    const remaining = await mockAdminApi.setPanelUserRole('u-staff', null)
    expect(remaining.some((user) => user.id === 'u-staff')).toBe(false)
    await signIn('staff')
    await expect(mockAdminApi.listBookings()).rejects.toMatchObject({ code: 'unauthorized' })
  })
})
