import type { ApiClient } from './client'

let client: Promise<ApiClient> | null = null

/**
 * `VITE_API_MODE=mock|http` (default mock) picks the adapter; the UI never knows which.
 * The adapter is loaded on the first call so mock data never sits in the initial bundle.
 */
function load(): Promise<ApiClient> {
  client ??=
    import.meta.env.VITE_API_MODE === 'http'
      ? import('./http').then((module) => module.httpApi)
      : import('./mock/adapter').then((module) => module.mockApi)
  return client
}

export const api: ApiClient = new Proxy({} as ApiClient, {
  get(_, method: keyof ApiClient) {
    return (...args: unknown[]) =>
      load().then((adapter) => (adapter[method] as (...a: unknown[]) => unknown)(...args))
  },
})
