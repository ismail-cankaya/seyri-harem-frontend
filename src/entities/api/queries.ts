import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { LeadInput } from '@/entities/lead'
import type { User } from '@/entities/user'
import type { CreateBookingInput, RegisterInput } from './client'
import { api } from './instance'

/** Query keys in one place so mutations can invalidate precisely. */
export const queryKeys = {
  tours: ['tours'] as const,
  tour: (slug: string) => ['tours', slug] as const,
  session: ['session'] as const,
  myBookings: ['my-bookings'] as const,
  myBooking: (reference: string) => ['my-bookings', reference] as const,
  confirmation: (reference: string) => ['confirmation', reference] as const,
  settings: ['settings'] as const,
  faqs: ['faqs'] as const,
  guides: ['guides'] as const,
  guide: (slug: string) => ['guides', slug] as const,
  packages: ['packages'] as const,
  team: ['team'] as const,
  testimonials: ['testimonials'] as const,
  gallery: ['gallery'] as const,
}

// Tours

export function useToursQuery() {
  return useQuery({ queryKey: queryKeys.tours, queryFn: api.listTours })
}

export function useTourQuery(slug: string) {
  return useQuery({ queryKey: queryKeys.tour(slug), queryFn: () => api.getTour(slug) })
}

// Bookings

export function useCreateBookingMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateBookingInput) => api.createBooking(input),
    onSuccess: (view) => {
      queryClient.setQueryData(queryKeys.confirmation(view.booking.reference), view)
      void queryClient.invalidateQueries({ queryKey: queryKeys.tours })
      void queryClient.invalidateQueries({ queryKey: queryKeys.myBookings })
      void queryClient.invalidateQueries({ queryKey: queryKeys.session })
    },
  })
}

export function useConfirmationQuery(reference: string) {
  return useQuery({
    queryKey: queryKeys.confirmation(reference),
    queryFn: () => api.getConfirmation(reference),
    retry: false,
  })
}

export function useBookingLookupMutation() {
  return useMutation({
    mutationFn: ({ reference, phone }: { reference: string; phone: string }) =>
      api.lookupBooking(reference, phone),
  })
}

export function useMyBookingsQuery(enabled = true) {
  return useQuery({ queryKey: queryKeys.myBookings, queryFn: api.listMyBookings, enabled })
}

export function useMyBookingQuery(reference: string) {
  return useQuery({
    queryKey: queryKeys.myBooking(reference),
    queryFn: () => api.getMyBooking(reference),
    retry: false,
  })
}

// Session

export function useSessionQuery() {
  return useQuery({ queryKey: queryKeys.session, queryFn: api.getSession, staleTime: Infinity })
}

function useSetSession() {
  const queryClient = useQueryClient()
  return (user: User | null) => {
    queryClient.setQueryData(queryKeys.session, user)
    void queryClient.invalidateQueries({ queryKey: queryKeys.myBookings })
  }
}

export function useLoginMutation() {
  const setSession = useSetSession()
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      api.login(email, password),
    onSuccess: setSession,
  })
}

export function useRegisterMutation() {
  const setSession = useSetSession()
  return useMutation({
    mutationFn: (input: RegisterInput) => api.register(input),
    onSuccess: setSession,
  })
}

export function useLogoutMutation() {
  const setSession = useSetSession()
  return useMutation({ mutationFn: api.logout, onSuccess: () => setSession(null) })
}

export function usePasswordResetMutation() {
  return useMutation({ mutationFn: (email: string) => api.requestPasswordReset(email) })
}

export function useUpdateProfileMutation() {
  const setSession = useSetSession()
  return useMutation({
    mutationFn: (input: Pick<User, 'fullName' | 'phone'>) => api.updateProfile(input),
    onSuccess: setSession,
  })
}

// Content

export function useSettingsQuery() {
  return useQuery({ queryKey: queryKeys.settings, queryFn: api.getSettings })
}

export function useFaqsQuery() {
  return useQuery({ queryKey: queryKeys.faqs, queryFn: api.listFaqs })
}

export function useGuidesQuery() {
  return useQuery({ queryKey: queryKeys.guides, queryFn: api.listGuides })
}

export function useGuideQuery(slug: string) {
  return useQuery({ queryKey: queryKeys.guide(slug), queryFn: () => api.getGuide(slug) })
}

export function usePackagesQuery() {
  return useQuery({ queryKey: queryKeys.packages, queryFn: api.listPackages })
}

export function useTeamQuery() {
  return useQuery({ queryKey: queryKeys.team, queryFn: api.listTeam })
}

export function useTestimonialsQuery() {
  return useQuery({ queryKey: queryKeys.testimonials, queryFn: api.listTestimonials })
}

// Leads

export function useCreateLeadMutation() {
  return useMutation({ mutationFn: (input: LeadInput) => api.createLead(input) })
}

export function useGalleryQuery() {
  return useQuery({ queryKey: queryKeys.gallery, queryFn: api.listGallery })
}
