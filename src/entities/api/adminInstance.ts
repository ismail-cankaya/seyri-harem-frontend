import type { AdminApiClient } from './admin'

let client: Promise<AdminApiClient> | null = null

/** Loaded on the first panel call, so neither the site nor its mock carries admin code. */
function load(): Promise<AdminApiClient> {
  client ??=
    import.meta.env.VITE_API_MODE === 'http'
      ? import('./http').then((module) => module.httpAdminApi)
      : import('./mock/adminAdapter').then((module) => module.mockAdminApi)
  return client
}

export const adminApi: AdminApiClient = new Proxy({} as AdminApiClient, {
  get(_, method: keyof AdminApiClient) {
    return (...args: unknown[]) =>
      load().then((adapter) => (adapter[method] as (...a: unknown[]) => unknown)(...args))
  },
})
