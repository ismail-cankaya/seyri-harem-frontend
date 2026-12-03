import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { cn } from '@/shared/lib/cn'
import { startSmoothScroll } from '@/shared/lib/smoothScroll'
import { useLocalizedHref } from '@/shared/routing'
import { AnnouncementBar } from './AnnouncementBar'
import { ConsentBar } from './ConsentBar'
import { FloatingWhatsApp } from './FloatingWhatsApp'
import { RouteMeta } from './RouteMeta'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

export function SiteLayout() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const localizedHref = useLocalizedHref()
  // The home page opens with a full-screen photo; the header floats over it (Europe site).
  const overlay = pathname === localizedHref('home')
  // Eased wheel scrolling on the visitor site; the admin panel keeps native scrolling.
  useEffect(() => startSmoothScroll(), [])
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary"
      >
        {t('skipToContent')}
      </a>
      <RouteMeta />
      <div
        className={cn(overlay ? 'fixed inset-x-0 top-0 z-40' : 'sticky top-0 z-40', 'print:hidden')}
      >
        <AnnouncementBar />
        <SiteHeader overlay={overlay} />
      </div>
      <main id="content" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
      <FloatingWhatsApp />
      <ConsentBar />
      <ScrollRestoration />
    </div>
  )
}
