import { i18n } from '.'

describe('i18n', () => {
  it('serves turkish copy from the common namespace by default', () => {
    expect(i18n.language).toBe('tr')
    expect(i18n.t('brand.tagline')).toBe('Birlikte Vuslata Yolculuk')
  })
})
