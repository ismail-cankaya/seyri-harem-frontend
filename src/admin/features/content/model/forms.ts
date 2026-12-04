import { z } from 'zod'
import {
  ANNOUNCEMENT_MAX,
  joinParagraphs,
  splitParagraphs,
  type Announcement,
  type AnnouncementInput,
  type Faq,
  type FaqCategory,
  type FaqInput,
  type Guide,
  type GuideCategory,
  type GuideInput,
  type Testimonial,
  type TestimonialInput,
} from '@/entities/content'
import type { PackageTier } from '@/entities/tour'
import type { PhotoKey } from '@/shared/config/photos'
import { SLUG_PATTERN } from '@/shared/lib/slug'
import type { RouteKey } from '@/shared/routing'

/** Error messages are keys of the `adminContent` namespace. */
const text = (max?: number) => {
  const base = z.string().trim().min(1, 'required')
  return max ? base.max(max, 'tooLong') : base
}

export const PACKAGE_TIERS: PackageTier[] = ['economy', 'comfort', 'premium']
export const GUIDE_CATEGORIES: GuideCategory[] = ['umre', 'hac', 'ihram']

// FAQ

export const faqSchema = z.object({
  category: z.enum(['general', 'payment', 'travel', 'documents', 'campaign']),
  question: text(200),
  answer: text(2000),
  onTours: z.boolean(),
  packageTiers: z.array(z.enum(['economy', 'comfort', 'premium'])),
})

export type FaqFormValues = z.input<typeof faqSchema>

export function faqValues(faq: Faq | null, category: FaqCategory = 'general'): FaqFormValues {
  return {
    category: faq?.category ?? category,
    question: faq?.question ?? '',
    answer: faq?.answer ?? '',
    onTours: faq?.onTours ?? false,
    packageTiers: faq?.packageTiers ?? [],
  }
}

export function faqInput(values: z.output<typeof faqSchema>): FaqInput {
  return {
    category: values.category,
    question: values.question,
    answer: values.answer,
    ...(values.onTours ? { onTours: true } : {}),
    ...(values.packageTiers.length ? { packageTiers: values.packageTiers } : {}),
  }
}

// Guides

export const guideSchema = z.object({
  title: text(120),
  category: z.enum(['hac', 'umre', 'ihram']),
  slug: z.string().trim().regex(SLUG_PATTERN, 'guides.fields.slugInvalid'),
  summary: text(300),
  body: text(),
})

export type GuideFormValues = z.input<typeof guideSchema>

export function guideValues(guide: Guide | null): GuideFormValues {
  return {
    title: guide?.title ?? '',
    category: guide?.category ?? 'umre',
    slug: guide?.slug ?? '',
    summary: guide?.summary ?? '',
    body: guide ? joinParagraphs(guide.body) : '',
  }
}

export function guideInput(values: z.output<typeof guideSchema>): GuideInput {
  return {
    title: values.title,
    category: values.category,
    slug: values.slug,
    summary: values.summary,
    body: splitParagraphs(values.body),
  }
}

// Testimonials

export const testimonialSchema = z.object({
  name: text(60),
  city: text(60),
  tourTitle: text(120),
  packageTier: z.enum(['', 'economy', 'comfort', 'premium']),
  quote: text(600),
  photo: z.string().min(1, 'required'),
  placeholder: z.boolean(),
})

export type TestimonialFormValues = z.input<typeof testimonialSchema>

export function testimonialValues(
  testimonial: Testimonial | null,
  photo: PhotoKey,
): TestimonialFormValues {
  return {
    name: testimonial?.name ?? '',
    city: testimonial?.city ?? '',
    tourTitle: testimonial?.tourTitle ?? '',
    packageTier: testimonial?.packageTier ?? '',
    quote: testimonial?.quote ?? '',
    photo: testimonial?.photo ?? photo,
    // A new story stays marked until the guest's consent is on file.
    placeholder: testimonial?.placeholder ?? true,
  }
}

export function testimonialInput(values: z.output<typeof testimonialSchema>): TestimonialInput {
  return {
    name: values.name,
    city: values.city,
    tourTitle: values.tourTitle,
    packageTier: values.packageTier || null,
    quote: values.quote,
    photo: values.photo as PhotoKey,
    placeholder: values.placeholder,
  }
}

// Announcement

/** Pages a campaign strip may link to; the hash is the section anchor on the Turkish site. */
export const ANNOUNCEMENT_TARGETS = {
  faqCampaign: { to: 'faq', hash: 'kampanya' },
  faq: { to: 'faq' },
  tours: { to: 'tours' },
  packages: { to: 'packages' },
  groupRequest: { to: 'groupRequest' },
  contact: { to: 'contact' },
} satisfies Record<string, { to: RouteKey; hash?: string }>

export type AnnouncementTarget = keyof typeof ANNOUNCEMENT_TARGETS
export const TARGET_KEYS = Object.keys(ANNOUNCEMENT_TARGETS) as AnnouncementTarget[]

export const announcementSchema = z
  .object({
    text: text(ANNOUNCEMENT_MAX),
    target: z.enum(['', ...TARGET_KEYS]),
    linkLabel: z.string().trim().max(40, 'tooLong'),
  })
  .superRefine((values, context) => {
    if (values.target && !values.linkLabel) {
      context.addIssue({ code: 'custom', path: ['linkLabel'], message: 'required' })
    }
  })

export type AnnouncementFormValues = z.input<typeof announcementSchema>

function targetOf(link: Announcement['link']): AnnouncementTarget | '' {
  if (!link) return ''
  return (
    TARGET_KEYS.find((key) => {
      const target: { to: RouteKey; hash?: string } = ANNOUNCEMENT_TARGETS[key]
      return target.to === link.to && target.hash === link.hash
    }) ?? ''
  )
}

export function announcementValues(announcement: Announcement | null): AnnouncementFormValues {
  return {
    text: announcement?.text ?? '',
    target: targetOf(announcement?.link),
    linkLabel: announcement?.link?.label ?? '',
  }
}

export function announcementInput(values: z.output<typeof announcementSchema>): AnnouncementInput {
  if (!values.target) return { text: values.text }
  return {
    text: values.text,
    link: { label: values.linkLabel, ...ANNOUNCEMENT_TARGETS[values.target] },
  }
}
