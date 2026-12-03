import { useTranslation } from 'react-i18next'
import { useTestimonialsQuery } from '@/entities/api'
import { TestimonialCard } from '@/entities/content'
import { Badge, Section } from '@/shared/ui'

/**
 * Guest stories as photo cards: a grid on desktop, a swipeable row on phones. Sample stories
 * and representative photos are labelled as such; the site never presents invented reviews or
 * stock photos as real guests (design principles).
 */
export function Testimonials() {
  const { t } = useTranslation('home')
  const { data: testimonials = [] } = useTestimonialsQuery()
  if (testimonials.length === 0) return null
  const anyPlaceholder = testimonials.some((item) => item.placeholder)

  return (
    <Section
      id="testimonials"
      tone="primary"
      title={t('testimonials.title')}
      intro={t('testimonials.intro')}
      actions={
        anyPlaceholder ? <Badge tone="inverse">{t('testimonials.placeholder')}</Badge> : undefined
      }
    >
      <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
        {testimonials.map((item) => (
          <li key={item.id} className="w-[85%] shrink-0 snap-start sm:w-auto">
            <TestimonialCard item={item} />
          </li>
        ))}
      </ul>
      {anyPlaceholder && (
        <p className="mt-10 max-w-2xl text-sm text-on-primary-muted">
          {t('testimonials.placeholderNote')}
        </p>
      )}
    </Section>
  )
}
