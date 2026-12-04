import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { PAYMENT_FILTER_KEYS, parsePaymentFilter, type PaymentFilter } from './filter'

/** Filter in the URL, like the bookings list; the dashboard links here with `?range=thisMonth`. */
export function usePaymentFilter() {
  const [params, setParams] = useSearchParams()
  const filter = useMemo(() => parsePaymentFilter(params), [params])

  const update = useCallback(
    (patch: Partial<PaymentFilter>) =>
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
      ),
    [setParams],
  )

  const reset = useCallback(
    () =>
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          for (const key of PAYMENT_FILTER_KEYS) {
            if (key !== 'range' && key !== 'from' && key !== 'to') next.delete(key)
          }
          return next
        },
        { replace: true },
      ),
    [setParams],
  )

  return { filter, update, reset }
}
