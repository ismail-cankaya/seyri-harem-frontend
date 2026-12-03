import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import { LocalizedLink } from '@/shared/routing'
import { Photo, Section } from '@/shared/ui'

const FACTS = ['office', 'license', 'payment', 'guidance'] as const

/** Verifiable facts only: address, licence, payment terms, who guides (design principles). */
export function TrustSection() {
  const { t } = useTranslation('home')
  return (
    <Section tone="surface">
      <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <h2 className="text-display-sm md:text-display-md">{t('trust.title')}</h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-muted">{t('trust.body')}</p>
          <dl className="mt-10 divide-y divide-border border-y border-border">
            {FACTS.map((fact) => (
              <div key={fact} className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr] sm:gap-6">
                <dt className="text-sm text-ink-muted">{t(`trust.facts.${fact}`)}</dt>
                <dd>{t(`trust.facts.${fact}Value`)}</dd>
              </div>
            ))}
          </dl>
          <LocalizedLink
            to="assurance"
            className="group mt-8 inline-flex items-center gap-2 font-medium text-accent-ink"
          >
            <span className="underline underline-offset-4">{t('trust.assurance')}</span>
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
            />
          </LocalizedLink>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          {/* Stand-in until the client's own group photo (green vests, Kaaba courtyard) arrives. */}
          <Photo
            name="trustKaabaNight"
            className="aspect-[4/5] overflow-hidden rounded-xl shadow-card"
          />
        </div>
      </div>
    </Section>
  )
}
