import { site } from '@/shared/config/site'

/** schema.org TravelAgency for the whole site (rendered on the home page). */
export function travelAgencyJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: site.legalName,
    url: site.url,
    logo: `${site.url}/brand/logo.png`,
    telephone: site.phone.e164,
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.district,
      addressRegion: site.address.city,
      addressCountry: site.address.country,
    },
    openingHours: `Mo-Su ${site.hours.opens}-${site.hours.closes}`,
    sameAs: [site.social.instagram],
  }
}

export function faqPageJsonLd(items: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

export function touristTripJsonLd(trip: {
  name: string
  description: string
  url: string
  startDate: string
  endDate: string
  lowPrice: number | null
  currency: string
  soldOut: boolean
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: trip.name,
    description: trip.description,
    url: trip.url,
    touristType: 'Umre',
    itinerary: {
      '@type': 'ItemList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, item: { '@type': 'City', name: 'Medine' } },
        { '@type': 'ListItem', position: 2, item: { '@type': 'City', name: 'Mekke' } },
      ],
    },
    provider: { '@type': 'TravelAgency', name: site.legalName, url: site.url },
    offers:
      trip.lowPrice === null
        ? undefined
        : {
            '@type': 'Offer',
            price: (trip.lowPrice / 100).toFixed(2),
            priceCurrency: trip.currency,
            availability: trip.soldOut
              ? 'https://schema.org/SoldOut'
              : 'https://schema.org/InStock',
            validThrough: trip.startDate,
            url: trip.url,
          },
    subjectOf: {
      '@type': 'Event',
      startDate: trip.startDate,
      endDate: trip.endDate,
      name: trip.name,
    },
  }
}
