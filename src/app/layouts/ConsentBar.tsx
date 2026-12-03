import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useConsent } from '@/shared/hooks/useConsent'
import { consentStore } from '@/shared/lib/consent'
import { LocalizedLink } from '@/shared/routing'
import { Button, Checkbox } from '@/shared/ui'

/**
 * Cookie choice at the bottom of the screen. Not a pop-up (design principles): the page stays
 * usable behind it and nothing loads third-party cookies until the visitor agrees.
 */
export function ConsentBar() {
  const { choice, barOpen } = useConsent()
  if (!barOpen) return null
  // Remount with the stored choice whenever the bar is reopened.
  return <ConsentPanel key={JSON.stringify(choice)} media={choice?.media ?? false} />
}

function ConsentPanel({ media: initialMedia }: { media: boolean }) {
  const { t } = useTranslation()
  const titleId = useId()
  const [details, setDetails] = useState(false)
  const [media, setMedia] = useState(initialMedia)

  return (
    <section
      id="consent-bar"
      aria-labelledby={titleId}
      className="fixed inset-x-3 bottom-3 z-50 rounded-xl border border-border bg-surface-raised p-5 text-ink shadow-card md:right-auto md:bottom-6 md:left-6 md:max-w-md print:hidden"
    >
      <h2 id={titleId} className="font-body text-base font-medium tracking-normal normal-case">
        {t('consent.title')}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        {t('consent.body')}{' '}
        <LocalizedLink to="cookiePolicy" className="underline underline-offset-4 hover:text-ink">
          {t('consent.policy')}
        </LocalizedLink>
      </p>

      {details && (
        <fieldset className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
          <legend className="sr-only">{t('consent.preferences')}</legend>
          <Checkbox
            checked
            disabled
            label={<Choice title={t('consent.necessary')} hint={t('consent.necessaryHint')} />}
          />
          <Checkbox
            checked={media}
            onChange={(event) => setMedia(event.currentTarget.checked)}
            label={<Choice title={t('consent.media')} hint={t('consent.mediaHint')} />}
          />
        </fieldset>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {details ? (
          <Button size="sm" onClick={() => consentStore.save({ media })}>
            {t('consent.save')}
          </Button>
        ) : (
          <>
            <Button size="sm" onClick={() => consentStore.save({ media: true })}>
              {t('consent.acceptAll')}
            </Button>
            <Button size="sm" variant="outline" onClick={() => consentStore.save({ media: false })}>
              {t('consent.necessaryOnly')}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setDetails(true)}>
              {t('consent.preferences')}
            </Button>
          </>
        )}
      </div>
    </section>
  )
}

function Choice({ title, hint }: { title: string; hint: string }) {
  return (
    <>
      <span className="block font-medium">{title}</span>
      <span className="block text-ink-muted">{hint}</span>
    </>
  )
}
