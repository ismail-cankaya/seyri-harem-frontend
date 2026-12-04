import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { BookingStatus } from '@/entities/booking'
import type {
  AnnouncementInput,
  Faq,
  FaqInput,
  GuideInput,
  SettingsInput,
  SiteSettings,
  Testimonial,
  TestimonialInput,
} from '@/entities/content'
import type { TourStatus } from '@/entities/tour'
import type {
  AdminBookingDetail,
  AdminCreateBookingInput,
  AdminTourDetail,
  AdminTourRoster,
  ExportRecord,
  InvitePanelUserInput,
  PanelUser,
  RecordPaymentInput,
  TourInput,
} from './admin'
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
  tour: (id: string) => ['admin', 'tour', id] as const,
  hotels: ['admin', 'hotels'] as const,
  roster: (tourId: string) => ['admin', 'roster', tourId] as const,
  customers: ['admin', 'customers'] as const,
  customer: (id: string) => ['admin', 'customer', id] as const,
  panelUsers: ['admin', 'panel-users'] as const,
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

export function useAdminTourQuery(id: string) {
  return useQuery({
    queryKey: adminQueryKeys.tour(id),
    queryFn: () => adminApi.getTour(id),
    ...live,
  })
}

/** The hotel catalog changes rarely; one fetch per panel session is enough. */
export function useHotelsQuery() {
  return useQuery({
    queryKey: adminQueryKeys.hotels,
    queryFn: adminApi.listHotels,
    staleTime: Infinity,
  })
}

/** A tour changed: its screen updates at once; panel lists and the site's tour pages refresh. */
function useTourMutation<TInput>(run: (input: TInput) => Promise<AdminTourDetail>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: run,
    onSuccess: (detail) => {
      client.setQueryData(adminQueryKeys.tour(detail.tour.id), detail)
      void client.invalidateQueries({
        queryKey: adminQueryKeys.root,
        predicate: (query) => query.queryKey[1] !== 'tour' || query.queryKey[2] !== detail.tour.id,
      })
      void client.invalidateQueries({ queryKey: queryKeys.tours })
    },
  })
}

export function useCreateTourMutation() {
  return useTourMutation((input: TourInput) => adminApi.createTour(input))
}

export function useUpdateTourMutation(id: string) {
  return useTourMutation((input: TourInput) => adminApi.updateTour(id, input))
}

export function useTourStatusMutation(id: string) {
  return useTourMutation((status: TourStatus) => adminApi.setTourStatus(id, status))
}

export function useRosterQuery(tourId: string) {
  return useQuery({
    queryKey: adminQueryKeys.roster(tourId),
    queryFn: () => adminApi.getRoster(tourId),
    ...live,
  })
}

/** Rooming changes touch only the roster and the activity log. */
function useRosterMutation<TInput>(
  tourId: string,
  run: (input: TInput) => Promise<AdminTourRoster>,
) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: run,
    onSuccess: (roster) => {
      client.setQueryData(adminQueryKeys.roster(tourId), roster)
      void client.invalidateQueries({ queryKey: ['admin', 'activity'] })
    },
  })
}

export function useAssignRoomMutation(tourId: string) {
  return useRosterMutation(tourId, (input: { guestKey: string; roomKey: string | null }) =>
    adminApi.assignRoom(tourId, input.guestKey, input.roomKey),
  )
}

export function useAutoPlaceMutation(tourId: string) {
  return useRosterMutation(tourId, () => adminApi.autoPlaceRooming(tourId))
}

/** Writes an export to the activity log; the download itself never waits for it. */
export function useLogExport() {
  const client = useQueryClient()
  return (record: ExportRecord) => {
    void adminApi
      .logExport(record)
      .then(() => client.invalidateQueries({ queryKey: ['admin', 'activity'] }))
      .catch(() => undefined)
  }
}

export function useCustomersQuery() {
  return useQuery({ queryKey: adminQueryKeys.customers, queryFn: adminApi.listCustomers, ...live })
}

export function useCustomerQuery(id: string) {
  return useQuery({
    queryKey: adminQueryKeys.customer(id),
    queryFn: () => adminApi.getCustomer(id),
    ...live,
  })
}

// Content and settings: the panel reads the visitor queries, so a write updates the site's
// cache directly.

function useContentWrite<TVariables, TResult>(
  write: (variables: TVariables) => Promise<TResult>,
  queryKey: readonly unknown[],
) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: write,
    onSuccess: (result) => {
      client.setQueryData(queryKey, result)
      void client.invalidateQueries({ queryKey: ['admin', 'activity'] })
    },
  })
}

export function useSaveFaqMutation() {
  return useContentWrite<{ input: FaqInput; id?: string }, Faq[]>(
    ({ input, id }) => adminApi.saveFaq(input, id),
    queryKeys.faqs,
  )
}

export function useDeleteFaqMutation() {
  return useContentWrite<string, Faq[]>((id) => adminApi.deleteFaq(id), queryKeys.faqs)
}

export function useMoveFaqMutation() {
  return useContentWrite<{ id: string; direction: 'up' | 'down' }, Faq[]>(
    ({ id, direction }) => adminApi.moveFaq(id, direction),
    queryKeys.faqs,
  )
}

export function useSaveGuideMutation() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ input, slug }: { input: GuideInput; slug?: string }) =>
      adminApi.saveGuide(input, slug),
    onSuccess: (guides) => {
      client.setQueryData(queryKeys.guides, guides)
      // Each guide's own page is cached by slug.
      for (const guide of guides) client.setQueryData(queryKeys.guide(guide.slug), guide)
      void client.invalidateQueries({ queryKey: ['admin', 'activity'] })
    },
  })
}

export function useDeleteGuideMutation() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (slug: string) => adminApi.deleteGuide(slug),
    onSuccess: (guides, slug) => {
      client.setQueryData(queryKeys.guides, guides)
      client.removeQueries({ queryKey: queryKeys.guide(slug) })
      void client.invalidateQueries({ queryKey: ['admin', 'activity'] })
    },
  })
}

export function useSaveTestimonialMutation() {
  return useContentWrite<{ input: TestimonialInput; id?: string }, Testimonial[]>(
    ({ input, id }) => adminApi.saveTestimonial(input, id),
    queryKeys.testimonials,
  )
}

export function useDeleteTestimonialMutation() {
  return useContentWrite<string, Testimonial[]>(
    (id) => adminApi.deleteTestimonial(id),
    queryKeys.testimonials,
  )
}

export function useUpdateAnnouncementMutation() {
  return useContentWrite<AnnouncementInput | null, SiteSettings>(
    (input) => adminApi.updateAnnouncement(input),
    queryKeys.settings,
  )
}

// Settings and panel accounts

export function useUpdateSettingsMutation() {
  return useContentWrite<SettingsInput, SiteSettings>(
    (input) => adminApi.updateSettings(input),
    queryKeys.settings,
  )
}

export function usePanelUsersQuery() {
  return useQuery({ queryKey: adminQueryKeys.panelUsers, queryFn: adminApi.listPanelUsers })
}

export function useInvitePanelUserMutation() {
  return useContentWrite<InvitePanelUserInput, PanelUser[]>(
    (input) => adminApi.invitePanelUser(input),
    adminQueryKeys.panelUsers,
  )
}

export function useSetPanelUserRoleMutation() {
  return useContentWrite<{ id: string; role: PanelUser['role'] | null }, PanelUser[]>(
    ({ id, role }) => adminApi.setPanelUserRole(id, role),
    adminQueryKeys.panelUsers,
  )
}
