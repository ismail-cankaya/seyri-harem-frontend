import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useConsent } from '@/shared/hooks/useConsent'
import { site, telHref, whatsappHref } from '@/shared/config/site'
import { Button, buttonClasses, Container } from '@/shared/ui'
import { ContactForm } from '../ui/ContactForm'

const MAP_EMBED = `https://www.google.com/maps?q=${encodeURIComponent(
  `${site.address.street}, ${site.address.district}, ${site.address.city}`,
)}&output=embed`

export function ContactPage() {
  const { t } = useTranslation(['pages', 'common'])

  const rows = [
    {
      label: t('contact.phone'),
      value: (
        <a href={telHref()} className="tabular underline-offset-4 hover:underline">
          {site.phone.display}
        </a>
      ),
    },
    {
      label: t('contact.email'),
      value: (
        <a href={`mailto:${site.email}`} className="underline-offset-4 hover:underline">
          {site.email}
        </a>
      ),
    },
    {
      label: t('contact.address'),
      value: (
        <>
          {site.address.street}, {site.address.district} / {site.address.city}
          <a
            href={site.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-1 block text-sm text-accent-ink underline underline-offset-4"
          >
            {t('contact.directions')}
          </a>
        </>
      ),
    },
    {
      label: t('contact.hours'),
      value: (
        <span className="tabular">
          {t('contact.hoursValue', { opens: site.hours.opens, closes: site.hours.closes })}
        </span>
      ),
    },
    {
      label: t('contact.instagram'),
      value: (
        <a
          href={site.social.instagram}
          target="_blank"
          rel="noreferrer"
          className="underline-offset-4 hover:underline"
        >
          {site.social.instagramHandle}
        </a>
      ),
    },
  ]

  return (
    <>
      <Container className="grid gap-12 py-12 md:py-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h1 className="text-display-sm md:text-display-md">{t('common:pages.contact')}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-muted">{t('contact.lead')}</p>
          <a
            href={whatsappHref(t('common:whatsapp.defaultMessage'))}
            target="_blank"
            rel="noreferrer"
            className={buttonClasses('whatsapp', 'lg', 'mt-8')}
          >
            {t('contact.whatsappCta')}
          </a>
          <address className="mt-10 not-italic">
            <dl className="divide-y divide-border border-y border-border">
              {rows.map((row) => (
                <div key={row.label} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr]">
                  <dt className="text-sm text-ink-muted">{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
          </address>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <OfficeMap />
        </div>
      </Container>
      <section aria-labelledby="contact-form" className="bg-surface">
        <Container className="grid gap-10 py-14 md:py-20 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="contact-form" className="text-3xl md:text-4xl">
              {t('contact.formTitle')}
            </h2>
            <p className="mt-4 leading-relaxed text-ink-muted">{t('contact.formLead')}</p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <ContactForm />
          </div>
        </Container>
      </section>
    </>
  )
}

/**
 * Google Maps sets its own cookies, so the embed loads only with media consent or after the
 * visitor asks for it on this page (cookie bar, phase 4).
 */
function OfficeMap() {
  const { t } = useTranslation('pages')
  const { choice } = useConsent()
  const [requested, setRequested] = useState(false)
  const frame = 'aspect-[4/5] w-full rounded-xl border border-border bg-surface md:aspect-square'

  if (choice?.media || requested) {
    return (
      <iframe
        title={t('contact.map')}
        src={MAP_EMBED}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className={frame}
      />
    )
  }
  return (
    <div className={`${frame} flex flex-col items-center justify-center gap-4 p-8 text-center`}>
      <p className="max-w-xs text-ink-muted">{t('contact.mapConsent')}</p>
      <Button variant="outline" onClick={() => setRequested(true)}>
        {t('contact.loadMap')}
      </Button>
      <a
        href={site.mapsUrl}
        target="_blank"
        rel="noreferrer"
        className="text-sm text-accent-ink underline underline-offset-4"
      >
        {t('contact.openMaps')}
      </a>
    </div>
  )
}
