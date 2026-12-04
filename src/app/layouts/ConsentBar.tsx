import { useTranslation } from 'react-i18next'
import { useConsent } from '@/shared/hooks/useConsent'
import { consentStore } from '@/shared/lib/consent'
import { LocalizedLink } from '@/shared/routing'
import { Button } from '@/shared/ui'

/**
 * Small cookie notice in the bottom corner. Not a pop-up (design principles): the page stays
 * usable behind it and nothing loads third-party cookies until the visitor accepts. Two choices
 * only; "Çerez tercihleri" in the footer brings it back to change the answer.
 */
export function ConsentBar() {
  const { t } = useTranslation()
  const { barOpen } = useConsent()
  if (!barOpen) return null

  return (
    <section
      id="consent-bar"
      aria-label={t('consent.title')}
      className="fixed inset-x-3 bottom-3 z-50 flex flex-col gap-3 rounded-xl border border-border bg-surface-raised p-4 text-ink shadow-card sm:right-auto sm:max-w-sm md:bottom-6 md:left-6 print:hidden"
    >
      <p className="text-sm leading-snug text-ink-muted">
        {t('consent.body')}{' '}
        <LocalizedLink to="cookiePolicy" className="underline underline-offset-4 hover:text-ink">
          {t('consent.policy')}
        </LocalizedLink>
      </p>
      <div className="flex gap-2">
        <Button size="sm" className="flex-1" onClick={() => consentStore.save({ media: true })}>
          {t('consent.accept')}
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="flex-1"
          onClick={() => consentStore.save({ media: false })}
        >
          {t('consent.reject')}
        </Button>
      </div>
    </section>
  )
}
