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
    instagramHandle: '@seyriharem_turizm',
    /** TODO(client): the accounts below; links appear only once a value is set. */
    tiktok: null as string | null,
    youtube: null as string | null,
    facebook: null as string | null,
  },
  /** TODO(client): TÜRSAB licence number. Rendered as a placeholder while null. */
  tursabNumber: null as string | null,
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Kaynarca+Mah.+%C3%9C%C3%A7ta%C5%9F+Sk.+No%3A4%2FA+Pendik+%C4%B0stanbul',
} as const

export type SocialNetwork = 'instagram' | 'tiktok' | 'youtube' | 'facebook'

/** Social accounts that exist, in display order. */
export function socialLinks(): Array<{ network: SocialNetwork; url: string }> {
  const networks: SocialNetwork[] = ['instagram', 'tiktok', 'youtube', 'facebook']
  return networks.flatMap((network) => {
    const url = site.social[network]
    return url ? [{ network, url }] : []
  })
}

export function telHref(): string {
  return `tel:${site.phone.e164}`
}

/** wa.me link; the optional message is prefilled in the chat. */
export function whatsappHref(message?: string): string {
  return whatsappHrefTo(site.whatsapp.e164, message)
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
