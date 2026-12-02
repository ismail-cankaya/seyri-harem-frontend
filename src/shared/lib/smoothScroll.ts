import Lenis from 'lenis'

/**
 * Site-wide eased wheel scrolling (Lenis). It eases the window's own scroll, so sticky headers,
 * scroll listeners and ScrollRestoration keep working. Touch keeps the device's native scrolling,
 * and with reduced motion (or where the browser cannot tell, tests) nothing is started.
 */
let lenis: Lenis | null = null
let locks = 0

/** Lower is slower and longer: how much of the remaining distance each frame covers. */
const LERP = 0.08

export function startSmoothScroll(): () => void {
  if (
    lenis ||
    typeof window.matchMedia !== 'function' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return () => {}
  }
  const instance = new Lenis({
    lerp: LERP,
    autoRaf: true,
    // Menus, sheets and other scrollable boxes scroll on their own, natively.
    allowNestedScroll: true,
    // A link click ends any glide still running, so the next page starts where it should.
    stopInertiaOnNavigate: true,
  })
  lenis = instance
  if (locks > 0) instance.stop()
  return () => {
    instance.destroy()
    if (lenis === instance) lenis = null
  }
}

/** Freezes the page behind a menu or sheet; returns the release. Nested locks are counted. */
export function lockScroll(): () => void {
  const { overflow } = document.body.style
  document.body.style.overflow = 'hidden'
  locks += 1
  if (locks === 1) lenis?.stop()
  let released = false
  return () => {
    if (released) return
    released = true
    document.body.style.overflow = overflow
    locks -= 1
    if (locks === 0) lenis?.start()
  }
}
