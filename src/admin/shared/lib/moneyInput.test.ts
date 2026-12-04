import { moneyInputValue, parseMoneyInput } from './moneyInput'

describe('parseMoneyInput', () => {
  it.each([
    ['1250', 125000],
    ['1.250', 125000],
    ['1.250,50', 125050],
    ['1250,5', 125050],
    ['1250.50', 125050],
    ['1 250 $', 125000],
    ['1.250.000', 125000000],
  ])('reads %s', (input, minor) => {
    expect(parseMoneyInput(input)).toBe(minor)
  })

  it.each(['', '0', 'abc', '12,345', '-5,,1'])('rejects %s', (input) => {
    expect(parseMoneyInput(input)).toBeNull()
  })

  it('writes minor units back for the field', () => {
    expect(moneyInputValue(125000)).toBe('1250')
    expect(moneyInputValue(125050)).toBe('1250,50')
  })
})
