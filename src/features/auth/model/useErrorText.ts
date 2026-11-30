import { useTranslation } from 'react-i18next'

/**
 * Schema errors carry i18n keys from the `auth` namespace (e.g. "errors.phone"). This turns such
 * a key into text; zod messages are plain strings, so the key cannot be typed more narrowly.
 */
export function useErrorText(): (key: string | undefined) => string | undefined {
  const { t } = useTranslation('auth')
  const translate = t as unknown as (key: string) => string
  return (key) => (key ? translate(key) : undefined)
}
