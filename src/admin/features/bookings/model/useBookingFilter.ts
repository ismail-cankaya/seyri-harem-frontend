import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { FILTER_KEYS, parseBookingFilter, type BookingFilter } from './filter'

/**
 * The list filter lives in the URL (shareable, survives reload and back). Changes replace the
 * history entry so typing a search does not leave a trail of steps.
 */
export function useBookingFilter() {
  const [params, setParams] = useSearchParams()
  const filter = useMemo(() => parseBookingFilter(params), [params])

  const update = useCallback(
    (patch: Partial<BookingFilter>) => {
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          for (const [key, value] of Object.entries(patch)) {
            if (value === undefined || value === '') next.delete(key)
            else next.set(key, value)
          }
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )

  const reset = useCallback(() => {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        for (const key of FILTER_KEYS) if (key !== 'view') next.delete(key)
        return next
      },
      { replace: true },
    )
  }, [setParams])

  return { filter, update, reset }
}
