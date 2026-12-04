import { useSyncExternalStore } from 'react'
import { consentStore, type ConsentChoice } from '@/shared/lib/consent'

type ConsentState = {
  /** null until the visitor decides. */
  choice: ConsentChoice | null
  /** The bar is shown: no decision yet, or reopened from the footer. */
  barOpen: boolean
}

export function useConsent(): ConsentState {
  const raw = useSyncExternalStore(consentStore.subscribe, consentStore.snapshot, () =>
    JSON.stringify({ choice: null, open: false }),
  )
  const { choice, open } = JSON.parse(raw) as { choice: ConsentChoice | null; open: boolean }
  return { choice, barOpen: choice === null || open }
}
