import { useSyncExternalStore } from 'react'

/** True once the page has scrolled past `offset` pixels. */
export function useScrolled(offset = 24): boolean {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener('scroll', onChange, { passive: true })
      return () => window.removeEventListener('scroll', onChange)
    },
    () => window.scrollY > offset,
    () => false,
  )
}
