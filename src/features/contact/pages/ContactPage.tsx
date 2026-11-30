import { useTranslation } from 'react-i18next'
import { site, telHref, whatsappHref } from '@/shared/config/site'
import { buttonClasses, Container } from '@/shared/ui'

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
        <iframe
          title={t('contact.map')}
          src={MAP_EMBED}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="aspect-[4/5] w-full rounded-xl border border-border bg-surface md:aspect-square"
        />
      </div>
    </Container>
  )
}
