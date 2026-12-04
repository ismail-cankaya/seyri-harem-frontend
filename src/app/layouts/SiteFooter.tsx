import { useTranslation } from 'react-i18next'
import { PHOTO_KEYS, photos } from '@/shared/config/photos'
import { socialHandle, socialLinks, telHref, whatsappHref } from '@/shared/config/site'
import { useSiteContact } from '@/shared/config/siteContact'
import { consentStore } from '@/shared/lib/consent'
import { LocalizedLink, type RouteKey } from '@/shared/routing'
import { Container } from '@/shared/ui'
import { Logo } from './Logo'

/** Copyright year; fixed per page load. */
const YEAR = new Date().getFullYear()

type FooterLink = { to: RouteKey; label: string }

function LinkColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <h2 className="font-body text-sm font-medium tracking-normal text-on-primary-muted normal-case">
        {title}
      </h2>
      <ul className="mt-4 flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.to}>
            <LocalizedLink to={link.to} className="text-on-primary hover:text-accent">
              {link.label}
            </LocalizedLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function SiteFooter() {
  const contact = useSiteContact()
  const { t } = useTranslation()

  return (
    <footer className="bg-primary text-on-primary print:hidden">
      <Container className="grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-4">
          <Logo inverse className="h-16" />
          <p className="mt-4 max-w-xs leading-relaxed text-on-primary-muted">{t('footer.about')}</p>
          <p className="mt-6 text-sm text-on-primary-muted">
            {contact.tursabNumber
              ? t('footer.tursab', { number: contact.tursabNumber })
              : t('footer.tursabPending')}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 md:col-span-5">
          <LinkColumn
            title={t('footer.tours')}
            links={[
              { to: 'tours', label: t('footer.upcoming') },
              { to: 'groupRequest', label: t('footer.groupRequest') },
              { to: 'bookingLookup', label: t('footer.lookup') },
              { to: 'guides', label: t('footer.guides') },
              { to: 'preparation', label: t('footer.preparation') },
            ]}
          />
          <LinkColumn
            title={t('footer.company')}
            links={[
              { to: 'about', label: t('footer.aboutUs') },
              { to: 'team', label: t('footer.team') },
              { to: 'gallery', label: t('footer.gallery') },
              { to: 'assurance', label: t('footer.assurance') },
              { to: 'faq', label: t('footer.faq') },
              { to: 'contact', label: t('nav.contact') },
            ]}
          />
        </div>

        <address className="flex flex-col gap-2.5 not-italic md:col-span-3">
          <h2 className="mb-1.5 font-body text-sm font-medium tracking-normal text-on-primary-muted normal-case">
            {t('footer.contact')}
          </h2>
          <a href={telHref(contact)} className="tabular hover:text-accent">
            {contact.phone.display}
          </a>
          <a
            href={whatsappHref(t('whatsapp.defaultMessage'), contact)}
            className="hover:text-accent"
          >
            {t('whatsapp.floating')}
          </a>
          <a href={`mailto:${contact.email}`} className="hover:text-accent">
            {contact.email}
          </a>
          <span className="text-on-primary-muted">
            {contact.address.street}, {contact.address.district} / {contact.address.city}
          </span>
          <span className="text-on-primary-muted tabular">
            {t('footer.hours', { opens: contact.hours.opens, closes: contact.hours.closes })}
          </span>
          <ul aria-label={t('footer.social')} className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
            {socialLinks(contact).map(({ network, url }) => (
              <li key={network}>
                <a href={url} className="hover:text-accent" rel="noreferrer" target="_blank">
                  {network === 'instagram'
                    ? `${t('footer.instagram')} ${socialHandle(contact.social.instagram)}`
                    : t(`footer.socialNames.${network}`)}
                </a>
              </li>
            ))}
          </ul>
        </address>
      </Container>

      <div className="border-t border-on-primary/15">
        <Container className="flex flex-col gap-3 pt-6 pb-4 text-sm text-on-primary-muted md:flex-row md:items-center md:justify-between">
          <p>{t('footer.rights', { year: YEAR })}</p>
          <nav aria-label={t('footer.legal')}>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              <li>
                <LocalizedLink to="privacy" className="hover:text-on-primary">
                  {t('footer.privacy')}
                </LocalizedLink>
              </li>
              <li>
                <LocalizedLink to="dataProtection" className="hover:text-on-primary">
                  {t('footer.dataProtection')}
                </LocalizedLink>
              </li>
              <li>
                <LocalizedLink to="distanceSales" className="hover:text-on-primary">
                  {t('footer.distanceSales')}
                </LocalizedLink>
              </li>
              <li>
                <LocalizedLink to="cookiePolicy" className="hover:text-on-primary">
                  {t('footer.cookiePolicy')}
                </LocalizedLink>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => consentStore.reopen()}
                  className="hover:text-on-primary"
                >
                  {t('footer.cookiePreferences')}
                </button>
              </li>
            </ul>
          </nav>
        </Container>
        <Container className="pb-24 text-xs text-on-primary-muted md:pb-28">
          <details>
            <summary className="cursor-pointer hover:text-on-primary">
              {t('footer.credits')}
            </summary>
            <p className="mt-3">{t('footer.creditsIntro')}</p>
            <ul className="mt-2 grid gap-1 md:grid-cols-2">
              {PHOTO_KEYS.map((key) => (
                <li key={key}>
                  <a
                    href={photos[key].credit.source}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-on-primary"
                  >
                    {t('footer.creditItem', {
                      alt: t(`photos.${key}`),
                      author: photos[key].credit.author,
                      license: photos[key].credit.license,
                    })}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </Container>
      </div>
    </footer>
  )
}
