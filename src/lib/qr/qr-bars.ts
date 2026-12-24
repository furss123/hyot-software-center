// 막대 바코드(Code 128·Code 39·EAN-13) 만들기. 막대는 [시작 칸, 너비] 목록이다.
import type { Problem } from './qr-core.ts'

export const barTypes = ['code128', 'code39', 'ean13'] as const
export type BarType = (typeof barTypes)[number]
export type Bars = { text: string; type: BarType; size: number; version: 0; runs: [number, number][] }

// 값 0~106의 막대·빈칸 너비(ISO/IEC 15417). 106은 끝 표시
const c128 =
  '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 ' +
  '221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 ' +
  '231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 ' +
  '314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 ' +
  '111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 ' +
  '114131 311141 411131 211412 211214 211232 2331112'
const patterns = c128.split(' ')

/** 숫자가 이어지면 두 자리씩 담는 C, 나머지는 B */
function code128(text: string): string {
  const digitsAt = (i: number) => /^\d*/.exec(text.slice(i))![0].length
  const values: number[] = []
  let set = ''
  const use = (next: 'B' | 'C') => {
    if (set === next) return
    values.push(set ? (next === 'C' ? 99 : 100) : next === 'C' ? 105 : 104)
    set = next
  }
  for (let i = 0; i < text.length; ) {
    const run = digitsAt(i)
    const worth = run >= 4 || (run === text.length && run === 2)
    if ((set === 'C' ? run >= 2 : worth) && (set === 'C' || run % 2 === 0)) {
      use('C')
      values.push(Number(text.slice(i, i + 2)))
      i += 2
    } else {
      use('B')
      values.push(text.charCodeAt(i++) - 32)
    }
  }
  const sum = values.reduce((total, v, i) => total + v * Math.max(1, i), 0) % 103
  return [...values, sum, 106].map((v) => patterns[v]).join('')
}

const c39 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%*'
/** 아홉 줄(막대·빈칸 번갈아) 가운데 넓은 것 */
const wide39 = (
  '000110100 100100001 001100001 101100000 000110001 100110000 001110000 000100101 100100100 001100100 100001001 001001001 101001000 000011001 ' +
  '100011000 001011000 000001101 100001100 001001100 000011100 100000011 001000011 101000010 000010011 100010010 001010010 000000111 100000110 ' +
  '001000110 000010110 110000001 011000001 111000000 010010001 110010000 011010000 010000101 110000100 011000100 010101000 010100010 010001010 ' +
  '000101010 010010100'
).split(' ')
const code39 = (text: string) => [...`*${text}*`].map((ch) => wide39[c39.indexOf(ch)].replace(/./g, (w) => (w === '1' ? '3' : '1'))).join('1')

const left = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112']
const parity = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL']
export const eanCheck = (twelve: string) => String((10 - ([...twelve].reduce((sum, d, i) => sum + Number(d) * (i % 2 ? 3 : 1), 0) % 10)) % 10)
const ean13 = (text: string) => {
  const flip = (s: string) => [...s].reverse().join('')
  const a = [...text.slice(1, 7)].map((d, i) => (parity[Number(text[0])][i] === 'L' ? left[Number(d)] : flip(left[Number(d)]))).join('')
  const b = [...text.slice(7)].map((d) => left[Number(d)]).join('')
  return `111${a}11111${b}111`
}

export function makeBars(raw: string, type: BarType): Bars | Problem {
  let text = raw.trim()
  let widths: string
  if (type === 'ean13') {
    // ISBN처럼 줄표를 넣어 적은 것도 받는다.
    text = text.replace(/[\s-]/g, '')
    if (!/^\d{12,13}$/.test(text)) return 'bar-digits'
    const check = eanCheck(text.slice(0, 12))
    if (text.length === 13 && text[12] !== check) return 'bar-check'
    text = text.slice(0, 12) + check
    widths = ean13(text)
  } else if (type === 'code39') {
    text = text.toUpperCase()
    if (!/^[0-9A-Z\-. $/+%]+$/.test(text)) return 'bar-39'
    if (text.length > 40) return 'bar-long'
    widths = code39(text)
  } else {
    if (!/^[\x20-\x7e]+$/.test(text)) return 'bar-text'
    if (text.length > 80) return 'bar-long'
    widths = code128(text)
  }
  const runs: [number, number][] = []
  let at = 0
  ;[...widths].forEach((w, i) => {
    if (i % 2 === 0) runs.push([at, Number(w)])
    at += Number(w)
  })
  return { text, type, size: at, version: 0, runs }
}
