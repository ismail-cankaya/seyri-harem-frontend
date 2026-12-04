import type { AdminApiClient } from './admin'
import type { ApiClient } from './client'

/**
 * Laravel API adapter (`/api/v1`, Sanctum cookie session). Implemented in phase 5; until then
 * every call fails loudly so an accidental `VITE_API_MODE=http` is noticed immediately.
 */
export const httpApi: ApiClient = new Proxy({} as ApiClient, {
  get(_, method) {
    return () =>
      Promise.reject(new Error(`httpApi.${String(method)} is not implemented yet (phase 5)`))
  },
})

/** Admin endpoints (`/api/v1/admin/*`), implemented with the backend in phase 7. */
export const httpAdminApi: AdminApiClient = new Proxy({} as AdminApiClient, {
  get(_, method) {
    return () =>
      Promise.reject(
        new Error(`httpAdminApi.${String(method)} is not implemented yet (backend phases)`),
      )
  },
})
