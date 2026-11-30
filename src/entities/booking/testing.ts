import type { Tour, TourRoom } from '@/entities/tour'
import type { BookingStatus, RoomAllocation } from './model'

/** Minimal tour factory for unit tests of the pure booking rules. */
export function makeTour(overrides: Partial<Tour> = {}, rooms?: Partial<TourRoom>[]): Tour {
  const defaultRooms: TourRoom[] = [
    {
      id: 'quad',
      roomType: 'quad',
      capacity: 4,
      roomCount: 2,
      privatePrice: 520000,
      sharedPrice: 130000,
      childPrice: 100000,
      infantPrice: 30000,
      features: [],
    },
    {
      id: 'double',
      roomType: 'double',
      capacity: 2,
      roomCount: 1,
      privatePrice: 340000,
      sharedPrice: null,
      childPrice: 120000,
      infantPrice: 30000,
      features: [],
    },
  ]
  return {
    id: 't1',
    slug: 'ocak-umresi-2027',
    title: 'Ocak Umresi',
    summary: '',
    packageTier: 'comfort',
    status: 'published',
    startDate: '2027-01-05',
    endDate: '2027-01-24',
    makkahNights: 11,
    madinahNights: 7,
    departureCity: 'İstanbul',
    airline: 'Türk Hava Yolları',
    seatCapacity: 40,
    currency: 'USD',
    depositRate: 0.5,
    installmentCount: 3,
    roomMode: 'selectable',
    rooms: rooms ? rooms.map((room, i) => ({ ...defaultRooms[i % 2], ...room })) : defaultRooms,
    extras: [
      { id: 'taif', name: 'Taif turu', description: '', price: 6000, pricing: 'per_person' },
      { id: 'vip', name: 'VIP transfer', description: '', price: 25000, pricing: 'per_booking' },
    ],
    hotels: [],
    includes: [],
    excludes: [],
    highlights: [],
    visits: [],
    itinerary: [],
    photoCaption: '',
    ...overrides,
  }
}

export function booked(rooms: RoomAllocation[], status: BookingStatus = 'pending_payment') {
  return { status, rooms }
}
