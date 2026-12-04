import { defaultContact, site, socialLinks, type SiteContact } from '@/shared/config/site'
import { href, type RouteKey, type RouteParams } from '@/shared/routing'

/** schema.org TravelAgency for the whole site (rendered on the home page). */
export function travelAgencyJsonLd(contact: SiteContact = defaultContact) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: site.legalName,
    url: site.url,
    logo: {
      '@type': 'ImageObject',
      url: `${site.url}/brand/logo.png`,
    },
    image: `${site.url}/og/default.jpg`,
    telephone: contact.phone.e164,
    email: contact.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: contact.address.street,
      addressLocality: contact.address.district,
      addressRegion: contact.address.city,
      addressCountry: site.address.country,
    },
    openingHours: `Mo-Su ${contact.hours.opens}-${contact.hours.closes}`,
    sameAs: socialLinks(contact).map((link) => link.url),
  }
}

/** Breadcrumb trail; `url` is absolute. The last item is the current page. */
export function breadcrumbJsonLd(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

/** A visible breadcrumb trail as schema items; the last crumb is the page at `currentPath`. */
export function crumbsToSchema(
  items: Array<{ label: string; to?: RouteKey; params?: RouteParams }>,
  currentPath: string,
) {
  return items.map((crumb, index) => ({
    name: crumb.label,
    url: `${site.url}${index === items.length - 1 || !crumb.to ? currentPath : href(crumb.to, crumb.params)}`,
  }))
}

/** A guide article in Bilgi Merkezi. */
export function articleJsonLd(article: {
  headline: string
  description: string
  url: string
  section: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.headline,
    description: article.description,
    articleSection: article.section,
    inLanguage: 'tr-TR',
    mainEntityOfPage: article.url,
    image: `${site.url}/og/default.jpg`,
    author: { '@type': 'Organization', name: site.legalName, url: site.url },
    publisher: {
      '@type': 'Organization',
      name: site.legalName,
      logo: { '@type': 'ImageObject', url: `${site.url}/brand/logo.png` },
    },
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
