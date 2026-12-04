import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { Menu, Phone, X } from 'lucide-react'
import { useSessionQuery } from '@/entities/api'
import { useScrolled } from '@/shared/hooks/useScrolled'
import { telHref } from '@/shared/config/site'
import { useSiteContact } from '@/shared/config/siteContact'
import { cn } from '@/shared/lib/cn'
import { lockScroll } from '@/shared/lib/smoothScroll'
import { LocalizedLink, LocalizedNavLink } from '@/shared/routing'
import { buttonClasses, Container } from '@/shared/ui'
import { Logo } from './Logo'
import { PRIMARY_NAV } from './navigation'
import { SiteMenu } from './SiteMenu'

const MENU_ID = 'site-menu'

/**
 * Logo, the four main links, then phone, sign-in and sign-up on the right; everything else is
 * in the grouped menu. `overlay`: transparent over the home hero until the page scrolls or the
 * menu opens, then solid.
 */
export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const contact = useSiteContact()
  const { t } = useTranslation()
  const scrolled = useScrolled()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { data: user } = useSessionQuery()
  const { pathname, search } = useLocation()
  // The menu remembers the address it was opened on, so navigating anywhere (links, the back
  // button) closes it without an effect.
  const here = `${pathname}${search}`
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const menuOpen = openedAt === here
  const closeMenu = () => setOpenedAt(null)
  const clear = overlay && !scrolled && !menuOpen

  useEffect(() => {
    if (!menuOpen) return
    const unlock = lockScroll()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setOpenedAt(null)
      triggerRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      unlock()
    }
  }, [menuOpen])

  const quiet = clear ? 'text-on-primary/85 hover:text-on-primary' : 'text-ink-muted hover:text-ink'

  return (
    <header
      className={cn(
        'relative border-b transition-colors duration-300',
        clear
          ? 'border-on-primary/15 bg-transparent text-on-primary'
          : 'border-border bg-bg/95 text-ink backdrop-blur-sm',
        menuOpen && 'bg-bg',
      )}
    >
      {menuOpen && (
        <div
          aria-hidden
          className="absolute inset-x-0 top-full h-dvh bg-ink/45 motion-safe:animate-fade-in"
          onClick={closeMenu}
        />
      )}

      <Container className="relative flex h-18 items-center gap-4 lg:gap-10">
        <Logo inverse={clear} className="h-12 md:h-14" />

        <nav aria-label={t('nav.label')} className="hidden lg:block">
          <ul className="flex items-center gap-7 text-[0.9375rem]">
            {PRIMARY_NAV.map((item) => (
              <li key={item.to}>
                <LocalizedNavLink
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center gap-2 py-2 underline-offset-8 transition-colors',
                      isActive && 'underline decoration-accent decoration-2',
                      item.featured
                        ? clear
                          ? 'font-medium text-on-primary'
                          : 'font-medium text-ink hover:text-primary'
                        : isActive
                          ? clear
                            ? 'text-on-primary'
                            : 'text-ink'
                          : quiet,
                    )
                  }
                >
                  {item.featured && (
                    <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                  )}
                  {t(`nav.${item.label}`)}
                </LocalizedNavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-3">
          <a
            href={telHref(contact)}
            className={cn('hidden items-center gap-2 text-sm tabular xl:flex', quiet)}
          >
            <Phone aria-hidden className="size-4 text-accent" />
            {contact.phone.display}
          </a>
          <a
            href={telHref(contact)}
            aria-label={t('nav.callUs', { phone: contact.phone.display })}
            className={cn(
              'grid size-11 place-items-center rounded-full xl:hidden',
              clear ? 'hover:bg-on-primary/10' : 'hover:bg-ink/5',
            )}
          >
            <Phone aria-hidden className="size-5" />
          </a>

          {user ? (
            <LocalizedLink
              to="account"
              className={buttonClasses(clear ? 'inverse' : 'primary', 'sm')}
            >
              {t('nav.account')}
            </LocalizedLink>
          ) : (
            <>
              <LocalizedLink to="login" className={cn('hidden px-1 text-sm md:block', quiet)}>
                {t('nav.login')}
              </LocalizedLink>
              <LocalizedLink
                to="register"
                className={buttonClasses(clear ? 'inverse' : 'primary', 'sm')}
              >
                {t('nav.register')}
              </LocalizedLink>
            </>
          )}

          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpenedAt(menuOpen ? null : here)}
            aria-expanded={menuOpen}
            aria-controls={MENU_ID}
            aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            className={cn(
              'inline-flex h-11 items-center gap-2 rounded-full px-3 text-sm font-medium',
              clear ? 'hover:bg-on-primary/10' : 'hover:bg-ink/5',
              menuOpen && 'bg-surface',
            )}
          >
            {menuOpen ? (
              <X aria-hidden className="size-5" />
            ) : (
              <Menu aria-hidden className="size-5" />
            )}
            <span aria-hidden className="hidden sm:inline">
              {t('nav.menu')}
            </span>
          </button>
        </div>
      </Container>

      {menuOpen && <SiteMenu id={MENU_ID} onNavigate={closeMenu} signedIn={Boolean(user)} />}
    </header>
  )
}
