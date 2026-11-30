import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PhotoKey } from '@/shared/config/photos'
import { cn } from '@/shared/lib/cn'
import { LocalizedLink } from '@/shared/routing'
import { buttonClasses, Photo, Section } from '@/shared/ui'

type Step = { title: string; body: string; photo: PhotoKey; detail: string }

/**
 * The five-step process as an image accordion (Europe site): on wide screens the open step
 * shows its photograph and text while the closed steps stand as narrow panels with a vertical
 * title; on phones the steps stack and the open one unfolds below its heading. Each header is a
 * button with `aria-expanded`, so the accordion works with the keyboard.
 */
export function JourneySteps() {
  const { t } = useTranslation('home')
  const steps = t('journey.steps', { returnObjects: true }) as Step[]
  const [open, setOpen] = useState(0)
  const baseId = useId()

  return (
    <Section
      id="journey"
      tone="primary"
      title={t('journey.title')}
      intro={t('journey.intro')}
      actions={
        <LocalizedLink to="tours" className={buttonClasses('inverse', 'md')}>
          {t('journey.cta')}
        </LocalizedLink>
      }
    >
      <ol className="flex flex-col gap-3 lg:h-[36rem] lg:flex-row">
        {steps.map((step, index) => {
          const isOpen = index === open
          const panelId = `${baseId}-panel-${index}`
          const number = String(index + 1).padStart(2, '0')
          return (
            <li
              key={step.title}
              className={cn(
                'relative isolate flex flex-col overflow-hidden rounded-card bg-primary-hover transition-[flex-grow] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] lg:min-w-0',
                isOpen ? 'min-h-80 lg:flex-[5]' : 'lg:flex-1',
              )}
            >
              <Photo
                name={step.photo}
                decorative
                className={cn(
                  'absolute inset-0 -z-10 transition-[opacity,transform] duration-700',
                  isOpen ? 'opacity-100' : 'opacity-35 lg:opacity-30',
                )}
                imgClassName={cn(
                  'transition-transform duration-[1800ms] ease-out',
                  isOpen ? 'scale-100' : 'scale-110',
                )}
              />
              <div
                aria-hidden
                className={cn(
                  'absolute inset-0 -z-10 bg-gradient-to-t transition-opacity duration-700',
                  isOpen ? 'from-ink/90 via-ink/35 to-ink/45' : 'from-ink/80 to-ink/60',
                )}
              />

              <h3 className="m-0 font-body text-base font-normal tracking-normal normal-case lg:h-full">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(index)}
                  onMouseEnter={() => setOpen(index)}
                  className={cn(
                    'flex w-full items-center gap-4 p-5 text-left text-on-primary lg:h-full lg:p-6',
                    isOpen
                      ? 'lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-0 lg:h-auto lg:items-start'
                      : 'lg:flex-col lg:items-center lg:justify-between lg:py-8',
                  )}
                >
                  <span className="font-display text-2xl leading-none font-bold text-accent tabular">
                    {number}
                  </span>
                  <span
                    className={cn(
                      'font-display text-lg leading-tight font-bold uppercase',
                      !isOpen && 'lg:rotate-180 lg:whitespace-nowrap lg:[writing-mode:vertical-rl]',
                      isOpen && 'lg:sr-only',
                    )}
                  >
                    {step.title}
                  </span>
                </button>
              </h3>

              <div
                id={panelId}
                hidden={!isOpen}
                className="mt-auto px-5 pb-6 lg:absolute lg:inset-x-0 lg:bottom-0 lg:max-w-2xl lg:p-10"
              >
                <p
                  aria-hidden
                  className="hidden font-display text-4xl leading-tight font-bold text-on-primary uppercase lg:block"
                >
                  {step.title}
                </p>
                <p className="leading-relaxed text-on-primary/90 lg:mt-4 lg:text-lg">{step.body}</p>
                <p className="mt-4 border-l-2 border-accent pl-4 text-sm leading-relaxed text-on-primary/75">
                  {step.detail}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </Section>
  )
}
