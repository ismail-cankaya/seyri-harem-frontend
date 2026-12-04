import type { Passenger } from '@/entities/passenger'
import { ApiError, type CreateBookingInput } from '../client'
import { mockApi } from './adapter'
import { MOCK_DB_STORAGE_KEY, resetMockDb } from './db'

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

function bookingInput(overrides: Partial<CreateBookingInput> = {}): CreateBookingInput {
  return {
    tourId: 'tour-2027-01',
    rooms: [{ kind: 'private', roomId: 'double', adults: 2, children: 0, infants: 0 }],
    extras: [{ extraId: 'taif', quantity: 2 }],
    passengers: [passenger, { ...passenger, firstName: 'Mehmet', gender: 'male' }],
    contact: { fullName: 'Ayşe Yılmaz', phone: '0532 111 22 33', email: 'ayse@example.test' },
    ...overrides,
  }
}

async function expectApiError(promise: Promise<unknown>, code: string) {
  await expect(promise).rejects.toBeInstanceOf(ApiError)
  await expect(promise).rejects.toMatchObject({ code })
}

describe('mock api', () => {
  beforeEach(() => resetMockDb())

  it('lists tours with availability from the seed bookings', async () => {
    const tours = await mockApi.listTours()
    const december = tours.find((tour) => tour.slug === 'aralik-umresi-2026')!
    const newYear = tours.find((tour) => tour.slug === 'yilbasi-umresi-2026')!
    expect(december.availability.status).toBe('limited')
    expect(newYear.availability.status).toBe('full')
    expect(tours.every((tour) => !tour.availability.overbooked)).toBe(true)
  })

  it('creates a booking that lowers availability and carries a whatsapp instruction', async () => {
    const before = (await mockApi.getTour('ocak-umresi-2027')).availability.remaining
    const view = await mockApi.createBooking(bookingInput())
    const after = (await mockApi.getTour('ocak-umresi-2027')).availability.remaining

    expect(view.booking.reference).toMatch(/^SH-/)
    expect(view.booking.status).toBe('pending_payment')
    expect(view.price.total).toBe(360000 + 2 * 6000)
    expect(after).toBe(before - 2)
    expect(view.instruction.type).toBe('whatsapp')
    if (view.instruction.type === 'whatsapp') {
      expect(view.instruction.message).toContain(view.booking.reference)
      expect(view.instruction.message).toContain('Ocak Umresi')
    }
    await expect(mockApi.getConfirmation(view.booking.reference)).resolves.toBeTruthy()
  })

  it('refuses full, past and invalid selections', async () => {
    await expectApiError(
      mockApi.createBooking(
        bookingInput({
          tourId: 'tour-2026-12-ny',
          rooms: [{ kind: 'private', roomId: 'double', adults: 2, children: 0, infants: 0 }],
        }),
      ),
      'unavailable',
    )
    await expectApiError(
      mockApi.createBooking(bookingInput({ tourId: 'tour-2026-11' })),
      'unavailable',
    )
    await expectApiError(
      mockApi.createBooking(
        bookingInput({
          rooms: [{ kind: 'private', roomId: 'double', adults: 3, children: 0, infants: 0 }],
        }),
      ),
      'validation',
    )
  })

  it('looks bookings up by reference and any spelling of the phone number', async () => {
    const { booking } = await mockApi.createBooking(bookingInput())
    await expect(
      mockApi.lookupBooking(booking.reference.toLowerCase(), '+90 532 111 2233'),
    ).resolves.toMatchObject({
      booking: { reference: booking.reference },
    })
    await expectApiError(mockApi.lookupBooking(booking.reference, '0532 999 99 99'), 'not_found')
  })

  it('signs demo users in and keeps e-mails unique', async () => {
    await expectApiError(mockApi.login('demo@seyriharem.test', 'yanlis'), 'invalid_credentials')
    await expect(mockApi.login('demo@seyriharem.test', 'Umre2027!')).resolves.toMatchObject({
      role: 'customer',
    })
    await expectApiError(
      mockApi.register({
        fullName: 'X',
        email: 'demo@seyriharem.test',
        phone: '+905550000009',
        password: 'Parola123!',
      }),
      'email_taken',
    )
  })

  it('creates an account during booking and lists the booking under it', async () => {
    const view = await mockApi.createBooking(
      bookingInput({ createAccount: { password: 'Parola123!' } }),
    )
    const session = await mockApi.getSession()
    expect(session?.email).toBe('ayse@example.test')
    const mine = await mockApi.listMyBookings()
    expect(mine.map((item) => item.booking.reference)).toEqual([view.booking.reference])
  })
})

describe('mock tour fixtures', () => {
  it('never price a private room below the same beds sold one by one', async () => {
    for (const tour of await mockApi.listTours()) {
      for (const room of tour.rooms) {
        if (room.privatePrice !== null && room.sharedPrice !== null) {
          expect(room.privatePrice).toBeGreaterThanOrEqual(room.sharedPrice * room.capacity)
        }
      }
    }
  })
})

describe('mock leads', () => {
  it('stores a request as new with a short number', async () => {
    const lead = await mockApi.createLead({
      kind: 'callback',
      fullName: 'Ayşe Yılmaz',
      phone: '+905321112233',
      preferredTime: 'evening',
      consent: true,
    })
    expect(lead.number).toMatch(/^T-[A-Z2-9]{6}$/)
    expect(lead).toMatchObject({ status: 'new', source: 'web', kind: 'callback' })
    const stored = JSON.parse(window.localStorage.getItem(MOCK_DB_STORAGE_KEY)!) as {
      leads: Array<{ number: string }>
    }
    expect(stored.leads.map((item) => item.number)).toEqual([lead.number])
  })
})
