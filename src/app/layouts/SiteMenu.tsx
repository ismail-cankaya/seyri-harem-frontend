import { useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Phone, type LucideIcon } from 'lucide-react'
import { useGuidesQuery, useToursQuery } from '@/entities/api'
import { startingPrice } from '@/entities/tour'
import { upcomingTours } from '@/features/tours'
import { telHref, whatsappHref } from '@/shared/config/site'
import { useSiteContact } from '@/shared/config/siteContact'
import { cn } from '@/shared/lib/cn'
import { formatDate } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { LocalizedLink } from '@/shared/routing'
import { buttonClasses, Container, Photo } from '@/shared/ui'
import { MENU_GROUPS, PRIMARY_NAV, type MenuGroup } from './navigation'

const GUIDES_IN_MENU = 3

/**
 * The grouped site menu that drops from under the header, on desktop as well as phones.
 * The header owns the open state, Escape, outside clicks and closing on navigation; every link
 * here also closes the panel so focus does not stay on a hidden control.
 */
export function SiteMenu({
  id,
  onNavigate,
  signedIn,
}: {
  id: string
  onNavigate: () => void
  signedIn: boolean
}) {
  const contact = useSiteContact()
  const { t } = useTranslation()
  const panelRef = useRef<HTMLDivElement>(null)

  // The page behind is scroll-locked, so the panel scrolls itself and must end at the viewport
  // bottom; how far down it starts depends on the campaign strip above the header.
  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    const fit = () => {
      panel.style.maxHeight = `${window.innerHeight - (panel.offsetParent ?? panel).getBoundingClientRect().bottom}px`
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  return (
    <div
      ref={panelRef}
      id={id}
      className="absolute inset-x-0 top-full overflow-y-auto overscroll-contain border-t border-border bg-bg text-ink shadow-card motion-safe:animate-menu-in"
    >
      <Container className="grid gap-10 py-8 lg:grid-cols-12 lg:gap-12 lg:py-12">
        <nav aria-label={t('menu.label')} className="lg:col-span-8">
          {/* On phones the header links live here too; on desktop they stay in the header. */}
          <ul className="mb-8 flex flex-col border-b border-border pb-4 lg:hidden">
            {PRIMARY_NAV.map((item) => (
              <li key={item.to}>
                <LocalizedLink
                  to={item.to}
                  onClick={onNavigate}
                  className="group flex items-center gap-4 py-2.5 font-display text-2xl font-bold uppercase"
                >
                  <MenuIcon icon={item.icon} large />
                  {t(`nav.${item.label}`)}
                  {item.featured && <span aria-hidden className="size-2 rounded-full bg-accent" />}
                </LocalizedLink>
              </li>
            ))}
          </ul>

          <div className="grid gap-8 sm:grid-cols-3 lg:gap-10">
            {MENU_GROUPS.map((group) => (
              <MenuColumn key={group.key} group={group} onNavigate={onNavigate} />
            ))}
          </div>
        </nav>

        <aside aria-label={t('menu.asideLabel')} className="flex flex-col gap-5 lg:col-span-4">
          <NextDepartureCard onNavigate={onNavigate} />
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <a
              href={telHref(contact)}
              className={buttonClasses('outline', 'md', 'tabular sm:flex-1 lg:flex-none xl:flex-1')}
            >
              <Phone aria-hidden className="size-4" />
              {contact.phone.display}
            </a>
            <a
              href={whatsappHref(t('whatsapp.defaultMessage'), contact)}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses('whatsapp', 'md', 'sm:flex-1 lg:flex-none xl:flex-1')}
            >
              {t('menu.whatsapp')}
            </a>
          </div>
          {/* Desktop shows these in the header. */}
          <div className="flex gap-3 md:hidden">
            {signedIn ? (
              <LocalizedLink
                to="account"
                onClick={onNavigate}
                className={buttonClasses('primary', 'md', 'flex-1')}
              >
                {t('nav.account')}
              </LocalizedLink>
            ) : (
              <>
                <LocalizedLink
                  to="login"
                  onClick={onNavigate}
                  className={buttonClasses('outline', 'md', 'flex-1')}
                >
                  {t('nav.login')}
                </LocalizedLink>
                <LocalizedLink
                  to="register"
                  onClick={onNavigate}
                  className={buttonClasses('primary', 'md', 'flex-1')}
                >
                  {t('nav.register')}
                </LocalizedLink>
              </>
            )}
          </div>
        </aside>
      </Container>
    </div>
  )
}

/** Icon tile beside a menu link; turns green with the link's hover. */
function MenuIcon({ icon: Icon, large = false }: { icon: LucideIcon; large?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-md bg-surface text-accent-ink transition-colors group-hover:bg-primary group-hover:text-on-primary',
        large ? 'size-10' : 'size-9',
      )}
    >
      <Icon className={large ? 'size-5' : 'size-4'} strokeWidth={1.75} />
    </span>
  )
}

function MenuColumn({ group, onNavigate }: { group: MenuGroup; onNavigate: () => void }) {
  const { t } = useTranslation(['common', 'tours'])
  const titleId = `menu-group-${group.key}`
  return (
    <div>
      <p id={titleId} className="text-xs font-medium tracking-[0.18em] text-ink-muted uppercase">
        {t(`menu.groups.${group.key}`)}
      </p>
      <ul aria-labelledby={titleId} className="mt-4 flex flex-col gap-1">
        {group.links.map((link) => (
          <li key={link.key}>
            <LocalizedLink
              to={link.to}
              query={link.query}
              hash={link.anchor ? t(link.anchor) : undefined}
              onClick={onNavigate}
              className={cn(
                'group -mx-2 flex gap-3 rounded-md px-2 py-2 hover:bg-surface',
                link.description ? 'items-start' : 'items-center',
              )}
            >
              <MenuIcon icon={link.icon} />
              <span className="flex min-w-0 flex-col">
                <span className="font-medium group-hover:text-primary">
                  {t(`menu.links.${link.key}`)}
                </span>
                {link.description && (
                  <span className="text-sm leading-snug text-ink-muted">
                    {t(`menu.descriptions.${link.description}`)}
                  </span>
                )}
              </span>
            </LocalizedLink>
          </li>
        ))}
      </ul>
      {group.withGuides && <LatestGuides onNavigate={onNavigate} />}
    </div>
  )
}

function LatestGuides({ onNavigate }: { onNavigate: () => void }) {
  const { t } = useTranslation()
  const { data: guides = [] } = useGuidesQuery()
  if (guides.length === 0) return null
  return (
    <div className="mt-5 border-t border-border pt-4">
      <p id="menu-latest-guides" className="text-sm text-ink-muted">
        {t('menu.latestGuides')}
      </p>
      <ul aria-labelledby="menu-latest-guides" className="mt-2 flex flex-col gap-2">
        {guides.slice(0, GUIDES_IN_MENU).map((guide) => (
          <li key={guide.slug}>
            <LocalizedLink
              to="guideDetail"
              params={{ slug: guide.slug }}
              onClick={onNavigate}
              className="text-sm leading-snug underline-offset-4 hover:text-primary hover:underline"
            >
              {guide.title}
            </LocalizedLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

function NextDepartureCard({ onNavigate }: { onNavigate: () => void }) {
  const { t } = useTranslation(['common', 'domain'])
  const { data } = useToursQuery()
  const next = upcomingTours(data ?? [])[0]
  const price = next ? startingPrice(next) : null

  return (
    <div className="relative isolate overflow-hidden rounded-xl bg-ink p-6 text-on-primary">
      <Photo name="vuslatNabawiNight" decorative className="absolute inset-0 -z-20" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 to-ink/45" />
      <p className="text-xs font-medium tracking-[0.18em] text-on-primary/80 uppercase">
        {t('menu.next.label')}
      </p>
      {next ? (
        <>
          <p className="mt-10 font-display text-2xl leading-tight font-bold uppercase">
            {next.title}
          </p>
          <p className="mt-2 text-sm text-on-primary/85">
            {formatDate(next.startDate)}
            {price !== null &&
              ` · ${t('domain:fromPrice', { price: formatMoney(price, next.currency) })}`}
          </p>
          <LocalizedLink
            to="tourDetail"
            params={{ slug: next.slug }}
            onClick={onNavigate}
            className={cn(buttonClasses('inverse', 'sm'), 'mt-5')}
          >
            {t('menu.next.cta')}
            <ArrowRight aria-hidden className="size-4" />
          </LocalizedLink>
        </>
      ) : (
        <p className="mt-10 text-on-primary/85">{t('menu.next.empty')}</p>
      )}
    </div>
  )
}
