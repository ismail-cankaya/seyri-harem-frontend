import { Navigate } from 'react-router'
import { adminHref } from '@/admin/shared/routing'

/** `/admin/content` opens the campaign strip, the content staff change most often. */
export function ContentIndexPage() {
  return <Navigate to={adminHref('contentAnnouncement')} replace />
}
