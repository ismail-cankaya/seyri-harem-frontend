import { SLUG_PATTERN, slugify } from './slug'

describe('slugify', () => {
  it('writes Turkish titles as plain URL parts', () => {
    expect(slugify('Ocak Umresi 2027')).toBe('ocak-umresi-2027')
    expect(slugify('  İhram’a Giriş: Adım Adım Şükür  ')).toBe('ihram-a-giris-adim-adim-sukur')
    expect(SLUG_PATTERN.test(slugify('Çocuklarla Umre — Öneriler'))).toBe(true)
    expect(SLUG_PATTERN.test('a--b')).toBe(false)
  })
})
