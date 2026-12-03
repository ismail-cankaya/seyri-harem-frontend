import type { Hotel, ItineraryDay, Tour, TourExtra, TourRoom } from '@/entities/tour'
import type { PhotoKey } from '@/shared/config/photos'
import { fromMajor } from '@/shared/lib/money'

/**
 * Mock tours. Dates and prices of December 2026 and January 2027 follow the company's Instagram
 * posts (Nov 2026); everything else is sample data until the client sends the real programme.
 */

const INCLUDES = [
  'Türk Hava Yolları ile gidiş-dönüş uçak bileti',
  'Umre vizesi ve işlemleri',
  'Otel konaklaması (sabah kahvaltısı ve akşam yemeği dahil)',
  'Havalimanı ve şehirler arası transferler',
  'Rehber hoca eşliğinde ziyaret turları',
  'Sesli rehber sistemi',
  'İhram, seyahat çantası ve dua kitapçığı',
]

const EXCLUDES = ['Öğle yemekleri', 'Kişisel harcamalar', 'Kurban bedeli', 'Ek hizmetler']

const VISITS = [
  'Mescid-i Nebevi ve Ravza-i Mutahhara',
  'Kuba Mescidi',
  'Uhud Dağı ve Uhud Şehitliği',
  'Kıbleteyn Mescidi',
  'Hendek Savaşı alanı',
  'Arafat, Müzdelife ve Mina',
  'Sevr Dağı',
  'Nur Dağı ve Hira Mağarası',
  'Cin Mescidi',
]

const EXTRAS: TourExtra[] = [
  {
    id: 'taif',
    name: 'Taif turu',
    description: 'Rehber eşliğinde günübirlik Taif gezisi: Abbas Mescidi ve Vecc vadisi.',
    price: fromMajor(60),
    pricing: 'per_person',
  },
  {
    id: 'extra-night-madinah',
    name: 'Medine’de ekstra gece',
    description: 'Dönüş öncesi Medine’de bir gece daha, aynı otelde.',
    price: fromMajor(120),
    pricing: 'per_person',
  },
  {
    id: 'vip-transfer',
    name: 'VIP havalimanı transferi',
    description: 'İstanbul’da evinizden havalimanına ve dönüşte havalimanından evinize özel araç.',
    price: fromMajor(250),
    pricing: 'per_booking',
    maxQuantity: 1,
  },
  {
    id: 'insurance',
    name: 'Seyahat sağlık sigortası',
    description: 'Yolculuk süresince yurt dışı sağlık teminatı.',
    price: fromMajor(35),
    pricing: 'per_person',
  },
]

function itinerary(madinahNights: number, makkahNights: number): ItineraryDay[] {
  const days: ItineraryDay[] = [
    {
      day: 1,
      title: 'İstanbul’dan Medine’ye',
      description:
        'İstanbul Havalimanı’nda buluşma ve uçuş. Medine’ye varış, otele yerleşme ve Mescid-i Nebevi’de ilk namaz.',
    },
    {
      day: 2,
      title: 'Ravza ziyareti',
      description: 'Rehber hocamızla Ravza-i Mutahhara ve Cennetü’l-Baki ziyareti.',
    },
    {
      day: 3,
      title: 'Medine ziyaretleri',
      description: 'Kuba Mescidi, Uhud Şehitliği, Kıbleteyn Mescidi ve Hendek.',
    },
  ]
  const transferDay = madinahNights + 1
  days.push({
    day: transferDay,
    title: 'Mekke’ye geçiş ve umre',
    description:
      'Zülhuleyfe’de ihrama giriş, otobüsle Mekke’ye yolculuk. Rehber eşliğinde tavaf ve sa’y ile umrenin eda edilmesi.',
  })
  days.push({
    day: transferDay + 2,
    title: 'Mekke ziyaretleri',
    description: 'Arafat, Müzdelife, Mina, Sevr Dağı ve Nur Dağı ziyaretleri.',
  })
  days.push({
    day: madinahNights + makkahNights + 1,
    title: 'Veda tavafı ve dönüş',
    description: 'Veda tavafının ardından Cidde Havalimanı’na transfer ve İstanbul’a dönüş.',
  })
  return days
}

function room(
  id: string,
  roomType: TourRoom['roomType'],
  capacity: number,
  roomCount: number,
  prices: { private?: number; shared?: number; child: number; infant?: number },
  features: string[],
): TourRoom {
  return {
    id,
    roomType,
    capacity,
    roomCount,
    privatePrice: prices.private === undefined ? null : fromMajor(prices.private),
    sharedPrice: prices.shared === undefined ? null : fromMajor(prices.shared),
    childPrice: fromMajor(prices.child),
    infantPrice: fromMajor(prices.infant ?? 300),
    features,
  }
}

const STANDARD_FEATURES = ['Ayrı yataklar', 'Özel banyo', 'Kahvaltı ve akşam yemeği']

type TourInput = Omit<
  Tour,
  | 'currency'
  | 'depositRate'
  | 'installmentCount'
  | 'departureCity'
  | 'airline'
  | 'extras'
  | 'includes'
  | 'excludes'
  | 'visits'
  | 'itinerary'
> &
  Partial<Pick<Tour, 'extras' | 'includes' | 'itinerary'>>

function tour(input: TourInput): Tour {
  return {
    currency: 'USD',
    depositRate: 0.5,
    installmentCount: 3,
    departureCity: 'İstanbul',
    airline: 'Türk Hava Yolları',
    extras: EXTRAS,
    includes: INCLUDES,
    excludes: EXCLUDES,
    visits: VISITS,
    itinerary: itinerary(input.madinahNights, input.makkahNights),
    ...input,
  }
}

const MAKKAH = { lat: 21.4225, lng: 39.8262 }
const MADINAH = { lat: 24.4672, lng: 39.6111 }
const MAKKAH_AREA: PhotoKey[] = ['heroHaramAerial', 'stepChoose', 'trustKaabaNight']
const MADINAH_AREA: PhotoKey[] = ['heroNabawiCourtyard', 'vuslatNabawiNight', 'heroGreenDome']
const BASE_FEATURES = ['Kahvaltı ve akşam yemeği', 'Ücretsiz Wi-Fi', 'Asansör', 'Odada klima']

/** Example hotels: names and details are placeholders until the client confirms them. */
const SAMPLE_HOTELS = {
  economyMakkah: {
    id: 'hotel-makkah-4',
    name: 'Mekke 4★ otel (örnek)',
    city: 'makkah',
    stars: 4,
    distanceToHaramM: 650,
    walkMinutes: 9,
    nearestGate: 'Kral Abdülaziz Kapısı',
    features: BASE_FEATURES,
    photos: MAKKAH_AREA,
    location: MAKKAH,
    sample: true,
  },
  economyMadinah: {
    id: 'hotel-madinah-4',
    name: 'Medine 4★ otel (örnek)',
    city: 'madinah',
    stars: 4,
    distanceToHaramM: 300,
    walkMinutes: 4,
    nearestGate: 'Bâbüsselâm',
    features: BASE_FEATURES,
    photos: MADINAH_AREA,
    location: MADINAH,
    sample: true,
  },
  comfortMakkah: {
    id: 'hotel-makkah-5',
    name: 'Mekke 5★ otel (örnek)',
    city: 'makkah',
    stars: 5,
    distanceToHaramM: 350,
    walkMinutes: 5,
    nearestGate: 'Kral Fahd Kapısı',
    features: [...BASE_FEATURES, 'Açık büfe yemek'],
    photos: MAKKAH_AREA,
    location: MAKKAH,
    sample: true,
  },
  comfortMadinah: {
    id: 'hotel-madinah-5',
    name: 'Medine 5★ otel (örnek)',
    city: 'madinah',
    stars: 5,
    distanceToHaramM: 150,
    walkMinutes: 2,
    nearestGate: 'Bâbüsselâm',
    features: [...BASE_FEATURES, 'Açık büfe yemek'],
    photos: MADINAH_AREA,
    location: MADINAH,
    sample: true,
  },
  premiumMakkah: {
    id: 'hotel-makkah-5-front',
    name: 'Mekke Harem cepheli 5★ otel (örnek)',
    city: 'makkah',
    stars: 5,
    distanceToHaramM: 50,
    walkMinutes: 1,
    nearestGate: 'Kral Abdülaziz Kapısı',
    features: [...BASE_FEATURES, 'Açık büfe yemek', 'Harem manzaralı oda seçeneği'],
    photos: MAKKAH_AREA,
    location: MAKKAH,
    sample: true,
  },
  premiumMadinah: {
    id: 'hotel-madinah-5-front',
    name: 'Medine Harem cepheli 5★ otel (örnek)',
    city: 'madinah',
    stars: 5,
    distanceToHaramM: 80,
    walkMinutes: 1,
    nearestGate: 'Bâbüsselâm',
    features: [...BASE_FEATURES, 'Açık büfe yemek', 'Harem manzaralı oda seçeneği'],
    photos: MADINAH_AREA,
    location: MADINAH,
    sample: true,
  },
} satisfies Record<string, Hotel>

export const tours: Tour[] = [
  tour({
    id: 'tour-2026-11',
    slug: 'kasim-umresi-2026',
    title: 'Kasım Umresi',
    summary: 'Kasım ayının ilk yarısında 13 gecelik umre.',
    packageTier: 'economy',
    status: 'completed',
    startDate: '2026-11-02',
    endDate: '2026-11-15',
    madinahNights: 5,
    makkahNights: 8,
    seatCapacity: 45,
    roomMode: 'selectable',
    rooms: [
      room('quad', 'quad', 4, 10, { shared: 1250, private: 5200, child: 950 }, STANDARD_FEATURES),
    ],
    hotels: [SAMPLE_HOTELS.economyMadinah, SAMPLE_HOTELS.economyMakkah],
    highlights: [],
    photoCaption: 'Mescid-i Nebevi avlusu, gün batımı',
  }),
  tour({
    id: 'tour-2026-12',
    slug: 'aralik-umresi-2026',
    title: 'Aralık Umresi',
    summary: 'Yılın son umresi: 5 gece Medine, 9 gece Mekke.',
    packageTier: 'economy',
    status: 'published',
    startDate: '2026-12-14',
    endDate: '2026-12-28',
    madinahNights: 5,
    makkahNights: 9,
    seatCapacity: 45,
    roomMode: 'selectable',
    rooms: [
      room('quad', 'quad', 4, 9, { shared: 1300, private: 5400, child: 1000 }, STANDARD_FEATURES),
      room(
        'triple',
        'triple',
        3,
        3,
        { shared: 1450, private: 4500, child: 1100 },
        STANDARD_FEATURES,
      ),
      room('double', 'double', 2, 2, { private: 3200, child: 1200 }, [
        ...STANDARD_FEATURES,
        'Çift kişilik yatak seçeneği',
      ]),
    ],
    hotels: [SAMPLE_HOTELS.economyMadinah, SAMPLE_HOTELS.economyMakkah],
    highlights: ['Son kontenjanlar', '%50 peşinat, kalanı vade farksız 3 taksit'],
    photoCaption: 'Kabe ve Mescid-i Haram, gece çekimi',
  }),
  tour({
    id: 'tour-2026-12-ny',
    slug: 'yilbasi-umresi-2026',
    title: 'Yılbaşı Umresi',
    summary: 'Yılbaşı tatilinde kısa umre programı.',
    packageTier: 'comfort',
    status: 'published',
    startDate: '2026-12-24',
    endDate: '2027-01-04',
    madinahNights: 4,
    makkahNights: 7,
    seatCapacity: 30,
    roomMode: 'selectable',
    rooms: [
      room('quad', 'quad', 4, 6, { shared: 1500, private: 6200, child: 1150 }, STANDARD_FEATURES),
      room('double', 'double', 2, 3, { private: 3900, child: 1300 }, STANDARD_FEATURES),
    ],
    hotels: [SAMPLE_HOTELS.comfortMadinah, SAMPLE_HOTELS.comfortMakkah],
    highlights: [],
    photoCaption: 'Grup fotoğrafı, Uhud Dağı önünde',
  }),
  tour({
    id: 'tour-2027-01',
    slug: 'ocak-umresi-2027',
    title: 'Ocak Umresi',
    summary: '5–24 Ocak: 7 gece Medine, 12 gece Mekke. Kış aylarının en uzun programı.',
    packageTier: 'comfort',
    status: 'published',
    startDate: '2027-01-05',
    endDate: '2027-01-24',
    madinahNights: 7,
    makkahNights: 12,
    seatCapacity: 45,
    roomMode: 'selectable',
    rooms: [
      room('quad', 'quad', 4, 8, { shared: 1400, private: 5800, child: 1050 }, STANDARD_FEATURES),
      room(
        'triple',
        'triple',
        3,
        4,
        { shared: 1550, private: 4800, child: 1150 },
        STANDARD_FEATURES,
      ),
      room('double', 'double', 2, 4, { private: 3600, child: 1300 }, [
        ...STANDARD_FEATURES,
        'Çift kişilik yatak seçeneği',
      ]),
    ],
    hotels: [SAMPLE_HOTELS.comfortMadinah, SAMPLE_HOTELS.comfortMakkah],
    highlights: ['19 gecelik uzun program', '%50 peşinat, kalanı vade farksız 3 taksit'],
    photoCaption: 'Mescid-i Haram, Safa tepesinden sa’y alanı',
  }),
  tour({
    id: 'tour-2027-02',
    slug: 'subat-umresi-2027',
    title: 'Şubat Umresi',
    summary: 'Ramazan öncesi 11 gecelik program.',
    packageTier: 'comfort',
    status: 'published',
    startDate: '2027-01-27',
    endDate: '2027-02-07',
    madinahNights: 4,
    makkahNights: 7,
    seatCapacity: 45,
    roomMode: 'selectable',
    rooms: [
      room('quad', 'quad', 4, 8, { shared: 1350, private: 5600, child: 1000 }, STANDARD_FEATURES),
      room(
        'triple',
        'triple',
        3,
        4,
        { shared: 1500, private: 4650, child: 1100 },
        STANDARD_FEATURES,
      ),
      room('double', 'double', 2, 4, { private: 3500, child: 1250 }, STANDARD_FEATURES),
    ],
    hotels: [SAMPLE_HOTELS.comfortMadinah, SAMPLE_HOTELS.comfortMakkah],
    highlights: [],
    photoCaption: 'Kuba Mescidi, sabah',
  }),
  tour({
    id: 'tour-2027-03-eco',
    slug: 'ramazan-umresi-2027',
    title: 'Ramazan Umresi',
    summary: 'Ramazan’ın son on gününü Mekke’de geçirin; Kadir Gecesi Harem’de.',
    packageTier: 'economy',
    status: 'published',
    startDate: '2027-02-26',
    endDate: '2027-03-11',
    madinahNights: 4,
    makkahNights: 9,
    seatCapacity: 45,
    roomMode: 'selectable',
    rooms: [
      room('quad', 'quad', 4, 10, { shared: 1650, private: 6800, child: 1250 }, STANDARD_FEATURES),
      room(
        'triple',
        'triple',
        3,
        3,
        { shared: 1800, private: 5550, child: 1350 },
        STANDARD_FEATURES,
      ),
    ],
    hotels: [SAMPLE_HOTELS.economyMadinah, SAMPLE_HOTELS.economyMakkah],
    highlights: ['Ramazan’ın son on günü', 'İftar ve sahur dahil'],
    photoCaption: 'Mescid-i Haram’da iftar sofrası',
  }),
  tour({
    id: 'tour-2027-03-premium',
    slug: 'ramazan-premium-umresi-2027',
    title: 'Ramazan Premium Umresi',
    summary: 'Aynı tarihlerde Harem cepheli otellerde, iki kişilik odalarda Ramazan umresi.',
    packageTier: 'premium',
    status: 'published',
    startDate: '2027-02-26',
    endDate: '2027-03-11',
    madinahNights: 4,
    makkahNights: 9,
    seatCapacity: 24,
    roomMode: 'fixed',
    rooms: [
      room('premium-double', 'double', 2, 12, { shared: 3400, child: 2600, infant: 400 }, [
        'Harem manzarası',
        'Çift kişilik yatak seçeneği',
        'Kahvaltı, iftar ve sahur',
      ]),
    ],
    hotels: [SAMPLE_HOTELS.premiumMadinah, SAMPLE_HOTELS.premiumMakkah],
    highlights: ['Harem’e 50 metre', 'İki kişilik özel oda', 'İftar ve sahur dahil'],
    photoCaption: 'Otel odasından Kabe manzarası',
  }),
]
