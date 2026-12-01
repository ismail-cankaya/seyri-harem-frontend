import type { PhotoKey } from '@/shared/config/photos'
import type { PackageTier } from '@/entities/tour'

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

export type SiteSettings = {
  announcement: string | null
  holdHours: number
  paymentMethods: { whatsapp: boolean; bankTransfer: boolean; online: boolean }
}
