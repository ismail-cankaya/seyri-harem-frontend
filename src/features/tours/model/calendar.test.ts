import { monthGrid, shiftMonth } from './calendar'
import { parseSearch, searchToQuery } from './search'

describe('calendar helpers', () => {
  it('builds monday-first weeks', () => {
    // 1 January 2027 is a Friday → four empty cells before it.
    const weeks = monthGrid('2027-01')
    expect(weeks[0]).toEqual([null, null, null, null, '2027-01-01', '2027-01-02', '2027-01-03'])
    expect(weeks.flat().filter(Boolean)).toHaveLength(31)
    expect(weeks.every((week) => week.length === 7)).toBe(true)
  })

  it('shifts months across years', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2027-01', -1)).toBe('2026-12')
  })
})

describe('tour search params', () => {
  it('round-trips through the URL and clamps bad values', () => {
    const search = parseSearch(
      new URLSearchParams('month=2027-01&package=premium&adults=40&children=-2&view=list'),
    )
    expect(search).toMatchObject({
      month: '2027-01',
      package: 'premium',
      adults: 9,
      children: 0,
      view: 'list',
    })
    expect(searchToQuery({ ...search, adults: 2 })).toMatchObject({
      adults: undefined,
      view: 'list',
    })
    expect(parseSearch(new URLSearchParams('package=luxury&month=jan'))).toMatchObject({
      package: null,
      month: null,
    })
  })
})
