/**
 * Accepts only same-site paths for post-login redirects ("/hesabim", not "//evil.test" or
 * "https://…"), so `?returnTo=` cannot be used as an open redirect.
 */
export function safeReturnTo(value: string | null | undefined, fallback: string): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return fallback
  }
  return value
}
