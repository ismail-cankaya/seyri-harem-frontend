import { leadBaseSchema, optionalEmail } from './schema'

describe('lead form fields', () => {
  it('normalises the phone and requires consent', () => {
    expect(
      leadBaseSchema.parse({ fullName: 'Ayşe Yılmaz', phone: '0532 111 22 33', consent: true }),
    ).toEqual({ fullName: 'Ayşe Yılmaz', phone: '+905321112233', consent: true })
    const missing = leadBaseSchema.safeParse({ fullName: 'Ay', phone: '123', consent: false })
    expect(missing.error?.issues.map((issue) => issue.message).sort()).toEqual([
      'errors.consent',
      'errors.fullName',
      'errors.phone',
    ])
  })

  it('treats an empty e-mail as no e-mail', () => {
    expect(optionalEmail.parse('')).toBeUndefined()
    expect(optionalEmail.safeParse('yanlis').success).toBe(false)
  })
})
