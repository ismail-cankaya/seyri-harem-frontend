import admin from '@/locales/tr/admin.json'
import adminBookings from '@/locales/tr/adminBookings.json'
import adminCalendar from '@/locales/tr/adminCalendar.json'
import adminContent from '@/locales/tr/adminContent.json'
import adminCustomers from '@/locales/tr/adminCustomers.json'
import adminDashboard from '@/locales/tr/adminDashboard.json'
import adminManifest from '@/locales/tr/adminManifest.json'
import adminPayments from '@/locales/tr/adminPayments.json'
import adminRooming from '@/locales/tr/adminRooming.json'
import adminSettings from '@/locales/tr/adminSettings.json'
import adminTours from '@/locales/tr/adminTours.json'

/**
 * Admin panel copy. Kept out of `resources` so the visitor bundle never carries it: the admin
 * chunk imports this file and registers the namespaces when the panel opens
 * (`registerAdminResources`). Add each new admin namespace here.
 */
export const adminResources = {
  tr: {
    admin,
    adminBookings,
    adminCalendar,
    adminContent,
    adminCustomers,
    adminDashboard,
    adminManifest,
    adminPayments,
    adminRooming,
    adminSettings,
    adminTours,
  },
} as const
