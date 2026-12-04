/**
 * Preparation checklist: ids of the items the visitor ticked, kept in this browser only (no
 * personal data). Item texts live in locales/tr/guides.json under `preparation.groups`.
 */
export const CHECKLIST_GROUPS = {
  documents: ['passport', 'photos', 'idCard', 'vaccine', 'health', 'emergency'],
  luggage: [
    'ihram',
    'shoes',
    'shoeBag',
    'medicine',
    'unscented',
    'clothes',
    'adapter',
    'bottle',
    'beltBag',
  ],
} as const

export type ChecklistGroup = keyof typeof CHECKLIST_GROUPS

export const TIMELINE = ['day60', 'day30', 'day7', 'day0'] as const

const KEY = 'sh-preparation-checklist'

export function readChecked(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

export function writeChecked(ids: string[]): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(ids))
  } catch {
    // storage blocked: ticks last for this page view
  }
}
