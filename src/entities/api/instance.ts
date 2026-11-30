import type { ApiClient } from './client'
import { httpApi } from './http'
import { mockApi } from './mock/adapter'

/** `VITE_API_MODE=mock|http` (default mock) picks the adapter; the UI never knows which. */
export const api: ApiClient = import.meta.env.VITE_API_MODE === 'http' ? httpApi : mockApi
