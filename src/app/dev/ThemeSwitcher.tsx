import { useState } from 'react'
import { applyTheme, readStoredTheme, THEMES, type Theme } from '@/shared/lib/theme'

const LABELS: Record<Theme, string> = {
  haremeyn: 'A: Haremeyn',
  europe: 'B: Europe',
}

/** Draft-only control for comparing the two candidate themes (not localized). Removed in phase 6. */
export function ThemeSwitcher() {
  const [theme, setTheme] = useState<Theme>(readStoredTheme)

  const select = (next: Theme) => {
    setTheme(next)
    applyTheme(next)
  }

  return (
    <fieldset
      aria-label="Taslak tema"
      className="fixed bottom-4 left-4 z-50 m-0 flex min-w-0 gap-1 rounded-full border border-border bg-surface-raised p-1 text-xs shadow-card"
    >
      {THEMES.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={theme === option}
          onClick={() => select(option)}
          className={
            theme === option
              ? 'rounded-full bg-primary px-3 py-1.5 font-medium text-on-primary'
              : 'rounded-full px-3 py-1.5 text-ink-muted hover:text-ink'
          }
        >
          {LABELS[option]}
        </button>
      ))}
    </fieldset>
  )
}
