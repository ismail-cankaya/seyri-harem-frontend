import { site, telHref, whatsappHref } from './site'

describe('site config', () => {
  it('builds a tel link from the e164 number', () => {
    expect(telHref()).toBe('tel:+905057690751')
  })

  it('builds wa.me links with an encoded message', () => {
    expect(whatsappHref()).toBe('https://wa.me/905057690751')
    expect(whatsappHref('Merhaba, SH-7K4M2Q hakkında')).toBe(
      'https://wa.me/905057690751?text=Merhaba%2C%20SH-7K4M2Q%20hakk%C4%B1nda',
    )
  })

  it('keeps the displayed phone consistent with the dialled number', () => {
    const displayedDigits = site.phone.display.replace(/\D/g, '').replace(/^0/, '')
    expect(site.phone.e164.endsWith(displayedDigits)).toBe(true)
  })
})
