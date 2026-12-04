import { toCsv } from './csv'

describe('toCsv', () => {
  it('writes semicolon rows with a BOM and quotes what needs quoting', () => {
    const csv = toCsv([
      ['Ad', 'Not'],
      ['Ayşe Yılmaz', 'Oda; deniz "manzaralı"'],
      [12.5, null],
    ])
    expect(csv).toBe('﻿Ad;Not\r\nAyşe Yılmaz;"Oda; deniz ""manzaralı"""\r\n12.5;\r\n')
  })

  it('defuses cells a spreadsheet would run as formulas', () => {
    expect(toCsv([['=HYPERLINK("x")', '@SUM(A1)', '-5', '+90 505']])).toBe(
      '﻿"\'=HYPERLINK(""x"")";\'@SUM(A1);-5;+90 505\r\n',
    )
  })
})
