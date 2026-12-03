import type { PhotoKey } from '@/shared/config/photos'
import type { PackageTier } from '@/entities/tour'
import type { RouteKey } from '@/shared/routing'

export type FaqCategory = 'general' | 'payment' | 'travel' | 'documents' | 'campaign'

export type Faq = {
  id: string
  category: FaqCategory
  question: string
  answer: string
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

export type TeamMember = {
  name: string
  role: string
  bio: string
}

/** Campaign strip above the header, edited in the admin panel. */
export type Announcement = {
  /** Changes with every new campaign so a dismissed strip shows again for the next one. */
  id: string
  text: string
  link?: { label: string; to: RouteKey; hash?: string }
}

export type SiteSettings = {
  announcement: Announcement | null
  holdHours: number
  paymentMethods: { whatsapp: boolean; bankTransfer: boolean; online: boolean }
}
