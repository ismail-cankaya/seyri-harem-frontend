import {
  getAvailability,
  isActiveBooking,
  priceBooking,
  statusForPaidAmount,
} from '@/entities/booking'
import { pastTours } from './pastTours'
import { generateSeed } from './seed'
import { tours as fixtures } from './tours'

const tours = [...pastTours, ...fixtures]
const now = new Date('2026-11-30T09:00:00Z')

describe('admin seed', () => {
  const seed = generateSeed(tours, now)

  it('is the same on every load for the same moment', () => {
    expect(generateSeed(tours, now)).toEqual(seed)
  })

  it('has a realistic volume of bookings and passengers', () => {
    const passengers = seed.bookings.reduce((sum, b) => sum + b.passengers.length, 0)
    expect(seed.bookings.length).toBeGreaterThanOrEqual(150)
    expect(passengers).toBeGreaterThanOrEqual(350)
    expect(seed.members.length).toBeGreaterThan(10)
    expect(seed.activity.length).toBeGreaterThan(seed.bookings.length)
  })

  it('keeps every tour within its seats and rooms', () => {
    for (const tour of tours) {
      const own = seed.bookings.filter((b) => b.tourId === tour.id)
      expect(getAvailability(tour, own).overbooked).toBe(false)
    }
  })

  it('records payments that add up to each paid amount and match the status', () => {
    for (const booking of seed.bookings) {
      const tour = tours.find((t) => t.id === booking.tourId)!
      const received = seed.payments
        .filter((p) => p.bookingReference === booking.reference)
        .reduce((sum, p) => sum + p.amount, 0)
      expect(received).toBe(booking.paid)
      expect(booking.total).toBe(priceBooking(tour, booking.rooms, booking.extras).total)
      if (isActiveBooking(booking) && booking.status !== 'completed') {
        const { deposit } = priceBooking(tour, booking.rooms, booking.extras)
        expect(booking.status).toBe(statusForPaidAmount(booking.paid, booking.total, deposit))
      }
      for (const payment of seed.payments.filter((p) => p.bookingReference === booking.reference)) {
        expect(payment.paidAt <= '2026-11-30').toBe(true)
      }
    }
  })

  it('gives every booking one passenger per guest, sleeping in their own allocation', () => {
    for (const booking of seed.bookings) {
      const guests = booking.rooms.reduce(
        (sum, room) =>
          sum + (room.kind === 'shared' ? room.adults : room.adults + room.children + room.infants),
        0,
      )
      expect(booking.passengers).toHaveLength(guests)
      for (const passenger of booking.passengers) {
        const room = booking.rooms[passenger.allocationIndex]
        if (room.kind === 'shared') expect(passenger.gender).toBe(room.gender)
      }
    }
  })

  it('keeps pending holds in the future and completed tours completed', () => {
    for (const booking of seed.bookings) {
      if (booking.status === 'pending_payment') {
        expect(booking.holdExpiresAt! > now.toISOString()).toBe(true)
      }
      const tour = tours.find((t) => t.id === booking.tourId)!
      if (tour.status === 'completed' && isActiveBooking(booking)) {
        expect(booking.status).toBe('completed')
      }
    }
  })
})
