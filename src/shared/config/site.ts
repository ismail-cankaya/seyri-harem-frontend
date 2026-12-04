/**
 * Company contact details: the single place they are defined (frontend CLAUDE.md).
 * Source: seyriharemturizm.com/iletisim (Nov 2026). Values marked TODO await the client.
 */
export const site = {
  legalName: 'Seyr-i Harem Turizm',
  url: 'https://seyriharemturizm.com',
  phone: {
    display: '0505 769 07 51',
    e164: '+905057690751',
  },
  /** TODO(client): confirm the WhatsApp line is the same as the phone line. */
  whatsapp: {
    e164: '+905057690751',
  },
  email: 'seyriharem@gmail.com',
  address: {
    street: 'Kaynarca Mah. Üçtaş Sk. H. Koçer Apt. No:4/A',
    district: 'Pendik',
    city: 'İstanbul',
    country: 'TR',
  },
  hours: { opens: '08:30', closes: '23:30' },
  social: {
    instagram: 'https://www.instagram.com/seyriharem_turizm/',
    /** TODO(client): the accounts below; links appear only once a value is set. */
    tiktok: null as string | null,
    youtube: null as string | null,
    facebook: null as string | null,
  },
  /** TODO(client): TÜRSAB licence number. Rendered as a placeholder while null. */
  tursabNumber: null as string | null,
} as const

/**
 * The contact details staff can change in the panel (ADR-0004 settings). `site` holds the
 * defaults; at runtime the site reads the saved values through `useSiteContact()` and builds
 * every `tel:` and `wa.me` link with the helpers below.
 */
export type SiteContact = {
  phone: { display: string; e164: string }
  whatsapp: { e164: string }
  email: string
  address: { street: string; district: string; city: string }
  hours: { opens: string; closes: string }
  social: Record<SocialNetwork, string | null>
  tursabNumber: string | null
}

export const defaultContact: SiteContact = {
  phone: { ...site.phone },
  whatsapp: { ...site.whatsapp },
  email: site.email,
  address: {
    street: site.address.street,
    district: site.address.district,
    city: site.address.city,
  },
  hours: { ...site.hours },
  social: {
    instagram: site.social.instagram,
    tiktok: site.social.tiktok,
    youtube: site.social.youtube,
    facebook: site.social.facebook,
  },
  tursabNumber: site.tursabNumber,
}

export type SocialNetwork = 'instagram' | 'tiktok' | 'youtube' | 'facebook'

/** Social accounts that exist, in display order. */
export function socialLinks(
  contact: Pick<SiteContact, 'social'> = defaultContact,
): Array<{ network: SocialNetwork; url: string }> {
  const networks: SocialNetwork[] = ['instagram', 'tiktok', 'youtube', 'facebook']
  return networks.flatMap((network) => {
    const url = contact.social[network]
    return url ? [{ network, url }] : []
  })
}

/** "@account" from a profile link such as https://www.instagram.com/account/. */
export function socialHandle(url: string | null): string {
  if (!url) return ''
  const path = url.replace(/^https?:\/\/[^/]+/, '').replace(/^\/+|\/+$/g, '')
  return path ? `@${path.split('/')[0]}` : ''
}

/** Google Maps search for the office address. */
export function mapsHref(contact: Pick<SiteContact, 'address'> = defaultContact): string {
  const { street, district, city } = contact.address
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${street} ${district} ${city}`,
  )}`
}

export function telHref(contact: Pick<SiteContact, 'phone'> = defaultContact): string {
  return `tel:${contact.phone.e164}`
}

/** wa.me link; the optional message is prefilled in the chat. */
export function whatsappHref(
  message?: string,
  contact: Pick<SiteContact, 'whatsapp'> = defaultContact,
): string {
  return whatsappHrefTo(contact.whatsapp.e164, message)
}

/** wa.me link that opens a chat with someone else (the panel writing to a customer). */
export function whatsappHrefTo(phoneE164: string, message?: string): string {
  const number = phoneE164.replace(/\D/g, '')
  return message
    ? `https://wa.me/${number}?text=${encodeURIComponent(message)}`
    : `https://wa.me/${number}`
}

/** tel: link to someone else's number (the panel calling a customer). */
export function telHrefTo(phoneE164: string): string {
  return `tel:${phoneE164}`
}
