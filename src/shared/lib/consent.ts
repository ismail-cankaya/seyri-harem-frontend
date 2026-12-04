/**
 * Cookie and third-party content consent. Necessary storage (session, booking draft) needs no
 * consent; `media` covers embeds that set their own cookies (Google Maps, later videos). The
 * choice itself is stored in localStorage: it holds no personal data.
 */
export type ConsentChoice = { media: boolean }

type Stored = ConsentChoice & { version: 1; decidedAt: string }

const KEY = 'sh-consent'
const listeners = new Set<() => void>()
let reopened = false

function read(): Stored | null {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Stored>
    return parsed.version === 1 && typeof parsed.media === 'boolean' ? (parsed as Stored) : null
  } catch {
    return null
  }
}

function emit() {
  for (const listener of listeners) listener()
}

export const consentStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY) listener()
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  },
  /** Serialised snapshot so useSyncExternalStore compares by value. */
  snapshot(): string {
    const stored = read()
    return JSON.stringify({ choice: stored ? { media: stored.media } : null, open: reopened })
  },
  save(choice: ConsentChoice) {
    const stored: Stored = { version: 1, decidedAt: new Date().toISOString(), ...choice }
    try {
      window.localStorage.setItem(KEY, JSON.stringify(stored))
    } catch {
      // Private mode or full storage: the choice holds for this page view only.
    }
    reopened = false
    emit()
  },
  /** "Çerez tercihleri" in the footer: show the bar again with the current choice. */
  reopen() {
    reopened = true
    emit()
  },
  /** Close the reopened bar without changing the stored choice. */
  dismiss() {
    reopened = false
    emit()
  },
}
