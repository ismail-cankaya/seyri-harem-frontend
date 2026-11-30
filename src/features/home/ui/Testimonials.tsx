import { useTranslation } from 'react-i18next'
import { useTestimonialsQuery } from '@/entities/api'
import { Badge, Section } from '@/shared/ui'

/**
 * One large quote and two smaller ones. Placeholder reviews are labelled as such; the site
 * never presents invented reviews as real (design principles).
 */
export function Testimonials() {
  const { t } = useTranslation('home')
  const { data: testimonials = [] } = useTestimonialsQuery()
  if (testimonials.length === 0) return null
  const [lead, ...rest] = testimonials
  const anyPlaceholder = testimonials.some((item) => item.placeholder)

  return (
    <Section id="testimonials" tone="primary" title={t('testimonials.title')}>
      <div className="grid gap-12 lg:grid-cols-12">
        <figure className="lg:col-span-7">
          {lead.placeholder && (
            <Badge tone="inverse" className="mb-5">
              {t('testimonials.placeholder')}
            </Badge>
          )}
          <blockquote className="font-display text-2xl leading-snug md:text-3xl">
            “{lead.quote}”
          </blockquote>
          <figcaption className="mt-6 text-on-primary-muted">
            {lead.name}, {lead.city} — {lead.tourTitle}
          </figcaption>
        </figure>
        <div className="flex flex-col gap-10 lg:col-span-4 lg:col-start-9">
          {rest.map((item) => (
            <figure key={item.id} className="border-t border-on-primary/20 pt-6">
              <blockquote className="leading-relaxed">“{item.quote}”</blockquote>
              <figcaption className="mt-3 text-sm text-on-primary-muted">
                {item.name}, {item.city} — {item.tourTitle}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      {anyPlaceholder && (
        <p className="mt-12 text-sm text-on-primary-muted">{t('testimonials.placeholderNote')}</p>
      )}
    </Section>
  )
}
