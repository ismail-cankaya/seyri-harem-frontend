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
  },
  /** TODO(client): TÜRSAB licence number. Rendered as a placeholder while null. */
  tursabNumber: null as string | null,
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Kaynarca+Mah.+%C3%9C%C3%A7ta%C5%9F+Sk.+No%3A4%2FA+Pendik+%C4%B0stanbul',
} as const

export function telHref(): string {
  return `tel:${site.phone.e164}`
}

/** wa.me link; the optional message is prefilled in the chat. */
export function whatsappHref(message?: string): string {
  const number = site.whatsapp.e164.replace(/\D/g, '')
  return message
    ? `https://wa.me/${number}?text=${encodeURIComponent(message)}`
    : `https://wa.me/${number}`
}
