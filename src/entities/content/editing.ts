import type { Announcement, Faq, FaqCategory, Guide, Testimonial } from './model'

/**
 * What staff send when they edit the site's content in the panel. Ids, slugs of saved guides,
 * reading times and announcement ids are the server's; the site reads the result through the
 * same visitor endpoints it always uses.
 */
export type FaqInput = Omit<Faq, 'id'>
/** `slug` is chosen once, when the guide is created; links to a published guide never break. */
export type GuideInput = Omit<Guide, 'readingMinutes' | 'slug'> & { slug?: string }
export type TestimonialInput = Omit<Testimonial, 'id'>
export type AnnouncementInput = Omit<Announcement, 'id'>

/** The longest campaign strip that still fits on one line at 1440 px. */
export const ANNOUNCEMENT_MAX = 140

const WORDS_PER_MINUTE = 200

/** Reading time shown on guide cards: about 200 words a minute, at least one. */
export function readingMinutes(body: string[]): number {
  const words = body.join(' ').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}

/** Paragraphs as typed in one text box: separated by an empty line. */
export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean)
}

export const joinParagraphs = (body: string[]) => body.join('\n\n')

/**
 * Moves a question one place up or down among the questions of its own category; the FAQ page
 * lists each category in this order.
 */
export function moveFaq(faqs: Faq[], id: string, direction: 'up' | 'down'): Faq[] {
  const index = faqs.findIndex((faq) => faq.id === id)
  const faq = faqs[index]
  if (!faq) return faqs
  const sameCategory = (candidate: Faq) => candidate.category === faq.category
  const step = direction === 'up' ? -1 : 1
  let other = index + step
  while (other >= 0 && other < faqs.length && !sameCategory(faqs[other]!)) other += step
  if (other < 0 || other >= faqs.length) return faqs
  const next = [...faqs]
  next[index] = faqs[other]!
  next[other] = faq
  return next
}

/** Category order on the FAQ page. */
export const FAQ_CATEGORIES: FaqCategory[] = [
  'general',
  'payment',
  'travel',
  'documents',
  'campaign',
]
