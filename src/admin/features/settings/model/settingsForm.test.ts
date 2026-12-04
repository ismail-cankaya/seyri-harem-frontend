import { settings } from '@/mocks/content'
import { settingsIssues } from '@/entities/content'
import { settingsInput, settingsSchema, settingsValues } from './settingsForm'

describe('settings form', () => {
  it('round-trips the saved settings into a valid input', () => {
    const values = settingsSchema.parse(settingsValues(settings))
    const input = settingsInput(values, settings)
    expect(input.contact).toEqual(settings.contact)
    expect(input.holdHours).toBe(settings.holdHours)
    expect(settingsIssues(input)).toEqual([])
  })

  it('names the fields people get wrong', () => {
    const result = settingsSchema.safeParse({
      ...settingsValues(settings),
      phone: '123',
      opens: '8.30',
      instagram: 'instagram.com/x',
      holdHours: '200',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues.map((issue) => [issue.path[0], issue.message])).toEqual([
      ['phone', 'errors.phone'],
      ['opens', 'errors.time'],
      ['instagram', 'errors.url'],
      ['holdHours', 'errors.holdHours'],
    ])
  })
})
