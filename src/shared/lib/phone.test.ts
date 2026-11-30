import { formatTrMobile, normalizeTrMobile, trMobileSchema } from './phone'

describe('turkish mobile numbers', () => {
  it.each(['0505 769 07 51', '505 769 0751', '+90 505 769 07 51', '905057690751'])(
    'normalises %s',
    (input) => {
      expect(normalizeTrMobile(input)).toBe('+905057690751')
    },
  )

  it('rejects landlines and short numbers', () => {
    expect(normalizeTrMobile('0216 123 45 67')).toBeNull()
    expect(normalizeTrMobile('0505 769')).toBeNull()
  })

  it('formats for display and validates through zod', () => {
    expect(formatTrMobile('+905057690751')).toBe('0505 769 07 51')
    expect(trMobileSchema('invalid').safeParse('0532 111 22 33')).toEqual({
      success: true,
      data: '+905321112233',
    })
    expect(trMobileSchema('invalid').safeParse('12').success).toBe(false)
  })
})
