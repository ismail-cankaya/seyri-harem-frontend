import { useEffect, useRef, useState, type RefObject } from 'react'

export type ScrollProgress = {
  /** 0 when the block's top reaches the line, 1 when its bottom does. */
  progress: number
  /** Index of the last marker whose top has crossed the line; -1 before the first. */
  reached: number
}

/**
 * Tracks how far a block has scrolled past a horizontal line at `line` of the viewport height
 * (0.5 = middle). Updates once per animation frame. With reduced motion, or where the browser
 * cannot tell (tests), everything is reported as reached so nothing waits on scrolling.
 */
export function useScrollProgress(
  block: RefObject<HTMLElement | null>,
  markers: RefObject<Array<HTMLElement | null>>,
  line = 0.5,
): ScrollProgress {
  const [state, setState] = useState<ScrollProgress>({ progress: 0, reached: -1 })
  const frame = useRef(0)

  useEffect(() => {
    const settled =
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const update = () => {
      frame.current = 0
      const el = block.current
      if (!el) return
      const count = markers.current?.length ?? 0
      if (settled) {
        setState({ progress: 1, reached: count - 1 })
        return
      }
      const y = window.innerHeight * line
      const rect = el.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, (y - rect.top) / (rect.height || 1)))
      let reached = -1
      markers.current?.forEach((marker, index) => {
        if (marker && marker.getBoundingClientRect().top + marker.offsetHeight / 2 <= y) {
          reached = index
        }
      })
      setState((prev) =>
        prev.progress === progress && prev.reached === reached ? prev : { progress, reached },
      )
    }
    const schedule = () => {
      if (!frame.current) frame.current = requestAnimationFrame(update)
    }

    schedule()
    if (!settled) {
      window.addEventListener('scroll', schedule, { passive: true })
      window.addEventListener('resize', schedule)
    }
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame.current)
      // StrictMode re-runs the effect; a stale id would block the next schedule.
      frame.current = 0
    }
  }, [block, markers, line])

  return state
}
