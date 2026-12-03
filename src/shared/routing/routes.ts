import type { Locale } from './locales'

/**
 * Public route keys. Code never writes a path literal; it links by key (ADR-0006).
 * Admin routes are English, unprefixed and live in the admin router, not here.
 */
export const ROUTE_KEYS = [
  'home',
  'tours',
  'tourDetail',
  'groupRequest',
  'packages',
  'booking',
  'bookingConfirmation',
  'bookingLookup',
  'login',
  'register',
  'forgotPassword',
  'account',
  'accountBooking',
  'accountProfile',
  'guides',
  'guideDetail',
  'preparation',
  'faq',
  'about',
  'team',
  'gallery',
  'contact',
  'assurance',
  'privacy',
  'dataProtection',
  'distanceSales',
  'cookiePolicy',
] as const

export type RouteKey = (typeof ROUTE_KEYS)[number]

/** Path table per locale. Add a column here to enable a new language. */
export const ROUTE_PATHS: Record<Locale, Record<RouteKey, string>> = {
  tr: {
    home: '/',
    tours: '/umre-turlari',
    tourDetail: '/umre-turlari/:slug',
    groupRequest: '/grup-umre-talebi',
    packages: '/paketler',
    booking: '/rezervasyon/:tourSlug',
    bookingConfirmation: '/rezervasyon/onay/:reference',
    bookingLookup: '/rezervasyon-sorgula',
    login: '/giris',
    register: '/kayit',
    forgotPassword: '/sifremi-unuttum',
    account: '/hesabim',
    accountBooking: '/hesabim/rezervasyonlar/:reference',
    accountProfile: '/hesabim/profil',
    guides: '/bilgi-merkezi',
    guideDetail: '/bilgi-merkezi/:slug',
    preparation: '/umre-hazirlik-listesi',
    faq: '/sss',
    about: '/hakkimizda',
    team: '/ekibimiz',
    gallery: '/galeri',
    contact: '/iletisim',
    assurance: '/seyahat-guvencesi',
    privacy: '/gizlilik-politikasi',
    dataProtection: '/kvkk-aydinlatma-metni',
    distanceSales: '/mesafeli-satis-sozlesmesi',
    cookiePolicy: '/cerez-politikasi',
  },
}
