import { lazy, type ReactNode } from 'react'
import { Route, Routes } from 'react-router'
import type { Permission } from '@/entities/user'
import { registerAdminResources } from '@/shared/i18n/registerAdminResources'
import { adminRoutePattern, type AdminRouteKey } from '@/admin/shared/routing'
import { AdminLayout } from './AdminLayout'
import { AdminLoginPage } from './AdminLoginPage'
import { AdminNotFound } from './AdminNotFound'
import { RequirePermission, RequireStaff } from './RequireStaff'

// The admin copy travels with this chunk, never with the visitor bundle.
registerAdminResources()

const DashboardPage = lazy(async () => ({
  default: (await import('@/admin/features/dashboard')).DashboardPage,
}))

const CalendarPage = lazy(async () => ({
  default: (await import('@/admin/features/calendar')).CalendarPage,
}))

const BookingsPage = lazy(async () => ({
  default: (await import('@/admin/features/bookings')).BookingsPage,
}))

const BookingDetailPage = lazy(async () => ({
  default: (await import('@/admin/features/bookings')).BookingDetailPage,
}))

const NewBookingPage = lazy(async () => ({
  default: (await import('@/admin/features/bookings')).NewBookingPage,
}))

const ToursPage = lazy(async () => ({
  default: (await import('@/admin/features/tours')).ToursPage,
}))

const NewTourPage = lazy(async () => ({
  default: (await import('@/admin/features/tours')).NewTourPage,
}))

const TourEditPage = lazy(async () => ({
  default: (await import('@/admin/features/tours')).TourEditPage,
}))

const ManifestPage = lazy(async () => ({
  default: (await import('@/admin/features/manifest')).ManifestPage,
}))

const RoomingPage = lazy(async () => ({
  default: (await import('@/admin/features/rooming')).RoomingPage,
}))

const PaymentsPage = lazy(async () => ({
  default: (await import('@/admin/features/payments')).PaymentsPage,
}))

const CustomersPage = lazy(async () => ({
  default: (await import('@/admin/features/customers')).CustomersPage,
}))

const CustomerDetailPage = lazy(async () => ({
  default: (await import('@/admin/features/customers')).CustomerDetailPage,
}))

const content = (
  name:
    | 'AnnouncementPage'
    | 'ContentIndexPage'
    | 'FaqContentPage'
    | 'GuidesContentPage'
    | 'TestimonialsContentPage',
) => lazy(async () => ({ default: (await import('@/admin/features/content'))[name] }))

const ContentIndexPage = content('ContentIndexPage')
const AnnouncementPage = content('AnnouncementPage')
const FaqContentPage = content('FaqContentPage')
const GuidesContentPage = content('GuidesContentPage')
const TestimonialsContentPage = content('TestimonialsContentPage')

const SettingsPage = lazy(async () => ({
  default: (await import('@/admin/features/settings')).SettingsPage,
}))

type Screen = { key: AdminRouteKey; element: ReactNode }

/**
 * Screens grouped by the permission they need. Feature pages are lazy (one chunk per admin
 * feature) and imported through each feature's public API.
 */
const SCREENS: Array<{ permission: Permission; screens: Screen[] }> = [
  {
    permission: 'panel.access',
    screens: [
      { key: 'dashboard', element: <DashboardPage /> },
      { key: 'calendar', element: <CalendarPage /> },
    ],
  },
  {
    permission: 'bookings.manage',
    screens: [
      { key: 'bookings', element: <BookingsPage /> },
      { key: 'bookingNew', element: <NewBookingPage /> },
      { key: 'bookingDetail', element: <BookingDetailPage /> },
      { key: 'manifest', element: <ManifestPage /> },
      { key: 'rooming', element: <RoomingPage /> },
      { key: 'customers', element: <CustomersPage /> },
      { key: 'customerDetail', element: <CustomerDetailPage /> },
    ],
  },
  {
    permission: 'payments.record',
    screens: [{ key: 'payments', element: <PaymentsPage /> }],
  },
  {
    permission: 'tours.manage',
    screens: [
      { key: 'tours', element: <ToursPage /> },
      { key: 'tourNew', element: <NewTourPage /> },
      { key: 'tourEdit', element: <TourEditPage /> },
    ],
  },
  {
    permission: 'content.manage',
    screens: [
      { key: 'content', element: <ContentIndexPage /> },
      { key: 'contentAnnouncement', element: <AnnouncementPage /> },
      { key: 'contentFaq', element: <FaqContentPage /> },
      { key: 'contentGuides', element: <GuidesContentPage /> },
      { key: 'contentTestimonials', element: <TestimonialsContentPage /> },
    ],
  },
  {
    permission: 'settings.manage',
    screens: [{ key: 'settings', element: <SettingsPage /> }],
  },
]

/** The panel, mounted by the visitor app's lazy `/admin/*` route. */
export function AdminApp() {
  return (
    <Routes>
      <Route path={adminRoutePattern('login')} element={<AdminLoginPage />} />
      <Route element={<RequireStaff />}>
        <Route element={<AdminLayout />}>
          {SCREENS.map(({ permission, screens }) => (
            <Route key={permission} element={<RequirePermission permission={permission} />}>
              {screens.map(({ key, element }) => (
                <Route
                  key={key}
                  index={key === 'dashboard'}
                  path={key === 'dashboard' ? undefined : adminRoutePattern(key)}
                  element={element}
                />
              ))}
            </Route>
          ))}
          <Route path="*" element={<AdminNotFound />} />
        </Route>
      </Route>
    </Routes>
  )
}
