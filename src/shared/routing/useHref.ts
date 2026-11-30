import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { href, type RouteParams, type RouteQuery } from './href'
import { DEFAULT_LOCALE, LOCALES, type Locale } from './locales'
import type { RouteKey } from './routes'

export function useLocale(): Locale {
  const { i18n } = useTranslation()
  const language = i18n.language as Locale
  return LOCALES.includes(language) ? language : DEFAULT_LOCALE
}

/** `href` bound to the active locale. */
export function useLocalizedHref() {
  const locale = useLocale()
  return useCallback(
    (key: RouteKey, params?: RouteParams, options?: { query?: RouteQuery; hash?: string }) =>
      href(key, params, { ...options, locale }),
    [locale],
  )
}
