// 엑셀·CSV 파일 → 시트마다 붙여 넣기와 같은 글(탭으로 나눈 표)
import { isLink } from './qr-core.ts'
import type { WorkSheet } from 'xlsx'

export type Sheet = { name: string; text: string }
export const sheetFile = /\.(xlsx|xlsm|xlsb|xls|ods|csv|tsv|txt)$/i
const mostRows = 5000

function decodeText(buffer: ArrayBuffer): string {
  const head = new Uint8Array(buffer, 0, Math.min(2, buffer.byteLength))
  if (head[0] === 0xff && head[1] === 0xfe) return new TextDecoder('utf-16le').decode(buffer)
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer)
  } catch {
    // 한국어 Windows 엑셀이 저장한 csv는 EUC-KR(CP949)인 경우가 많다.
    return new TextDecoder('euc-kr').decode(buffer)
  }
}
const quote = (s: string) => (/[\t\n\r]|^"/.test(s) ? `"${s.replace(/"/g, '""')}"` : s)

export async function readSheets(file: File): Promise<Sheet[]> {
  const buffer = await file.arrayBuffer()
  if (/\.(tsv|txt)$/i.test(file.name)) {
    const text = decodeText(buffer).replace(/^\uFEFF/, '')
    return text.trim() ? [{ name: file.name, text }] : []
  }
  // 이름만 엑셀인 파일은 라이브러리가 아무 글자나 표로 읽어 버리므로 먼저 거른다. (.xls는 웹 표를 저장한 것도 있어 그대로 둔다)
  const [a = 0, b = 0] = new Uint8Array(buffer, 0, Math.min(2, buffer.byteLength))
  const zipOrOle = (a === 0x50 && b === 0x4b) || (a === 0xd0 && b === 0xcf)
  if (/\.(xlsx|xlsm|xlsb|ods)$/i.test(file.name) && !zipOrOle) throw new Error('not a workbook')
  const XLSX = await import('xlsx')
  const book = /\.csv$/i.test(file.name) || file.type === 'text/csv'
    ? XLSX.read(decodeText(buffer), { type: 'string', raw: true })
    : XLSX.read(buffer, { type: 'array' })
  const table = (ws: WorkSheet) => {
    if (!ws['!ref']) return []
    const area = XLSX.utils.decode_range(ws['!ref'])
    const rows: { cells: string[]; link: string }[] = []
    for (let r = area.s.r; r <= Math.min(area.e.r, area.s.r + 100_000) && rows.length < mostRows; r++) {
      let link = ''
      const cells: string[] = []
      for (let c = area.s.c; c <= Math.min(area.e.c, area.s.c + 60); c++) {
        const cell = ws[XLSX.utils.encode_cell({ r, c })]
        const target: string = cell?.l?.Target ?? ''
        if (!link && /^https?:\/\//i.test(target)) link = target
        // 자릿수가 많은 번호가 1.23E+11로 바뀌지 않게 한다.
        const plain = cell?.t === 'n' && Number.isSafeInteger(cell.v) && (!cell.z || cell.z === 'General')
        cells.push(!cell || cell.t === 'z' || cell.t === 'e' ? '' : plain ? String(cell.v) : String(cell.w ?? XLSX.utils.format_cell(cell)).trim())
      }
      while (cells.length && !cells[cells.length - 1]) cells.pop()
      if (cells.length) rows.push({ cells, link })
    }
    // '바로가기' 같은 글자에 주소를 걸어 둔 표: 적힌 주소가 하나도 없으면 걸린 주소를 뒤에 붙인다.
    const linked = !rows.some(({ cells }) => cells.some(isLink)) && rows.some((row) => row.link)
    const width = Math.max(0, ...rows.map((row) => row.cells.length))
    // 첫 줄에만 링크가 없으면 제목 줄이다. 붙인 열에도 제목을 달아야 그 열을 내용으로 고른다.
    const title = rows.length > 1 && !rows[0].link && Boolean(rows[1].link)
    return rows.map(({ cells, link }, i) => {
      const more = link || (title && i === 0 ? 'URL' : '')
      return linked && more ? [...cells, ...Array<string>(width - cells.length).fill(''), more] : cells
    })
  }
  return book.SheetNames
    .map((name) => ({ name, text: table(book.Sheets[name]).map((row) => row.map(quote).join('\t')).join('\n') }))
    .filter((sheet) => sheet.text)
}
