import type { Faq, Testimonial } from '@/entities/content'
import type { PackageTier } from '@/entities/tour'

/** Questions of this package first, then the general ones every tour page answers. */
export function faqsForTour(faqs: Faq[], tier: PackageTier, limit = 6): Faq[] {
  const specific = faqs.filter((faq) => faq.packageTiers?.includes(tier))
  const general = faqs.filter((faq) => faq.onTours && !faq.packageTiers)
  return [...specific, ...general].slice(0, limit)
}

/** Stories from guests of the same package first, topped up with others. */
export function testimonialsForTour(
  items: Testimonial[],
  tier: PackageTier,
  limit = 3,
): Testimonial[] {
  const same = items.filter((item) => item.packageTier === tier)
  const rest = items.filter((item) => item.packageTier !== tier)
  return [...same, ...rest].slice(0, limit)
}
