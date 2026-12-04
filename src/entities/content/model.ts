import type { PhotoKey } from '@/shared/config/photos'
import type { SiteContact } from '@/shared/config/site'
import type { PackageTier } from '@/entities/tour'
import type { RouteKey } from '@/shared/routing'

export type FaqCategory = 'general' | 'payment' | 'travel' | 'documents' | 'campaign'

export type Faq = {
  id: string
  category: FaqCategory
  question: string
  answer: string
  /** Also shown on every tour page (general questions people ask before booking). */
  onTours?: boolean
  /** Shown on tour pages of these packages only (and on the FAQ page). */
  packageTiers?: PackageTier[]
}

export type GuideCategory = 'hac' | 'umre' | 'ihram'

export type Guide = {
  slug: string
  category: GuideCategory
  title: string
  summary: string
  /** Paragraphs of the article body. */
  body: string[]
  readingMinutes: number
}

export type Testimonial = {
  id: string
  name: string
  city: string
  tourTitle: string
  /** Package of the trip the guest went on; tour pages show stories of the same package first. */
  packageTier: PackageTier | null
  quote: string
  /** Photo beside the story; representative until the guest shares their own. */
  photo: PhotoKey
  /** True until the client supplies real, consented reviews (docs/design/principles.md). */
  placeholder: boolean
}

export type PackageInfo = {
  tier: PackageTier
  name: string
  summary: string
  /** Comparison rows, in the same order for every package. */
  rows: Array<{ label: string; value: string }>
  recommended: boolean
}

/** A gallery album; representative photos until the client's own group photos arrive. */
export type GalleryAlbum = {
  slug: string
  title: string
  summary: string
  photos: PhotoKey[]
  representative: boolean
}

export type TeamRole = 'hoca' | 'groupLeader' | 'localGuide'

export type TeamMember = {
  slug: string
  name: string
  role: TeamRole
  bio: string
  /** Languages spoken with guests, e.g. Türkçe, Arapça. */
  languages: string[]
  /** Umrah groups led so far; null until the client confirms the number. */
  groupsLed: number | null
  /** Portrait from the client's archive; a toned placeholder until it arrives. */
  photo?: PhotoKey
  /** True until the client sends the real name, photo and bio (docs/design/principles.md). */
  placeholder: boolean
}

/** Campaign strip above the header, edited in the admin panel. */
export type Announcement = {
  /** Changes with every new campaign so a dismissed strip shows again for the next one. */
  id: string
  text: string
  link?: { label: string; to: RouteKey; hash?: string }
}

export type PaymentMethods = { whatsapp: boolean; bankTransfer: boolean; online: boolean }

/** Site-wide settings, edited in the panel (ADR-0004) and read by every page. */
export type SiteSettings = {
  announcement: Announcement | null
  /** Hours a new unpaid booking keeps its places (ADR-0003). */
  holdHours: number
  /** Payment ways the booking flow offers; only WhatsApp works until the gateways land. */
  paymentMethods: PaymentMethods
  contact: SiteContact
}
