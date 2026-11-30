import { Navigate } from 'react-router'
import { useLocalizedHref } from '@/shared/routing'

/** `/paketler` merged into the tours page in phase 2; old links land on the package view. */
export function PackagesRedirect() {
  const localizedHref = useLocalizedHref()
  return <Navigate to={localizedHref('tours')} replace />
}
