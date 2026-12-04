import { useTranslation } from 'react-i18next'
import { Photo } from '@/shared/ui'
import type { Testimonial } from '../model'

/** A guest story with its photo; sample stories and photos carry a visible label. */
export function TestimonialCard({ item }: { item: Testimonial }) {
  const { t } = useTranslation('domain')
  return (
    <figure className="flex h-full flex-col overflow-hidden rounded-xl bg-bg text-ink shadow-card">
      <div className="relative aspect-[4/3]">
        <Photo name={item.photo} className="absolute inset-0" />
        {item.placeholder && (
          <span className="absolute bottom-3 left-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs text-on-primary backdrop-blur-sm">
            {t('testimonial.representativePhoto')}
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
