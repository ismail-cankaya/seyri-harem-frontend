import { applyTheme, DEFAULT_THEME, isTheme, readStoredTheme } from './theme'

describe('theme', () => {
  beforeEach(() => {
    window.localStorage.clear()
    delete document.documentElement.dataset.theme
  })

  it('falls back to the default theme when nothing is stored', () => {
    expect(readStoredTheme()).toBe(DEFAULT_THEME)
  })

  it('applies the theme to <html> and persists it', () => {
    applyTheme('europe')
    expect(document.documentElement.dataset.theme).toBe('europe')
    expect(readStoredTheme()).toBe('europe')
  })

  it('ignores unknown stored values', () => {
    window.localStorage.setItem('sh-theme', 'neon')
    expect(readStoredTheme()).toBe(DEFAULT_THEME)
    expect(isTheme('neon')).toBe(false)
  })
})
