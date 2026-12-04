import { defaultContact } from '@/shared/config/site'
import { phoneToE164, settingsIssues, type SettingsInput } from './settings'

const valid: SettingsInput = {
  contact: structuredClone(defaultContact),
  holdHours: 48,
  paymentMethods: { whatsapp: true, bankTransfer: false, online: false },
}

describe('settings rules', () => {
  it('reads Turkish phone numbers as people write them', () => {
    expect(phoneToE164('0505 769 07 51')).toBe('+905057690751')
    expect(phoneToE164('+90 (216) 555 12 34')).toBe('+902165551234')
    expect(phoneToE164('5057690751')).toBe('+905057690751')
    expect(phoneToE164('0800 123 45 67')).toBeNull()
    expect(phoneToE164('12345')).toBeNull()
  })

  it('accepts the defaults and names what is wrong', () => {
    expect(settingsIssues(valid)).toEqual([])
    const broken: SettingsInput = {
      contact: {
        ...valid.contact,
        email: 'not-an-email',
        hours: { opens: '8:30', closes: '23:30' },
        social: { ...valid.contact.social, tiktok: 'tiktok.com/x' },
      },
      holdHours: 2,
      paymentMethods: { whatsapp: true, bankTransfer: true, online: false },
    }
    expect(settingsIssues(broken)).toEqual([
      'contact.email',
      'contact.hours.opens',
      'contact.social.tiktok',
      'holdHours',
      'paymentMethods.bankTransfer',
    ])
  })
})
