// 엑셀 파일(.xlsx) 쓰기: 글자 칸과, 줄마다 하나씩 그림. 숫자도 글자로 적어 맨 앞의 0과 긴 번호가 그대로 남는다.
import { zipFiles } from './zip.ts'

/** w·h는 엑셀에 보일 크기(px) */
export type SheetPicture = { png: Blob; w: number; h: number }
export type SheetData = { name: string; header: string[]; rows: string[][]; /** 줄마다 넣을 그림. 마지막 칸 다음 열에 놓는다. */ pictures?: { header: string; items: (SheetPicture | null)[] } }

const xml = (s: string) =>
  s.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/\p{Surrogate}/gu, '\uFFFD')
const col = (i: number): string => (i >= 26 ? col(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26))
const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
const main = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const pack = 'http://schemas.openxmlformats.org/package/2006'
const relations = (items: [string, string, string][]) =>
  `${head}<Relationships xmlns="${pack}/relationships">${items.map(([id, type, target]) => `<Relationship Id="${id}" Type="${rel}/${type}" Target="${target}"/>`).join('')}</Relationships>`
/** 한글은 영문 두 글자 너비 */
const wide = (s: string) => Math.max(0, ...s.split('\n').map((line) => [...line].reduce((sum, ch) => sum + (ch > '\u2e7f' ? 2 : 1), 0)))

export async function makeXlsx(data: SheetData): Promise<Blob> {
  const strings = new Map<string, number>()
  const text = (s: string) => {
    if (!strings.has(s)) strings.set(s, strings.size)
    return strings.get(s)!
  }
  const cell = (r: number, c: number, s: string, style: number) => (s ? `<c r="${col(c)}${r}" t="s" s="${style}"><v>${text(s.slice(0, 32_000))}</v></c>` : `<c r="${col(c)}${r}" s="${style}"/>`)
  const { pictures } = data
  const at = data.header.length
  const header = pictures ? [...data.header, pictures.header] : data.header
  const shown = pictures?.items.map((p) => p && { ...p, w: Math.round(p.w), h: Math.round(p.h) })
  const widths = data.header.map((h, c) => Math.min(60, Math.max(8, 2 + Math.max(wide(h), ...data.rows.map((row) => wide(row[c] ?? ''))))))
  if (pictures) widths.push(Math.max(wide(pictures.header) + 2, (Math.max(0, ...shown!.map((p) => p?.w ?? 0)) + 12) / 7))
  const lines = [
    `<row r="1" ht="21" customHeight="1">${header.map((h, c) => cell(1, c, h, 1)).join('')}</row>`,
    ...data.rows.map((row, i) => `<row r="${i + 2}"${shown?.[i] ? ` ht="${(shown[i]!.h + 10) * 0.75}" customHeight="1"` : ''}>${data.header.map((_, c) => cell(i + 2, c, row[c] ?? '', 2)).join('')}</row>`),
  ]
  const px = 9525
  const placed = shown?.flatMap((p, i) => (p ? [{ p, i }] : [])) ?? []
  const file = (name: string, body: string) => ({ name, blob: new Blob([head + body]) })
  const files = [
    file('[Content_Types].xml',
      `<Types xmlns="${pack}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>` +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>' +
      (placed.length ? '<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>' : '') + '</Types>'),
    { name: '_rels/.rels', blob: new Blob([relations([['rId1', 'officeDocument', 'xl/workbook.xml']])]) },
    file('xl/workbook.xml', `<workbook xmlns="${main}" xmlns:r="${rel}"><sheets><sheet name="${xml(data.name.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets></workbook>`),
    { name: 'xl/_rels/workbook.xml.rels', blob: new Blob([relations([['rId1', 'worksheet', 'worksheets/sheet1.xml'], ['rId2', 'styles', 'styles.xml'], ['rId3', 'sharedStrings', 'sharedStrings.xml']])]) },
    file('xl/styles.xml',
      `<styleSheet xmlns="${main}"><fonts count="2"><font><sz val="11"/><name val="맑은 고딕"/><family val="2"/></font><font><b/><sz val="11"/><name val="맑은 고딕"/><family val="2"/></font></fonts>` +
      '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF0F0F3"/><bgColor indexed="64"/></patternFill></fill></fills>' +
      '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="49" fontId="1" fillId="2" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf>' +
      '<xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'),
    file('xl/worksheets/sheet1.xml',
      `<worksheet xmlns="${main}" xmlns:r="${rel}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="16.5"/>` +
      `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${lines.join('')}</sheetData>${placed.length ? '<drawing r:id="rId1"/>' : ''}</worksheet>`),
    file('xl/sharedStrings.xml', `<sst xmlns="${main}" uniqueCount="${strings.size}">${[...strings.keys()].map((s) => `<si><t xml:space="preserve">${xml(s)}</t></si>`).join('')}</sst>`),
  ]
  if (placed.length) {
    files.push(
      { name: 'xl/worksheets/_rels/sheet1.xml.rels', blob: new Blob([relations([['rId1', 'drawing', '../drawings/drawing1.xml']])]) },
      file('xl/drawings/drawing1.xml',
        `<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">${placed
          .map(({ p, i }, n) =>
            `<xdr:oneCellAnchor><xdr:from><xdr:col>${at}</xdr:col><xdr:colOff>${5 * px}</xdr:colOff><xdr:row>${i + 1}</xdr:row><xdr:rowOff>${5 * px}</xdr:rowOff></xdr:from><xdr:ext cx="${p.w * px}" cy="${p.h * px}"/>` +
            `<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${n + 2}" name="QR ${n + 1}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip xmlns:r="${rel}" r:embed="rId${n + 1}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>` +
            `<xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${p.w * px}" cy="${p.h * px}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>`)
          .join('')}</xdr:wsDr>`),
      { name: 'xl/drawings/_rels/drawing1.xml.rels', blob: new Blob([relations(placed.map((_, n) => [`rId${n + 1}`, 'image', `../media/image${n + 1}.png`]))]) },
      ...placed.map(({ p }, n) => ({ name: `xl/media/image${n + 1}.png`, blob: p.png })),
    )
  }
  return new Blob([await zipFiles(files)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}
