// QR코드 만들기: 담을 글(내용) 만들기, 칸 배열 만들기, 여러 줄 읽기, 파일 이름.
// 화면과 상관없는 계산만 둔다. 웹판(홈페이지/src/lib/qr)과 앱(QR코드 만들기/src/qr)은 폴더째 같은 파일이다.
import { encode } from 'uqr'

export const kinds = ['link', 'text', 'wifi', 'contact', 'phone', 'email'] as const
export type Kind = (typeof kinds)[number]
export const levels = ['auto', 'L', 'M', 'Q', 'H'] as const
export type Level = (typeof levels)[number]
type Ecc = Exclude<Level, 'auto'>

export type Fields = {
  link: { url: string }
  text: { text: string }
  wifi: { ssid: string; password: string; security: 'WPA' | 'WEP' | 'nopass'; hidden: boolean }
  contact: { name: string; mobile: string; work: string; email: string; org: string; title: string; url: string; address: string }
  phone: { number: string; action: 'call' | 'sms'; message: string }
  email: { address: string; subject: string; body: string }
}

/** 만들 수 없는 까닭 */
export type Problem =
  | 'link' | 'wifi-password' | 'contact-name' | 'phone' | 'email' | 'too-long' | 'too-long-logo' | 'no-value'
/** 만들 수는 있지만 알려 줄 것 */
export type Note = 'wifi-short' | 'edge-space'
export type Payload = { text: string; problem?: Problem; note?: Note }

const empty: Payload = { text: '' }

/** 짝이 맞지 않는 유니코드 조각은 인코딩할 수 없으므로 �로 바꾼다. 줄바꿈은 \n 하나로 맞춘다. */
export const clean = (s: string) => s.replace(/\r\n?/g, '\n').replace(/\p{Surrogate}/gu, '\uFFFD')

// ───────────────────────── 링크 ─────────────────────────

const label = /^[\p{L}\p{N}_](?:[\p{L}\p{N}_-]*[\p{L}\p{N}_])?$/u
const tld = /^(?:[a-z]{2,63}|xn--[a-z0-9-]+|한국|닷컴|닷넷)$/i
/** 여러 줄 붙여넣기에서 'report.hwp' 같은 글을 주소로 잘못 읽지 않도록 흔한 것만 */
const commonTld = /^(?:com|net|org|kr|me|io|dev|ly|gl|gle|app|co|edu|gov|info|tv|be|biz|xyz|site|shop|jp|us|uk|cn|한국)$/i

function hostOf(value: string) {
  const [, host = '', port, rest = ''] = value.match(/^([^/?#:\s]+)(?::(\d{1,5}))?(?=[/?#]|$)(.*)$/su) ?? []
  const parts = host.split('.')
  const ip = parts.length === 4 && parts.every((p) => /^\d{1,3}$/.test(p) && Number(p) < 256)
  const local = host.toLowerCase() === 'localhost' && Boolean(port || rest)
  const domain = parts.length > 1 && parts.every((p) => label.test(p)) && tld.test(parts[parts.length - 1])
  return { ip, local, domain, rest, tld: parts[parts.length - 1] }
}

export function linkPayload(raw: string): Payload {
  let value = clean(raw).trim()
  if (!value) return empty
  const host = hostOf(value)
  if (host.domain) value = `https://${value}`
  else if (host.ip || host.local) value = `http://${value}`
  if (/^https?:/i.test(value)) {
    try {
      const url = new URL(value)
      if (!url.hostname || /\n/.test(value)) return { text: '', problem: 'link' }
      // 한글이나 빈칸이 든 주소는 휴대폰마다 다르게 읽으므로 표준 모양(%EA…)으로 바꾼다.
      const plain = /^https?:\/\/[^/\\]/i.test(value) && /^[\x21-\x7e]+$/.test(value)
      return { text: plain ? value : url.href }
    } catch {
      return { text: '', problem: 'link' }
    }
  }
  // kakaotalk://, geo: 같은 다른 앱 주소
  if (/^[a-z][a-z0-9+.-]*:\S+$/i.test(value)) return { text: value }
  return { text: '', problem: 'link' }
}

/** 여러 개 만들기: 주소처럼 보이면 주소로, 아니면 적힌 글 그대로 */
export function isLink(raw: string): boolean {
  const value = raw.trim()
  if (/\s/.test(value)) return /^https?:\/\/\S+\.\S/i.test(value) && !/\n/.test(value) && Boolean(linkPayload(value).text)
  if (/^https?:\/\//i.test(value)) return Boolean(linkPayload(value).text)
  const host = hostOf(value)
  return host.domain && (/^www\./i.test(value) || commonTld.test(host.tld))
}
export const autoPayload = (raw: string): Payload => (isLink(raw) ? linkPayload(raw) : { text: clean(raw) })

// ───────────────────────── 종류별 내용 ─────────────────────────

/** WIFI: 형식의 특수 문자 */
const wifiText = (s: string) => s.replace(/[\\;,":]/g, '\\$&')
/** vCard의 특수 문자 */
const cardText = (s: string) => s.trim().replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n')

export function phoneNumber(raw: string): string | null {
  const value = raw.trim().replace(/[\s().\-\u2010-\u2015]/g, '')
  return /^\+?[\d*#]{2,20}$/.test(value) ? value : null
}

const isEmail = (s: string) => /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(s)
const query = (s: string) => encodeURIComponent(s.replace(/\n/g, '\r\n'))

export function payload<K extends Kind>(kind: K, fields: Fields[K]): Payload {
  switch (kind) {
    case 'link':
      return linkPayload((fields as Fields['link']).url)
    case 'text': {
      const text = clean((fields as Fields['text']).text)
      return text.trim() ? { text } : empty
    }
    case 'wifi': {
      const f = fields as Fields['wifi']
      const ssid = clean(f.ssid)
      const password = clean(f.password)
      if (!ssid.trim()) return empty
      const open = f.security === 'nopass'
      if (!open && !password) return { text: '', problem: 'wifi-password' }
      const text = `WIFI:T:${f.security};S:${wifiText(ssid)};${open ? '' : `P:${wifiText(password)};`}${f.hidden ? 'H:true;' : ''};`
      if (ssid !== ssid.trim() || (!open && password !== password.trim())) return { text, note: 'edge-space' }
      if (f.security === 'WPA' && password.length < 8) return { text, note: 'wifi-short' }
      return { text }
    }
    case 'contact': {
      const f = Object.fromEntries(Object.entries(fields as Fields['contact']).map(([k, v]) => [k, clean(v).trim()])) as Fields['contact']
      if (!Object.values(f).some(Boolean)) return empty
      if (!f.name) return { text: '', problem: 'contact-name' }
      const phones = [f.mobile, f.work].map((p) => (p ? phoneNumber(p) : ''))
      if (phones.includes(null)) return { text: '', problem: 'phone' }
      if (f.email && !isEmail(f.email)) return { text: '', problem: 'email' }
      const site = f.url ? linkPayload(f.url) : empty
      if (site.problem) return { text: '', problem: site.problem }
      return {
        text: [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `N:${cardText(f.name)};;;;`,
          `FN:${cardText(f.name)}`,
          f.org && `ORG:${cardText(f.org)}`,
          f.title && `TITLE:${cardText(f.title)}`,
          phones[0] && `TEL;TYPE=CELL:${phones[0]}`,
          phones[1] && `TEL;TYPE=WORK:${phones[1]}`,
          f.email && `EMAIL:${f.email}`,
          site.text && `URL:${site.text}`,
          f.address && `ADR;TYPE=WORK:;;${cardText(f.address)};;;;`,
          'END:VCARD',
        ].filter(Boolean).join('\n'),
      }
    }
    case 'phone': {
      const f = fields as Fields['phone']
      if (!f.number.trim()) return empty
      const number = phoneNumber(f.number)
      if (!number) return { text: '', problem: 'phone' }
      if (f.action === 'call') return { text: `tel:${number.replace(/#/g, '%23')}` }
      const message = clean(f.message)
      return { text: `SMSTO:${number}${message.trim() ? `:${message}` : ''}` }
    }
    default: {
      const f = fields as Fields['email']
      const address = f.address.trim()
      const subject = clean(f.subject).trim()
      const body = clean(f.body)
      if (!address) return empty
      if (!isEmail(address)) return { text: '', problem: 'email' }
      const extra = [subject && `subject=${query(subject)}`, body.trim() && `body=${query(body)}`].filter(Boolean).join('&')
      return { text: `mailto:${encodeURIComponent(address).replace(/%40/g, '@').replace(/%2B/gi, '+')}${extra ? `?${extra}` : ''}` }
    }
  }
}

// ───────────────────────── 칸 배열 ─────────────────────────

export type Qr = { text: string; size: number; version: number; level: Ecc; on: boolean[][]; /** 위치를 잡는 작은 네모(정렬 무늬)의 칸인지 */ align: (x: number, y: number) => boolean }

/** 바이트로 담을 때의 최대 크기(버전 40) */
export const maxBytes: Record<Ecc, number> = { L: 2953, M: 2331, Q: 1663, H: 1273 }
export const byteLength = (s: string) => new TextEncoder().encode(s).length

const order: Ecc[] = ['L', 'M', 'Q', 'H']

/** 복원력: 자동이면 보통(M)부터, 너무 길면 낮춘다. 로고를 넣으면 가려지는 만큼 가장 높게 잡는다. */
export function makeQr(text: string, level: Level = 'auto', logo = false): Qr | Problem {
  const tries: Ecc[] = logo ? ['H', 'Q'] : level === 'auto' ? ['M', 'L'] : [level]
  for (const ecc of tries) {
    try {
      // 칸 수가 늘지 않는 한도에서 복원력을 올린다(boostEcc).
      const got = encode(text, { ecc, boostEcc: true, border: 0, minVersion: logo ? 4 : 1 })
      return { text, size: got.size, version: got.version, level: levelOf(got.data), on: got.data, align: (x, y) => got.types[y][x] === 4 }
    } catch {
      // 이 복원력으로는 들어가지 않는다
    }
  }
  return logo && makeQr(text, 'auto') instanceof Object ? 'too-long-logo' : 'too-long'
}

/** 만들어진 그림의 형식 정보 칸에서 복원력을 읽는다. */
function levelOf(on: boolean[][]): Ecc {
  const bits = ((on[8][0] ? 1 : 0) << 1 | (on[8][1] ? 1 : 0)) ^ 0b10
  return ({ 0b01: 'L', 0b00: 'M', 0b11: 'Q', 0b10: 'H' } as Record<number, Ecc>)[bits]
}
export const levelRank = (level: Ecc) => order.indexOf(level)

// ───────────────────────── 여러 개 ─────────────────────────

export const maxRows = 300
export type Row = { name: string; value: string; text: string; problem?: Problem }
export type Rows = { rows: Row[]; header: boolean; cut: number }

/** 엑셀에서 복사한 글(탭·줄바꿈, 따옴표로 싼 칸)을 표로 나눈다. */
export function parseCells(input: string): string[][] {
  const s = clean(input)
  const table: string[][] = []
  let row: string[] = []
  let i = 0
  while (i <= s.length) {
    let cell: string | null = null
    if (s[i] === '"') {
      const quoted = /"((?:[^"]|"")*)"(?=[\t\n]|$)/y
      quoted.lastIndex = i
      const m = quoted.exec(s)
      if (m) {
        cell = m[1].replace(/""/g, '"')
        i = quoted.lastIndex
      }
    }
    if (cell === null) {
      let end = i
      while (end < s.length && s[end] !== '\t' && s[end] !== '\n') end++
      cell = s.slice(i, end)
      i = end
    }
    row.push(cell.trim())
    if (s[i] !== '\t') {
      table.push(row)
      row = []
    }
    i++
  }
  return table.filter((cells) => cells.some(Boolean))
}

/** 붙여 넣은 글 → 이름과 내용. 주소가 많은 칸을 내용으로 보고, 나머지 칸을 이름으로 쓴다. */
export function parseRows(input: string): Rows {
  let table = parseCells(input)
  // '홍길동, https://…'처럼 쉼표로 적은 것
  if (table.length && table.every((cells) => cells.length === 1 && /^[^,]+,\s*https?:\/\/\S+$/i.test(cells[0]))) {
    table = table.map(([line]) => [line.slice(0, line.indexOf(',')).trim(), line.slice(line.indexOf(',') + 1).trim()])
  }
  const width = Math.max(0, ...table.map((cells) => cells.length))
  const used = [...Array(width).keys()].filter((c) => table.some((cells) => cells[c]))
  let column = used[used.length - 1] ?? 0
  let best = 0
  for (const c of used) {
    const links = table.filter((cells) => cells[c] && isLink(cells[c])).length
    if (links > best) [best, column] = [links, c]
  }
  const first = table[0]?.[column] ?? ''
  const header = table.length > 1 && first.length <= 14 && !isLink(first) && /^(?:.*(?:주소|링크|url|link).*|내용|글|qr|qr\s?코드|text|content)$/i.test(first)
  if (header) table = table.slice(1)
  const cut = Math.max(0, table.length - maxRows)
  const rows = table.slice(0, maxRows).map((cells): Row => {
    const value = cells[column] ?? ''
    const name = used.filter((c) => c !== column).map((c) => cells[c]).filter(Boolean).join(' ').replace(/\s+/g, ' ')
    if (!value) return { name, value, text: '', problem: 'no-value' }
    return { name, value, ...autoPayload(value) }
  })
  return { rows, header, cut }
}

// ───────────────────────── 파일 이름 ─────────────────────────

/** Windows에서 쓸 수 있는 파일 이름(확장자 없이) */
export function fileName(raw: string, fallback = 'QR'): string {
  const name = [...clean(raw).replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, 60).join('').replace(/[. ]+$/, '')
  if (!name || /^\.+$/.test(name)) return fallback
  return /^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(name) ? `_${name}` : name
}

/** 같은 이름이 있으면 '이름 (2)'처럼 번호를 붙인다(대소문자는 같은 것으로 본다). */
export function uniqueNames(names: string[]): string[] {
  const taken = new Set<string>()
  return names.map((name) => {
    let out = name
    for (let n = 2; taken.has(out.toLowerCase()); n++) out = `${name} (${n})`
    taken.add(out.toLowerCase())
    return out
  })
}

export function defaultName<K extends Kind>(kind: K, fields: Fields[K]): string {
  const f = fields as Record<string, unknown>
  let base = ''
  if (kind === 'link') {
    try {
      base = new URL(linkPayload(String(f.url)).text).hostname.replace(/^www\./, '')
    } catch {}
  } else if (kind === 'text') base = [...String(f.text).trim().split('\n')[0]].slice(0, 20).join('')
  else base = String(kind === 'wifi' ? f.ssid : kind === 'contact' ? f.name : kind === 'phone' ? f.number : f.address)
  return fileName(base ? `QR ${base}` : 'QR')
}
