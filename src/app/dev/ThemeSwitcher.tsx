import { useState } from 'react'
import { Palette } from 'lucide-react'
import { applyTheme, readStoredTheme, THEMES, type Theme } from '@/shared/lib/theme'

const LABELS: Record<Theme, string> = {
  haremeyn: 'A: Haremeyn',
  europe: 'B: Europe',
}

/**
 * Draft-only control for comparing the two candidate themes (not localized). Collapsed to a
 * small button so it never covers form controls. Removed in phase 6.
 */
export function ThemeSwitcher() {
  const [theme, setTheme] = useState<Theme>(readStoredTheme)
  const [open, setOpen] = useState(false)

  const select = (next: Theme) => {
    setTheme(next)
    applyTheme(next)
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-1 rounded-full border border-border bg-surface-raised p-1 text-xs shadow-card">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label="Taslak tema seçimi"
        className="grid size-8 place-items-center rounded-full text-ink-muted hover:text-ink"
      >
        <Palette aria-hidden className="size-4" />
      </button>
      {open && (
        <fieldset aria-label="Taslak tema" className="m-0 flex min-w-0 gap-1 border-0 p-0">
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
      )}
    </div>
  )
}
