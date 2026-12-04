import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Printer } from 'lucide-react'
import { LocalizedLink } from '@/shared/routing'
import { Button, Checkbox, Container } from '@/shared/ui'
import {
  CHECKLIST_GROUPS,
  readChecked,
  TIMELINE,
  writeChecked,
  type ChecklistGroup,
} from '../model/checklist'

const GROUPS = Object.keys(CHECKLIST_GROUPS) as ChecklistGroup[]
const RELATED = ['umre-icin-hazirliklar', 'ihram-nedir', 'ihramin-yasaklari'] as const

/** Practical checklist before departure: documents, luggage and a countdown. */
export function PreparationPage() {
  const { t } = useTranslation(['guides', 'common'])
  // Item keys are built from the checklist config, so they are plain strings here.
  const text = t as unknown as (key: string) => string
  const [checked, setChecked] = useState<string[]>(readChecked)

  const toggle = (id: string) => {
    const next = checked.includes(id) ? checked.filter((item) => item !== id) : [...checked, id]
    setChecked(next)
    writeChecked(next)
  }

  return (
    <Container className="py-12 md:py-16">
      <div className="max-w-3xl">
        <h1 className="text-display-sm md:text-display-md">{t('common:pages.preparation')}</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">{t('preparation.lead')}</p>
        <p className="mt-6 rounded-sm bg-warning/10 px-4 py-3 text-sm text-warning print:hidden">
          {t('preparation.reviewNote')}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3 print:hidden">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer aria-hidden className="size-4" />
            {t('preparation.print')}
          </Button>
          <p className="text-sm text-ink-muted">{t('preparation.saved')}</p>
        </div>
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        {GROUPS.map((group) => {
          const items = CHECKLIST_GROUPS[group]
          const done = items.filter((item) => checked.includes(`${group}.${item}`)).length
          return (
            <section key={group} aria-labelledby={`prep-${group}`}>
              <div className="flex items-baseline justify-between gap-4 border-b-2 border-accent pb-3">
                <h2 id={`prep-${group}`} className="text-3xl">
                  {t(`preparation.groups.${group}.title`)}
                </h2>
                <p className="text-sm text-ink-muted tabular">
                  {t('preparation.progress', { done, total: items.length })}
                </p>
              </div>
              <ul className="mt-2 divide-y divide-border">
                {items.map((item) => {
                  const id = `${group}.${item}`
                  return (
                    <li key={item} className="py-3">
                      <Checkbox
                        checked={checked.includes(id)}
                        onChange={() => toggle(id)}
                        label={
                          <>
                            <span className="block text-base">
                              {text(`preparation.groups.${group}.items.${item}.label`)}
                            </span>
                            <span className="block text-ink-muted">
                              {text(`preparation.groups.${group}.items.${item}.note`)}
                            </span>
                          </>
                        }
                      />
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>

      <section aria-labelledby="prep-timeline" className="mt-16 break-inside-avoid">
        <h2 id="prep-timeline" className="text-3xl">
          {t('preparation.timelineTitle')}
        </h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-4">
          {TIMELINE.map((step) => (
            <li key={step} className="rounded-xl bg-surface p-5">
              <p className="font-display text-xl font-bold uppercase">
                {t(`preparation.timeline.${step}.when`)}
              </p>
              <p className="mt-2 leading-relaxed text-ink-muted">
                {t(`preparation.timeline.${step}.what`)}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="prep-related" className="mt-16 print:hidden">
        <h2 id="prep-related" className="text-2xl">
          {t('preparation.relatedTitle')}
        </h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          {RELATED.map((slug) => (
            <li key={slug}>
              <LocalizedLink
                to="guideDetail"
                params={{ slug }}
                className="inline-block rounded-full border border-border px-4 py-2 text-sm hover:border-ink"
              >
                {t(`preparation.related.${slug}`)}
              </LocalizedLink>
            </li>
          ))}
        </ul>
      </section>
    </Container>
  )
}
