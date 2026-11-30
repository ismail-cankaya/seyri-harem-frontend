import { useTranslation } from 'react-i18next'
import { PackagesComparison } from '@/features/home'
import { LocalizedLink } from '@/shared/routing'
import { buttonClasses, Container, Section } from '@/shared/ui'

const MODES = ['private', 'shared', 'fixed'] as const

export function PackagesPage() {
  const { t } = useTranslation(['pages', 'common'])
  return (
    <>
      <Container className="pt-12 md:pt-16">
        <h1 className="text-display-sm md:text-display-md">{t('common:pages.packages')}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">
          {t('packages.lead')}
        </p>
      </Container>
      <PackagesComparison />
      <Section tone="surface" title={t('packages.roomsTitle')}>
        <dl className="divide-y divide-border border-y border-border">
          {MODES.map((mode) => (
            <div key={mode} className="grid gap-2 py-6 md:grid-cols-[14rem_1fr] md:gap-10">
              <dt className="font-display text-2xl">{t(`packages.modes.${mode}.title`)}</dt>
              <dd className="max-w-2xl leading-relaxed text-ink-muted">
                {t(`packages.modes.${mode}.body`)}
              </dd>
            </div>
          ))}
        </dl>
        <LocalizedLink to="tours" className={buttonClasses('primary', 'lg', 'mt-10')}>
          {t('packages.cta')}
        </LocalizedLink>
      </Section>
    </>
  )
}
