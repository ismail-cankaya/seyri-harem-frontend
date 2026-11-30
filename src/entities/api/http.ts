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
