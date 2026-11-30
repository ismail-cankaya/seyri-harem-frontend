import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Menu, Phone } from 'lucide-react'
import { useSessionQuery } from '@/entities/api'
import { useScrolled } from '@/shared/hooks/useScrolled'
import { site, telHref } from '@/shared/config/site'
import { cn } from '@/shared/lib/cn'
import { LocalizedLink, LocalizedNavLink, type RouteKey } from '@/shared/routing'
import { buttonClasses, Container, Sheet } from '@/shared/ui'
import { Wordmark } from './Wordmark'

const NAV_ITEMS: Array<{
  to: RouteKey
  label: 'tours' | 'packages' | 'guides' | 'about' | 'contact'
}> = [
  { to: 'tours', label: 'tours' },
  { to: 'packages', label: 'packages' },
  { to: 'guides', label: 'guides' },
  { to: 'about', label: 'about' },
  { to: 'contact', label: 'contact' },
]

/** `overlay`: transparent over the home hero until the page scrolls, then solid. */
export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const { t } = useTranslation()
  const scrolled = useScrolled()
  const clear = overlay && !scrolled
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  const { data: user } = useSessionQuery()
  const accountTo: RouteKey = user ? 'account' : 'login'
  const accountLabel = user ? t('nav.account') : t('nav.login')

  return (
    <header
      className={cn(
        'border-b transition-colors duration-300',
        clear
          ? 'border-on-primary/15 bg-transparent text-on-primary'
          : 'border-border bg-bg/95 text-ink backdrop-blur-sm',
      )}
    >
      <Container className="flex h-18 items-center gap-6">
        <Wordmark inverse={clear} />

        <nav aria-label={t('nav.label')} className="ml-6 hidden lg:block">
          <ul className="flex gap-7 text-[0.9375rem]">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <LocalizedNavLink
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'py-2 transition-colors',
                      clear ? 'hover:text-on-primary' : 'hover:text-ink',
                      isActive && 'underline decoration-accent decoration-2 underline-offset-8',
                      clear
                        ? isActive
                          ? 'text-on-primary'
                          : 'text-on-primary/80'
                        : isActive
                          ? 'text-ink'
                          : 'text-ink-muted',
                    )
                  }
                >
                  {t(`nav.${item.label}`)}
                </LocalizedNavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 md:gap-4">
          <a
            href={telHref()}
            className={cn(
              'hidden items-center gap-2 text-sm tabular xl:flex',
              clear ? 'text-on-primary/80 hover:text-on-primary' : 'text-ink-muted hover:text-ink',
            )}
          >
            <Phone aria-hidden className="size-4 text-accent" />
            {site.phone.display}
          </a>
          <LocalizedLink
            to="bookingLookup"
            className={cn(
              'hidden text-sm md:block',
              clear ? 'text-on-primary/80 hover:text-on-primary' : 'text-ink-muted hover:text-ink',
            )}
          >
            {t('nav.lookup')}
          </LocalizedLink>
          <LocalizedLink
            to={accountTo}
            className={cn(
              'hidden text-sm md:block',
              clear ? 'text-on-primary/80 hover:text-on-primary' : 'text-ink-muted hover:text-ink',
            )}
          >
            {accountLabel}
          </LocalizedLink>
          <span className="hidden sm:block">
            <LocalizedLink
              to="tours"
              className={buttonClasses(clear ? 'inverse' : 'primary', 'sm')}
            >
              {t('nav.bookCta')}
            </LocalizedLink>
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={t('nav.openMenu')}
            aria-expanded={menuOpen}
            className={cn(
              'grid size-11 place-items-center rounded-full lg:hidden',
              clear ? 'hover:bg-on-primary/10' : 'hover:bg-ink/5',
            )}
          >
            <Menu aria-hidden className="size-6" />
          </button>
        </div>
      </Container>

      <Sheet
        open={menuOpen}
        onClose={closeMenu}
        title={t('nav.menuTitle')}
        closeLabel={t('actions.close')}
        side="right"
      >
        <nav aria-label={t('nav.label')}>
          <ul className="flex flex-col">
            {NAV_ITEMS.map((item) => (
              <li key={item.to} className="border-b border-border">
                <LocalizedLink to={item.to} onClick={closeMenu} className="block py-4 text-lg">
                  {t(`nav.${item.label}`)}
                </LocalizedLink>
              </li>
            ))}
            <li className="border-b border-border">
              <LocalizedLink to="bookingLookup" onClick={closeMenu} className="block py-4 text-lg">
                {t('nav.lookup')}
              </LocalizedLink>
            </li>
            <li className="border-b border-border">
              <LocalizedLink to={accountTo} onClick={closeMenu} className="block py-4 text-lg">
                {accountLabel}
              </LocalizedLink>
            </li>
          </ul>
        </nav>
        <div className="mt-8 flex flex-col gap-3">
          <LocalizedLink to="tours" onClick={closeMenu} className={buttonClasses('primary', 'lg')}>
            {t('nav.bookCta')}
          </LocalizedLink>
          <a href={telHref()} className={buttonClasses('outline', 'lg', 'tabular')}>
            <Phone aria-hidden className="size-4" />
            {site.phone.display}
          </a>
        </div>
      </Sheet>
    </header>
  )
}
