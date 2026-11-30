import '@/shared/i18n'
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import { resetMockDb } from '@/entities/api'

// Freeze "today" so tour dates (upcoming vs past) stay deterministic. Only Date is faked;
// timers keep running so the mock API's setTimeout responses still resolve.
vi.useFakeTimers({ toFake: ['Date'] })
vi.setSystemTime(new Date('2026-11-30T09:00:00Z'))

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  window.sessionStorage.clear()
  resetMockDb()
})
