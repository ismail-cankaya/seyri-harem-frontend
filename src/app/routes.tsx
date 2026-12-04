import type { ComponentType } from 'react'
import type { RouteObject } from 'react-router'
import { LOCALES, ROUTE_KEYS, routePattern, type Locale, type RouteKey } from '@/shared/routing'
import { RequireAuth } from './guards/RequireAuth'
import { SiteLayout } from './layouts/SiteLayout'
import { NotFoundPage } from './pages/NotFoundPage'
import { RouteErrorPage } from './pages/RouteErrorPage'

type PageLoader = () => Promise<ComponentType>

/**
 * Route key → lazily loaded page. Each feature is its own chunk; pages are imported through the
 * feature's public API (ADR-0002).
 */
const pages: Record<RouteKey, PageLoader> = {
  home: () => import('@/features/home').then((m) => m.HomePage),
  tours: () => import('@/features/tours').then((m) => m.ToursPage),
  tourDetail: () => import('@/features/tours').then((m) => m.TourDetailPage),
  packages: () => import('@/features/tours').then((m) => m.PackagesRedirect),
  groupRequest: () => import('@/features/groups').then((m) => m.GroupRequestPage),
  booking: () => import('@/features/booking').then((m) => m.BookingPage),
  bookingConfirmation: () => import('@/features/booking').then((m) => m.BookingConfirmationPage),
  bookingLookup: () => import('@/features/booking').then((m) => m.BookingLookupPage),
  login: () => import('@/features/auth').then((m) => m.LoginPage),
  register: () => import('@/features/auth').then((m) => m.RegisterPage),
  forgotPassword: () => import('@/features/auth').then((m) => m.ForgotPasswordPage),
  account: () => import('@/features/account').then((m) => m.AccountPage),
  accountBooking: () => import('@/features/account').then((m) => m.AccountBookingPage),
  accountProfile: () => import('@/features/account').then((m) => m.AccountProfilePage),
  guides: () => import('@/features/guides').then((m) => m.GuidesPage),
  guideDetail: () => import('@/features/guides').then((m) => m.GuideDetailPage),
  preparation: () => import('@/features/guides').then((m) => m.PreparationPage),
  faq: () => import('@/features/faq').then((m) => m.FaqPage),
  about: () => import('@/features/about').then((m) => m.AboutPage),
  team: () => import('@/features/team').then((m) => m.TeamPage),
  gallery: () => import('@/features/gallery').then((m) => m.GalleryPage),
  contact: () => import('@/features/contact').then((m) => m.ContactPage),
  assurance: () => import('@/features/legal').then((m) => m.AssurancePage),
  privacy: () => import('@/features/legal').then((m) => m.PrivacyPage),
  dataProtection: () => import('@/features/legal').then((m) => m.DataProtectionPage),
  distanceSales: () => import('@/features/legal').then((m) => m.DistanceSalesPage),
  cookiePolicy: () => import('@/features/legal').then((m) => m.CookiePolicyPage),
}

/** Pages that need a signed-in user. */
const PROTECTED: ReadonlySet<RouteKey> = new Set(['account', 'accountBooking', 'accountProfile'])

function route(key: RouteKey, locale: Locale): RouteObject {
  return {
    id: `${locale}:${key}`,
    path: routePattern(key, locale),
    lazy: async () => ({ Component: await pages[key]() }),
  }
}

/**
 * The admin panel (ADR-0004): English, unprefixed `/admin/*`, its own layout and one lazy chunk
 * that the visitor bundle never contains. The panel declares its screens itself.
 */
const adminRoute: RouteObject = {
  id: 'admin',
  path: '/admin/*',
  lazy: async () => ({ Component: (await import('@/admin')).AdminApp }),
}

/**
 * Public site routes for every enabled locale, built from the localized path table. Page errors
 * are caught inside the layout so the header and footer stay; the outer boundary covers the
 * layout itself.
 */
export const routes: RouteObject[] = [
  adminRoute,
  {
    Component: SiteLayout,
    ErrorBoundary: RouteErrorPage,
    HydrateFallback: () => null,
    children: [
      {
        ErrorBoundary: RouteErrorPage,
        children: [
          ...LOCALES.flatMap((locale) => [
            ...ROUTE_KEYS.filter((key) => !PROTECTED.has(key)).map((key) => route(key, locale)),
            {
              Component: RequireAuth,
              children: [...PROTECTED].map((key) => route(key, locale)),
            },
          ]),
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
]
