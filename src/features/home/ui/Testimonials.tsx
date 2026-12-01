import { useTranslation } from 'react-i18next'
import { useTestimonialsQuery } from '@/entities/api'
import type { Testimonial } from '@/entities/content'
import { Badge, Photo, Section } from '@/shared/ui'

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
            <StoryCard item={item} />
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

function StoryCard({ item }: { item: Testimonial }) {
  const { t } = useTranslation('home')
  return (
    <figure className="flex h-full flex-col overflow-hidden rounded-xl bg-bg text-ink shadow-card">
      <div className="relative aspect-[4/3]">
        <Photo name={item.photo} className="absolute inset-0" />
        {item.placeholder && (
          <span className="absolute bottom-3 left-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs text-on-primary backdrop-blur-sm">
            {t('testimonials.representativePhoto')}
          </span>
        )}
      </div>
      <blockquote className="flex-1 px-6 pt-6 pb-5 leading-relaxed">“{item.quote}”</blockquote>
      <figcaption className="flex items-center gap-3 border-t border-border px-6 py-4">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-surface text-sm font-medium text-accent-ink"
        >
          {initials(item.name)}
        </span>
        <span className="min-w-0">
          <span className="block font-medium">{item.name}</span>
          <span className="block text-sm text-ink-muted">
            {item.city} · {item.tourTitle}
          </span>
        </span>
      </figcaption>
    </figure>
  )
}

/** "Zeynep ve Emre A." → "ZE"; "Ayşe K." → "AK". */
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter((word) => word !== 've')
    .map((word) => word.charAt(0))
    .slice(0, 2)
    .join('')
    .toLocaleUpperCase('tr-TR')
}
