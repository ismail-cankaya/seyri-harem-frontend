import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { BookingStatus } from '@/entities/booking'
import type { AdminBookingDetail, AdminCreateBookingInput, RecordPaymentInput } from './admin'
import { adminApi } from './adminInstance'
import { queryKeys } from './queries'

/** Admin query keys share the `admin` root so a mutation can refresh the whole panel. */
export const adminQueryKeys = {
  root: ['admin'] as const,
  tours: ['admin', 'tours'] as const,
  bookings: ['admin', 'bookings'] as const,
  payments: ['admin', 'payments'] as const,
  activity: (limit?: number) => ['admin', 'activity', limit ?? 'all'] as const,
  booking: (reference: string) => ['admin', 'booking', reference] as const,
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

export function useAdminBookingQuery(reference: string) {
  return useQuery({
    queryKey: adminQueryKeys.booking(reference),
    queryFn: () => adminApi.getBooking(reference),
    ...live,
  })
}

/**
 * A booking changed: show the new detail at once, then refresh every panel list and the site's
 * availability (a payment, a cancellation or a revived hold moves seats).
 */
function useBookingMutation<TInput>(
  reference: string,
  run: (input: TInput) => Promise<AdminBookingDetail>,
) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: run,
    onSuccess: (detail) => {
      client.setQueryData(adminQueryKeys.booking(reference), detail)
      void client.invalidateQueries({
        queryKey: adminQueryKeys.root,
        predicate: (query) => query.queryKey[1] !== 'booking' || query.queryKey[2] !== reference,
      })
      void client.invalidateQueries({ queryKey: queryKeys.tours })
    },
  })
}

export function useRecordPaymentMutation(reference: string) {
  return useBookingMutation(reference, (input: RecordPaymentInput) =>
    adminApi.recordPayment(reference, input),
  )
}

export function useChangeStatusMutation(reference: string) {
  return useBookingMutation(reference, (input: { to: BookingStatus; reason?: string }) =>
    adminApi.changeStatus(reference, input.to, input.reason),
  )
}

export function useExtendHoldMutation(reference: string) {
  return useBookingMutation(reference, (hours: number) => adminApi.extendHold(reference, hours))
}

export function useAddNoteMutation(reference: string) {
  return useBookingMutation(reference, (text: string) => adminApi.addNote(reference, text))
}

/** A phone booking: lists, the calendar and the site's availability all move. */
export function useCreateAdminBookingMutation() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: AdminCreateBookingInput) => adminApi.createBooking(input),
    onSuccess: (detail) => {
      client.setQueryData(adminQueryKeys.booking(detail.booking.reference), detail)
      void client.invalidateQueries({ queryKey: adminQueryKeys.root })
      void client.invalidateQueries({ queryKey: queryKeys.tours })
    },
  })
}
