import type { UserRole } from '@/entities/user'
import { api } from '@/entities/api'
import { i18n } from '@/shared/i18n'
import { registerAdminResources } from '@/shared/i18n/registerAdminResources'

// Admin copy is registered by the admin chunk at runtime; tests read it before rendering.
registerAdminResources()

const ACCOUNTS: Record<UserRole, { email: string; password: string }> = {
  customer: { email: 'demo@seyriharem.test', password: 'Umre2027!' },
  staff: { email: 'personel@seyriharem.test', password: 'Personel2027!' },
  admin: { email: 'admin@seyriharem.test', password: 'Yonetici2027!' },
}

/** Signs a demo account into the mock API before the route renders. */
export async function signInAs(role: UserRole) {
  const { email, password } = ACCOUNTS[role]
  return api.login(email, password)
}

/** `t` for keys built at runtime in tests. */
export const ta = i18n.t as unknown as (key: string, options?: Record<string, unknown>) => string
