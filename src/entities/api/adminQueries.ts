import { useQuery } from '@tanstack/react-query'
import { adminApi } from './adminInstance'

/** Admin query keys share the `admin` root so a mutation can refresh the whole panel. */
export const adminQueryKeys = {
  root: ['admin'] as const,
  tours: ['admin', 'tours'] as const,
  bookings: ['admin', 'bookings'] as const,
  payments: ['admin', 'payments'] as const,
  activity: (limit?: number) => ['admin', 'activity', limit ?? 'all'] as const,
}

/** Panel lists refresh when the window regains focus: staff keep the panel open all day. */
const live = { refetchOnWindowFocus: true, staleTime: 30_000 } as const

export function useAdminToursQuery() {
  return useQuery({ queryKey: adminQueryKeys.tours, queryFn: adminApi.listTours, ...live })
}

export function useAdminBookingsQuery() {
  return useQuery({ queryKey: adminQueryKeys.bookings, queryFn: adminApi.listBookings, ...live })
}

export function useAdminPaymentsQuery() {
  return useQuery({ queryKey: adminQueryKeys.payments, queryFn: adminApi.listPayments, ...live })
}

export function useActivityQuery(limit?: number) {
  return useQuery({
    queryKey: adminQueryKeys.activity(limit),
    queryFn: () => adminApi.listActivity(limit),
    ...live,
  })
}
