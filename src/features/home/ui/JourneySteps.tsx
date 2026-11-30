import { useTranslation } from 'react-i18next'
import { Section } from '@/shared/ui'

type Step = { title: string; body: string }

/**
 * The five-step process. The content is a real sequence, so numbering is meaningful
 * (design principles); a timeline on desktop, a vertical list on mobile.
 */
export function JourneySteps() {
  const { t } = useTranslation('home')
  const steps = t('journey.steps', { returnObjects: true }) as Step[]

  return (
    <Section id="journey" title={t('journey.title')} intro={t('journey.intro')}>
      <ol className="relative grid gap-10 md:grid-cols-5 md:gap-6">
        {/* Timeline rule behind the numbers on desktop */}
        <span
          aria-hidden
          className="absolute top-5 right-0 left-0 hidden h-px bg-border md:block"
        />
        {steps.map((step, index) => (
          <li key={step.title} className="relative flex gap-5 md:flex-col md:gap-6">
            <span className="grid size-10 shrink-0 place-items-center rounded-full border border-accent bg-bg font-display text-lg text-accent-ink tabular">
              {index + 1}
            </span>
            <div>
              <h3 className="text-xl">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}
