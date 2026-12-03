import { useEffect } from 'react'
import { useLocation } from 'react-router'

/**
 * Scrolls to the element named in the URL hash once `ready` turns true. The router's scroll
 * restoration only finds anchors that exist on arrival; sections drawn after data loads need this.
 */
export function useScrollToHash(ready: boolean) {
  const { hash } = useLocation()
  useEffect(() => {
    if (!ready || !hash) return
    const target = document.getElementById(decodeURIComponent(hash.slice(1)))
    // jsdom has no layout, so scrollIntoView may be missing there.
    target?.scrollIntoView?.({ block: 'start' })
  }, [ready, hash])
}
