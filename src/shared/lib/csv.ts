/**
 * CSV for Excel in Turkish locale: `;` separated (the comma is the decimal mark), UTF-8 with a
 * byte-order mark so Turkish letters open correctly, CRLF line ends.
 */
const BOM = '﻿'
const SEPARATOR = ';'

/** Cells a spreadsheet would run as a formula (CSV injection) get a leading apostrophe. */
function cell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return ''
  let text = String(value)
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text) && !/^[+-]?\d/.test(text)) {
    text = `'${text}`
  }
  return /[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function toCsv(rows: Array<Array<string | number | null | undefined>>): string {
  return BOM + rows.map((row) => row.map(cell).join(SEPARATOR)).join('\r\n') + '\r\n'
}
