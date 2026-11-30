/** Locales with a public route table. Only TR is enabled for now (ADR-0006). */
export const LOCALES = ['tr'] as const
export type Locale = (typeof LOCALES)[number]

/** The default locale has no URL prefix; every other locale is served under /<locale>. */
export const DEFAULT_LOCALE: Locale = 'tr'
