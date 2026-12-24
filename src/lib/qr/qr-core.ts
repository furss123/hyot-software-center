// QR코드 만들기: 담을 글(내용) 만들기, 칸 배열 만들기, 여러 줄 읽기, 파일 이름.
// 화면과 상관없는 계산만 둔다. 웹판(홈페이지/src/lib/qr)과 앱(QR코드 만들기/src/qr)은 폴더째 같은 파일이다.
import { encode } from 'uqr'
import { makeBars, type Bars, type BarType } from './qr-bars.ts'

export const kinds = ['link', 'text', 'wifi', 'contact', 'phone', 'email', 'event', 'place', 'barcode'] as const
export type Kind = (typeof kinds)[number]
export const levels = ['auto', 'L', 'M', 'Q', 'H'] as const
export type Level = (typeof levels)[number]
type Ecc = Exclude<Level, 'auto'>

export type Fields = {
  link: { url: string }
  text: { text: string }
  wifi: { ssid: string; password: string; security: 'WPA' | 'nopass'; hidden: boolean }
  contact: { name: string; mobile: string; work: string; email: string; org: string; title: string; url: string; address: string }
  phone: { number: string; action: 'call' | 'sms'; message: string }
  email: { address: string; subject: string; body: string }
  event: { title: string; allDay: boolean; date: string; time: string; endDate: string; endTime: string; place: string; note: string }
  place: { query: string; app: MapApp }
  barcode: { text: string; type: BarType }
}
export type MapApp = 'kakao' | 'naver' | 'google'
export type Contact = Fields['contact']
export const contactKeys = ['name', 'mobile', 'work', 'email', 'org', 'title', 'url', 'address'] as const

export const emptyFields = (): Fields => ({
  link: { url: '' },
  text: { text: '' },
  wifi: { ssid: '', password: '', security: 'WPA', hidden: false },
  contact: { name: '', mobile: '', work: '', email: '', org: '', title: '', url: '', address: '' },
  phone: { number: '', action: 'call', message: '' },
  email: { address: '', subject: '', body: '' },
  event: { title: '', allDay: false, date: '', time: '', endDate: '', endTime: '', place: '', note: '' },
  place: { query: '', app: 'kakao' },
  barcode: { text: '', type: 'code128' },
})

/** 만들 수 없는 까닭 */
export type Problem =
  | 'link' | 'wifi-password' | 'contact-name' | 'phone' | 'email' | 'too-long' | 'too-long-logo' | 'no-value'
  | 'bar-text' | 'bar-39' | 'bar-digits' | 'bar-check' | 'bar-long'
  | 'event-title' | 'event-date' | 'event-time' | 'event-order'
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
/** vCard·iCalendar의 특수 문자 */
const cardText = (s: string) => s.trim().replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n')

export function phoneNumber(raw: string): string | null {
  const value = raw.trim().replace(/[\s().\-\u2010-\u2015]/g, '')
  return /^\+?[\d*#]{2,20}$/.test(value) ? value : null
}

const isEmail = (s: string) => /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(s)
const query = (s: string) => encodeURIComponent(s.replace(/\n/g, '\r\n'))

/** '2026-03-02', '09:00' → 20260302T090000. 몇 시간 뒤(plus)로도 만든다. */
function stamp(date: string, time: string, plusHours = 0): string {
  const d = new Date(`${date}T${time || '00:00'}:00Z`)
  d.setUTCHours(d.getUTCHours() + plusHours)
  const text = d.toISOString().replace(/[-:]|\.\d+Z/g, '')
  return time ? text : text.slice(0, 8)
}

function eventPayload(raw: Fields['event']): Payload {
  const f = { ...raw, title: clean(raw.title).trim(), place: clean(raw.place).trim(), note: clean(raw.note).trim() }
  const day = (s: string) => /^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(Date.parse(s))
  const clock = (s: string) => /^\d\d:\d\d$/.test(s)
  if (![f.title, f.date, f.time, f.endDate, f.endTime, f.place, f.note].some(Boolean)) return empty
  if (!f.title) return { text: '', problem: 'event-title' }
  if (!day(f.date) || (f.endDate && !day(f.endDate))) return { text: '', problem: 'event-date' }
  const last = f.endDate || f.date
  let from: string
  let to: string
  if (f.allDay) {
    if (last < f.date) return { text: '', problem: 'event-order' }
    from = `;VALUE=DATE:${stamp(f.date, '')}`
    // 끝나는 날은 다음 날로 적는 것이 표준이다.
    to = `;VALUE=DATE:${stamp(last, '', 24)}`
  } else {
    if (!clock(f.time)) return { text: '', problem: 'event-time' }
    // 끝나는 시각이 없으면 한 시간 뒤(다른 날이면 같은 시각)
    const end = f.endTime ? stamp(last, f.endTime) : last === f.date ? stamp(f.date, f.time, 1) : stamp(last, f.time)
    from = `:${stamp(f.date, f.time)}`
    to = `:${end}`
    if (to <= from) return { text: '', problem: 'event-order' }
  }
  return {
    text: [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT',
      `SUMMARY:${cardText(f.title)}`, `DTSTART${from}`, `DTEND${to}`,
      f.place && `LOCATION:${cardText(f.place)}`, f.note && `DESCRIPTION:${cardText(f.note)}`,
      'END:VEVENT', 'END:VCALENDAR',
    ].filter(Boolean).join('\n'),
  }
}

function placePayload(f: Fields['place']): Payload {
  const query = clean(f.query).replace(/\s+/g, ' ').trim()
  if (!query) return empty
  // 지도 앱에서 복사한 링크는 그대로 담는다.
  if (/^https?:\/\//i.test(query)) return linkPayload(query)
  const q = encodeURIComponent(query)
  if (f.app === 'naver') return { text: `https://map.naver.com/p/search/${q}` }
  if (f.app === 'google') return { text: `https://www.google.com/maps/search/?api=1&query=${q}` }
  return { text: `https://map.kakao.com/link/search/${q}` }
}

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
      if (!open && password.length < 8) return { text, note: 'wifi-short' }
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
    case 'event':
      return eventPayload(fields as Fields['event'])
    case 'place':
      return placePayload(fields as Fields['place'])
    case 'barcode': {
      const f = fields as Fields['barcode']
      return f.text.trim() ? barPayload(f.text, f.type) : empty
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

export const barPayload = (raw: string, type: BarType): Payload => {
  const made = makeBars(raw, type)
  return typeof made === 'string' ? { text: '', problem: made } : { text: made.text }
}

// ───────────────────────── 칸 배열 ─────────────────────────

export type Qr = { text: string; size: number; version: number; level: Ecc; on: boolean[][]; /** 위치를 잡는 작은 네모(정렬 무늬)의 칸인지 */ align: (x: number, y: number) => boolean }

/** QR코드이거나 막대 바코드 */
export type Code = Qr | Bars
export const isBars = (code: Code): code is Bars => 'runs' in code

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

export const maxRows = 1000
export type BulkKind = 'list' | 'contacts' | 'numbers'
/** 줄마다 만들 것: QR코드 또는 바코드 종류 */
export type Make = 'qr' | BarType
export type Entry = { name: string; value: string; card?: Contact; /** 표의 '색' 칸에 적힌 글 */ color?: string }
export type Row = Entry & Payload
export type Rows = { rows: Row[]; /** 한도를 넘은 것까지 모두 */ all: Entry[]; header: boolean; cut: number }

const rowOf = (e: Entry, make: Make): Row => {
  if (e.card) return { ...e, ...cardRow(e.card) }
  if (make !== 'qr' && e.value) return { ...e, ...barPayload(e.value, make) }
  return e.value ? { ...e, ...autoPayload(e.value) } : { ...e, text: '', problem: 'no-value' }
}
const cardRow = (card: Contact): Payload => {
  const made = payload('contact', card)
  return made.text || made.problem ? made : { text: '', problem: 'no-value' }
}
export const rowsOf = (all: Entry[], header = false, make: Make = 'qr'): Rows => ({
  rows: all.slice(0, maxRows).map((e) => rowOf(e, make)), all, header, cut: Math.max(0, all.length - maxRows),
})
export const cardEntry = (card: Contact): Entry => ({ name: card.name, value: card.mobile || card.work || card.email, card })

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

const colorColumn = (titles: string[] = []) => titles.findIndex((c) => /^(?:(?:qr|큐알)\s*)?(?:색|색상|색깔|colou?r)$/i.test(c))

/** 붙여 넣은 글 → 이름과 내용. 주소가 많은 칸을 내용으로 보고, 나머지 칸을 이름으로 쓴다. */
export function parseRows(input: string, make: Make = 'qr'): Rows {
  let table = parseCells(input)
  // '홍길동, https://…'처럼 쉼표로 적은 것
  if (table.length && table.every((cells) => cells.length === 1 && /^[^,]+,\s*https?:\/\/\S+$/i.test(cells[0]))) {
    table = table.map(([line]) => [line.slice(0, line.indexOf(',')).trim(), line.slice(line.indexOf(',') + 1).trim()])
  }
  const width = Math.max(0, ...table.map((cells) => cells.length))
  // 제목이 '색'인 칸은 그 줄의 QR 색으로 쓴다.
  const colors = table.length > 1 ? colorColumn(table[0]) : -1
  const used = [...Array(width).keys()].filter((c) => c !== colors && table.some((cells) => cells[c]))
  let column = used[used.length - 1] ?? 0
  let best = 0
  for (const c of used) {
    // 바코드는 그 종류로 만들 수 있는 줄이 가장 많은 칸(같으면 뒤의 칸)을 내용으로 쓴다.
    const fits = table.filter((cells) => cells[c] && (make === 'qr' ? isLink(cells[c]) : !barPayload(cells[c], make).problem)).length
    if (fits > best || (make !== 'qr' && fits && fits === best)) [best, column] = [fits, c]
  }
  const first = table[0]?.[column] ?? ''
  const titles = make === 'qr' ? /^(?:.*(?:주소|링크|url|link).*|내용|글|qr|qr\s?코드|text|contents?)$/i : /^(?:.*(?:바코드|번호|코드|barcode|code|number|isbn).*|내용|contents?)$/i
  const header = colors >= 0 || (table.length > 1 && first.length <= 14 && !isLink(first) && !(make !== 'qr' && /\d/.test(first)) && titles.test(first))
  if (header) table = table.slice(1)
  return rowsOf(
    table.map((cells) => ({
      name: used.filter((c) => c !== column).map((c) => cells[c]).filter(Boolean).join(' ').replace(/\s+/g, ' '),
      value: cells[column] ?? '',
      ...(colors >= 0 && cells[colors] ? { color: cells[colors] } : {}),
    })),
    header,
    make,
  )
}

/** 표 제목 → 연락처 항목. 앞에 있는 것부터 본다('이메일 주소'는 이메일, '직장 전화'는 직장 전화). */
const cardLabels: [keyof Contact, RegExp][] = [
  ['work', /(?:직장|회사|학교|사무실|업무|대표|교무실)\s*(?:전화|번호|연락처)|내선|work\s*phone|office/i],
  ['mobile', /휴대|핸드폰|모바일|전화|연락처|mobile|cell|phone/i],
  ['email', /메일|e-?mail/i],
  ['url', /홈페이지|웹|url|website|site/i],
  ['address', /주소|address/i],
  ['org', /소속|학교|회사|기관|부서|단체|organi[sz]ation|company|school/i],
  ['title', /직책|직위|직급|담당|업무|title|position|role/i],
  ['name', /이름|성명|성함|name/i],
]
const cardLabel = (text: string) => (text.length <= 16 ? cardLabels.find(([, re]) => re.test(text))?.[0] : undefined)

/** 연락처 명단. 제목 줄이 있으면 제목대로, 없으면 칸의 생김새로 나눈다. */
export function parseContacts(input: string): Rows {
  let table = parseCells(input)
  const labels = (table[0] ?? []).map(cardLabel)
  const header = labels.includes('name') || (table.length > 1 && labels.filter(Boolean).length > 1 && !table[0].some((c) => isPhone(c) || isEmail(c)))
  let columns: (keyof Contact | undefined)[] = labels
  const colors = header ? colorColumn(table[0]) : -1
  if (header) table = table.slice(1)
  else {
    const width = Math.max(0, ...table.map((cells) => cells.length))
    const most = (c: number, test: (s: string) => boolean) => {
      const filled = table.map((cells) => cells[c]).filter(Boolean)
      return filled.length > 0 && filled.filter(test).length * 2 > filled.length
    }
    const rest: (keyof Contact)[] = ['name', 'org', 'title', 'address']
    const phones: (keyof Contact)[] = ['mobile', 'work']
    columns = [...Array(width).keys()].map((c) => {
      if (most(c, isPhone)) return phones.shift()
      if (most(c, isEmail)) return 'email'
      if (most(c, isLink)) return 'url'
      // 순번은 담지 않는다.
      if (most(c, (s) => /^\d{1,4}$/.test(s)) || !most(c, Boolean)) return undefined
      return rest.shift()
    })
  }
  return rowsOf(
    table.map((cells) => {
      const card = emptyFields().contact
      columns.forEach((key, c) => {
        let value = cells[c]
        if (!key || !value) return
        // 엑셀이 숫자로 바꾸며 지운 휴대전화 맨 앞의 0을 되돌린다.
        if ((key === 'mobile' || key === 'work') && /^10\d{8}$/.test(value)) value = `0${value}`
        // '학교'와 '부서'처럼 같은 항목이 두 칸이면 이어 붙이고, 나머지는 앞의 것을 쓴다.
        if (!card[key]) card[key] = value
        else if (key === 'org' || key === 'title') card[key] += ` ${value}`
      })
      return { ...cardEntry(card), ...(colors >= 0 && cells[colors] ? { color: cells[colors] } : {}) }
    }),
    header,
  )
}
const isPhone = (s: string) => /^\+?[\d*#]{7,20}$/.test(phoneNumber(s) ?? '') && !/^\d{4}-\d\d-\d\d$/.test(s)

const cell = (s: string) => (/[\t\n]|^"/.test(s) ? `"${s.replace(/"/g, '""')}"` : s)
/** 고친 목록을 다시 붙여 넣기 칸에 적을 글로 */
export function listText(all: Entry[], labels: Record<keyof Contact, string>, titles = ['이름', '내용', '색']): string {
  const colored = all.some((e) => e.color)
  const text = (lines: string[][]) => lines.map((line) => line.map(cell).join('\t')).join('\n')
  if (!all.some((e) => e.card)) return text(colored ? [titles, ...all.map((e) => [e.name, e.value, e.color ?? ''])] : all.map((e) => [e.name, e.value]))
  const keys = contactKeys.filter((k) => k === 'name' || all.some((e) => e.card?.[k]))
  return text([
    [...keys.map((k) => labels[k]), ...(colored ? [titles[2]] : [])],
    ...all.map((e) => [...keys.map((k) => e.card?.[k] ?? ''), ...(colored ? [e.color ?? ''] : [])]),
  ])
}

export type Numbers = { prefix: string; start: string; count: string; digits: number; content: string }
export const defaultNumbers = (): Numbers => ({ prefix: '', start: '1', count: '30', digits: 3, content: '' })
/** 색 이름이나 #rrggbb → #rrggbb. 모르면 null */
export function colorOf(raw = ''): string | null {
  const s = raw.replace(/\s+/g, '').replace(/색$/, '').toLowerCase()
  const hex = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/.exec(s)?.[1]
  // '333'처럼 # 없이 적은 세 자리 숫자는 색으로 보지 않는다.
  if (hex && (s[0] === '#' || hex.length === 6)) return `#${hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex}`
  return colorNames.get(s) ?? null
}
const colorNames = new Map(
  Object.entries({
    '#111111': '검정 검은 까만 black', '#b91c1c': '빨강 빨간 적 red', '#c2410c': '주황 orange', '#a16207': '노랑 노란 황 yellow', '#4d7c0f': '연두 lime',
    '#166534': '초록 녹 green', '#0f766e': '청록 teal', '#0369a1': '하늘 sky', '#1d4ed8': '파랑 파란 청 blue', '#1b2a5c': '남 남색 곤 navy',
    '#6b21a8': '보라 자주 purple violet', '#be185d': '분홍 핑크 pink', '#6b3f1d': '갈 밤 brown', '#4b5563': '회 회색 gray grey',
  }).flatMap(([value, names]) => names.split(' ').map((name): [string, string] => [name, value])),
)

const whole = (s: string, least: number, most: number, fallback: number) => {
  const n = Math.floor(Number(s))
  return s.trim() && Number.isFinite(n) ? Math.min(most, Math.max(least, n)) : fallback
}
/** 번호표: '물품-' + 001. 내용이 없으면 번호표 글자를, 있으면 {번호} 자리(없으면 끝)에 번호를 넣어 담는다. */
export function numberEntries(n: Numbers): Entry[] {
  const start = whole(n.start, 0, 99_999_999, 1)
  const count = whole(n.count, 1, maxRows, 1)
  const content = clean(n.content).trim()
  const slot = /\{\s*(?:번호|number|n)\s*\}/gi
  return Array.from({ length: count }, (_, i) => {
    const number = String(start + i).padStart(n.digits, '0')
    const name = `${clean(n.prefix).replace(/\s+/g, ' ').trimStart()}${number}`
    const value = !content ? name : content.search(slot) < 0 ? content + number : content.replace(slot, () => number)
    return { name, value }
  })
}

// ───────────────────────── 읽은 내용 → 입력 칸 ─────────────────────────

const plainText = (s: string) => s.replace(/\\(.)/g, (_, ch: string) => (/n/i.test(ch) ? '\n' : ch))
/** 'A;B:값' 줄들. 접힌 줄(빈칸으로 시작)은 앞줄에 잇는다. */
const cardLines = (text: string) =>
  clean(text).replace(/\n[ \t]/g, '').split('\n').flatMap((line) => {
    const m = /^(?:[\w-]+\.)?([\w-]+)((?:;[^:]*)?):(.*)$/s.exec(line)
    return m ? [{ key: m[1].toUpperCase(), type: m[2].toUpperCase(), value: m[3] }] : []
  })
const pieces = (s: string) => s.split(/(?<!\\);/).map((p) => plainText(p).trim()).filter(Boolean)

export type Parsed = { [K in Kind]: { kind: K; fields: Fields[K] } }[Kind]
/** QR코드에 담긴 글을 종류와 입력 칸으로 나눈다. 모르는 모양이면 글자로 둔다. */
export function parsePayload(raw: string): Parsed {
  const text = clean(raw)
  const base = emptyFields()
  const plain: Parsed = { kind: 'text', fields: { text } }
  if (/^https?:\/\/\S+$/i.test(text)) return { kind: 'link', fields: { url: text } }
  if (/^WIFI:/i.test(text)) {
    const got: Record<string, string> = {}
    for (const m of text.slice(5).matchAll(/([A-Z]+\d?):((?:\\.|[^;\\])*);/gis)) got[m[1].toUpperCase()] ??= m[2].replace(/\\(.)/gs, '$1')
    const wifi = { ...base.wifi, ssid: got.S, password: got.P ?? '', hidden: /^true$/i.test(got.H ?? '') }
    // 아이디로 로그인하는 것과 WEP처럼 이 화면으로 만들 수 없는 것은 글자로 둔다.
    if (!got.S || got.E || /EAP|^WEP$/i.test(got.T ?? '')) return plain
    return { kind: 'wifi', fields: { ...wifi, security: !got.T || /^nopass$/i.test(got.T) ? 'nopass' : 'WPA' } }
  }
  if (/^BEGIN:VCARD/i.test(text)) {
    const f = base.contact
    for (const { key, type, value } of cardLines(text)) {
      const one = pieces(value).join(' ')
      if (key === 'FN') f.name = one
      else if (key === 'N') f.name ||= one
      else if (key === 'ORG') f.org ||= one
      else if (key === 'TITLE') f.title ||= one
      else if (key === 'EMAIL') f.email ||= one
      else if (key === 'URL') f.url ||= plainText(value).trim()
      else if (key === 'ADR') f.address ||= one
      else if (key === 'TEL') {
        const number = value.replace(/^tel:/i, '').trim()
        if (/WORK/.test(type) && !/CELL/.test(type) && !f.work) f.work = number
        else if (!f.mobile) f.mobile = number
        else f.work ||= number
      }
    }
    return { kind: 'contact', fields: f }
  }
  if (/^MECARD:/i.test(text)) {
    const f = base.contact
    for (const m of text.slice(7).matchAll(/([A-Z-]+):((?:\\.|[^;\\])*);/gis)) {
      const value = m[2].replace(/\\(.)/gs, '$1').trim()
      const key = ({ N: 'name', ORG: 'org', EMAIL: 'email', URL: 'url', ADR: 'address', TEL: f.mobile ? 'work' : 'mobile' } as Record<string, keyof Contact>)[m[1].toUpperCase()]
      if (key && !f[key]) f[key] = key === 'name' ? value.replace(',', ' ') : value
    }
    return { kind: 'contact', fields: f }
  }
  if (/BEGIN:VEVENT/i.test(text)) {
    const f = base.event
    const when = (value: string) => {
      const m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z?))?$/.exec(value.trim())
      if (!m) return null
      if (!m[4]) return { date: `${m[1]}-${m[2]}-${m[3]}`, time: '' }
      if (!m[7]) return { date: `${m[1]}-${m[2]}-${m[3]}`, time: `${m[4]}:${m[5]}` }
      // 세계 표준시로 적힌 것은 이 기기의 시각으로 바꾼다.
      const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]))
      const two = (n: number) => String(n).padStart(2, '0')
      return { date: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, time: `${two(d.getHours())}:${two(d.getMinutes())}` }
    }
    let to: ReturnType<typeof when> = null
    for (const { key, value } of cardLines(text.slice(text.search(/BEGIN:VEVENT/i)))) {
      if (key === 'SUMMARY') f.title ||= plainText(value).trim()
      else if (key === 'LOCATION') f.place ||= plainText(value).trim()
      else if (key === 'DESCRIPTION') f.note ||= plainText(value).trim()
      else if (key === 'DTSTART' && !f.date) {
        const from = when(value)
        if (from) Object.assign(f, from, { allDay: !from.time })
      } else if (key === 'DTEND') to ??= when(value)
    }
    if (!f.date) return plain
    if (to && f.allDay) {
      const last = stamp(to.date, '', -24)
      f.endDate = `${last.slice(0, 4)}-${last.slice(4, 6)}-${last.slice(6)}`
      if (f.endDate < f.date) f.endDate = f.date
    } else if (to?.time) [f.endDate, f.endTime] = [to.date, to.time]
    return { kind: 'event', fields: f }
  }
  let m = /^tel:(.+)$/is.exec(text)
  const decode = (s: string) => {
    try {
      return decodeURIComponent(s)
    } catch {
      return s
    }
  }
  if (m && phoneNumber(decode(m[1]))) return { kind: 'phone', fields: { number: decode(m[1]).trim(), action: 'call', message: '' } }
  m = /^(?:smsto|sms|mmsto):([^:?]+)(?::(.*)|\?(?:.*&)?body=([^&]*).*)?$/is.exec(text)
  if (m && phoneNumber(m[1])) return { kind: 'phone', fields: { number: m[1].trim(), action: 'sms', message: m[2] ?? decode(m[3] ?? '') } }
  m = /^mailto:([^?]+)(?:\?(.*))?$/is.exec(text)
  if (m && isEmail(decode(m[1]))) {
    const got = Object.fromEntries((m[2] ?? '').split('&').map((p) => [p.split('=')[0].toLowerCase(), clean(decode(p.slice(p.indexOf('=') + 1)))]))
    return { kind: 'email', fields: { address: decode(m[1]), subject: got.subject ?? '', body: got.body ?? '' } }
  }
  if (/^[a-z][a-z0-9+.-]*:\/\/\S+$/i.test(text) || /^geo:\S+$/i.test(text)) return { kind: 'link', fields: { url: text } }
  return plain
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
  else base = String(kind === 'wifi' ? f.ssid : kind === 'contact' ? f.name : kind === 'phone' ? f.number : kind === 'event' ? f.title : kind === 'place' ? f.query : kind === 'barcode' ? f.text : f.address)
  return fileName(base ? `QR ${base}` : 'QR')
}
