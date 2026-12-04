import { columnName, crc32, toXlsx } from './xlsx'

/** Reads back the stored zip: file name → text, checking each entry's CRC on the way. */
function unzip(bytes: Uint8Array): Map<string, string> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const decoder = new TextDecoder()
  const files = new Map<string, string>()
  let at = 0
  while (view.getUint32(at, true) === 0x04034b50) {
    const crc = view.getUint32(at + 14, true)
    const size = view.getUint32(at + 18, true)
    const nameLength = view.getUint16(at + 26, true)
    const name = decoder.decode(bytes.subarray(at + 30, at + 30 + nameLength))
    const data = bytes.subarray(at + 30 + nameLength, at + 30 + nameLength + size)
    expect(crc32(data)).toBe(crc)
    files.set(name, decoder.decode(data))
    at += 30 + nameLength + size
  }
  expect(view.getUint32(bytes.length - 22, true)).toBe(0x06054b50)
  expect(view.getUint16(bytes.length - 12, true)).toBe(files.size)
  return files
}

describe('xlsx writer', () => {
  it('writes a workbook Excel can open: parts, sheet names and cells', () => {
    const files = unzip(
      toXlsx([
        {
          name: 'Yolcu listesi',
          rows: [
            ['Ad', 'Doğum tarihi', 'Yaş'],
            ['Ayşe <Öztürk> & Co', '05.05.1970', 56],
          ],
        },
        { name: 'Odalar/1', rows: [['Oda']] },
      ]),
    )
    expect([...files.keys()]).toEqual([
      '[Content_Types].xml',
      '_rels/.rels',
      'xl/workbook.xml',
      'xl/_rels/workbook.xml.rels',
      'xl/styles.xml',
      'xl/worksheets/sheet1.xml',
      'xl/worksheets/sheet2.xml',
    ])
    expect(files.get('xl/workbook.xml')).toContain('<sheet name="Yolcu listesi" sheetId="1"')
    expect(files.get('xl/workbook.xml')).toContain('<sheet name="Odalar 1" sheetId="2"')

    const sheet = files.get('xl/worksheets/sheet1.xml')!
    expect(sheet).toContain('<c r="A1" s="1" t="inlineStr"><is><t xml:space="preserve">Ad</t>')
    expect(sheet).toContain('Ayşe &lt;Öztürk&gt; &amp; Co')
    expect(sheet).toContain('<c r="C2"><v>56</v></c>')
    expect(sheet).toContain('state="frozen"')
  })

  it('keeps formulas as plain text and names columns past Z', () => {
    const sheet = unzip(toXlsx([{ name: 'X', rows: [['A'], ['=HYPERLINK("x")']] }])).get(
      'xl/worksheets/sheet1.xml',
    )!
    expect(sheet).toContain('t="inlineStr"><is><t xml:space="preserve">=HYPERLINK(&quot;x&quot;)')
    expect(sheet).not.toContain('<f>')
    expect([columnName(0), columnName(25), columnName(26), columnName(701)]).toEqual([
      'A',
      'Z',
      'AA',
      'ZZ',
    ])
  })
})
