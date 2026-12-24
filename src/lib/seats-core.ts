// 자리 뽑기의 계산 부분: 명렬표 읽기와 조건에 맞춘 자리 배정.
// 화면(DOM)과 저장소를 모르는 순수 함수만 둔다. 화면은 seats-page.ts.

export type Gender = 'M' | 'F' | ''
export type PairRule = 'any' | 'mixed' | 'same'

export type Student = {
  /** 저장·지난 배치 비교에 쓰는 값. 같은 명단을 다시 불러와도 같게 나온다. */
  id: string
  no: number | null
  name: string
  gender: Gender
  front: boolean
}

/** 행(row) 0이 칠판에 가장 가까운 줄, 열(col) 0이 학생이 칠판을 볼 때 맨 왼쪽 칸 */
export type Layout = { cols: number; rows: number; group: number; off: string[] }
export type Seat = { key: string; row: number; col: number; desk: number }

export const limits = { cols: [1, 12], rows: [1, 10], group: [1, 3] } as const

export const seatKey = (row: number, col: number) => `${row}-${col}`

export function parseKey(key: string): { row: number; col: number } {
  const [row, col] = key.split('-').map(Number)
  return { row, col }
}

/** 비우지 않은 자리 목록 (앞줄 왼쪽부터) */
export function seatsOf(layout: Layout): Seat[] {
  const off = new Set(layout.off)
  const seats: Seat[] = []
  for (let row = 0; row < layout.rows; row++) {
    for (let col = 0; col < layout.cols; col++) {
      const key = seatKey(row, col)
      if (!off.has(key)) seats.push({ key, row, col, desk: Math.floor(col / layout.group) })
    }
  }
  return seats
}

/** 같은 책상에서 바로 옆에 붙은 자리인지 */
export const deskmates = (a: { row: number; col: number }, b: { row: number; col: number }, group: number) =>
  group > 1 &&
  a.row === b.row &&
  Math.abs(a.col - b.col) === 1 &&
  Math.floor(a.col / group) === Math.floor(b.col / group)

/* ───────────── 명렬표 읽기 ───────────── */

const GENDER_M = /^(남|남자|남학생|남성|m|male|boy)$/i
const GENDER_F = /^(여|여자|여학생|여성|f|female|girl)$/i
const FRONT_MARK = /^(o|○|◯|●|◎|v|✓|✔|y|yes|예|네|ㅇ|앞|앞자리|필요|희망|front)$/i
const FRONT_LOOSE = /^(1|true)$/i
// 명렬표에서 반을 떠난 학생을 표시하는 말. 전학(전입·전출 모두 쓰임)은 넣지 않는다.
const LEFT_CLASS = /전출|자퇴|퇴학|제적|유예|면제/
const TOTAL_ROW = /^(계|합계|총계|소계|총원|total|sum)$/i

const headerWords = {
  name: ['이름', '성명', '학생명', '학생이름', '학생성명', '한글이름', '한글성명', 'name', 'studentname', 'fullname'],
  no: ['번호', '번', '출석번호', '학생번호', '학번', 'no', 'number', 'num', '#'],
  gender: ['성별', '남녀', 'gender', 'sex'],
  front: ['앞자리', '앞자리희망', '앞자리필요', '앞줄', '시력', '배려', 'front', 'frontrow', 'frontseat'],
  note: ['비고', '메모', '특이사항', '참고', '학적', '학적변동', 'note', 'notes', 'memo', 'remarks'],
} as const
type Field = keyof typeof headerWords

const cellText = (value: unknown) => String(value ?? '').replace(/\s+/g, ' ').trim()
// "성별 (남/여)", "이름(한글)" 같은 머리글도 알아보도록 괄호 안 설명과 공백·기호를 뺀다.
const headerKey = (value: string) =>
  value
    .replace(/\(.*?\)|\[.*?\]|（.*?）/g, '')
    .replace(/[\s._\-·:/*]/g, '')
    .toLowerCase()

function fieldOf(value: string): Field | undefined {
  const key = headerKey(value)
  if (!key) return undefined
  return (Object.keys(headerWords) as Field[]).find((field) =>
    (headerWords[field] as readonly string[]).includes(key),
  )
}

export const parseGender = (value: string): Gender =>
  GENDER_M.test(value) ? 'M' : GENDER_F.test(value) ? 'F' : ''

const parseFront = (value: string, loose: boolean) =>
  FRONT_MARK.test(value) || (loose && FRONT_LOOSE.test(value))

function parseNumber(value: string): number | null {
  const match = value.match(/^\d{1,6}/)
  if (!match) return null
  const n = Number(match[0])
  // 학번(20315 = 2학년 3반 15번)이면 끝 두 자리가 번호
  return n >= 1000 ? n % 100 : n
}

type Columns = { name: number; no?: number; gender?: number; front?: number; note?: number }

/** 머리글 줄에서 칸 묶음을 찾는다. "번호 성명 성별 | 번호 성명 성별"처럼 두 벌로 나눈 명렬표도 읽는다. */
function blocksFromHeader(header: string[]): Columns[] {
  const fields = header.map(fieldOf)
  const names = fields.flatMap((field, index) => (field === 'name' ? [index] : []))
  const blocks: Columns[] = names.map((name) => ({ name }))
  fields.forEach((field, index) => {
    if (!field || field === 'name') return
    // 번호는 이름 왼쪽, 나머지는 이름 오른쪽에 붙는 것이 보통이다.
    const preferred =
      field === 'no'
        ? names.find((name) => name > index)
        : [...names].reverse().find((name) => name < index)
    const nearest = preferred ?? names.reduce((a, b) => (Math.abs(b - index) < Math.abs(a - index) ? b : a))
    const block = blocks[names.indexOf(nearest)]
    if (block[field] === undefined) block[field] = index
  })
  return blocks
}

/** 머리글이 없을 때: 칸마다 들어 있는 값의 모양으로 짐작한다. */
function guessBlock(rows: string[][]): Columns | undefined {
  const width = Math.max(0, ...rows.map((row) => row.length))
  const share = (col: number, test: (v: string) => boolean) => {
    const values = rows.map((row) => row[col] ?? '').filter(Boolean)
    return values.length ? values.filter(test).length / values.length : 0
  }
  const filled = (col: number) => rows.some((row) => row[col])
  const cols = [...Array(width).keys()].filter(filled)
  const no = cols.find((col) => share(col, (v) => /^\d{1,6}[.)번]?$/.test(v)) >= 0.8)
  const gender = cols.find((col) => col !== no && share(col, (v) => parseGender(v) !== '') >= 0.8)
  const front = cols.find((col) => col !== no && col !== gender && share(col, (v) => parseFront(v, false)) === 1)
  const others = cols.filter((col) => col !== no && col !== gender && col !== front)
  // 글자로 된 값이 가장 많은 칸을 이름으로 본다.
  const score = (col: number) => share(col, (v) => !/^[\d\s.,:/-]+$/.test(v))
  const name = others.sort((a, b) => score(b) - score(a))[0]
  if (name !== undefined && score(name) > 0) return { name, no, gender, front }
  // 번호만 적은 목록은 번호를 이름으로 쓴다.
  if (no !== undefined) return { name: no, no }
  return undefined
}

/** prefix: 번호 칸이 학번(1401)이었으면 번호를 뺀 앞부분(14) */
export type RosterResult = { students: Student[]; skipped: number; prefix: string }

/** 엑셀·붙여 넣은 글의 표(2차원 배열)에서 학생 명단을 만든다. */
export function rosterFromRows(input: unknown[][]): RosterResult {
  const rows = input.map((row) => (Array.isArray(row) ? row.map(cellText) : []))
  const headerIndex = rows.slice(0, 25).findIndex((row) => row.some((cell) => fieldOf(cell) === 'name'))
  let blocks: Columns[]
  let body: string[][]
  if (headerIndex >= 0) {
    blocks = blocksFromHeader(rows[headerIndex])
    body = rows.slice(headerIndex + 1)
  } else {
    const guessed = guessBlock(rows)
    blocks = guessed ? [guessed] : []
    body = rows
  }

  const found: Omit<Student, 'id'>[] = []
  let skipped = 0
  const prefixes = new Set<string>()
  for (const block of blocks) {
    const loose = headerIndex >= 0
    for (const row of body) {
      const name = (row[block.name] ?? '').replace(/^\d{1,3}[.)]\s*/, '')
      if (!name || name.length > 30 || TOTAL_ROW.test(name) || fieldOf(name)) continue
      const note = block.note === undefined ? '' : row[block.note] ?? ''
      if (LEFT_CLASS.test(name) || LEFT_CLASS.test(note)) {
        skipped++
        continue
      }
      const noCell = block.no === undefined ? '' : row[block.no] ?? ''
      prefixes.add(noCell.match(/^(\d{2,4})\d{2}(?!\d)/)?.[1] ?? '')
      found.push({
        no: block.name === block.no ? parseNumber(name) : parseNumber(noCell),
        name: block.name === block.no ? String(parseNumber(name) ?? name) : name,
        gender: block.gender === undefined ? '' : parseGender(row[block.gender] ?? ''),
        front: block.front === undefined ? false : parseFront(row[block.front] ?? '', loose),
      })
    }
  }
  if (found.length && found.every((student) => student.no !== null)) {
    found.sort((a, b) => a.no! - b.no!)
  }
  return { students: withIds(found), skipped, prefix: prefixes.size === 1 ? [...prefixes][0] : '' }
}

export function withIds(list: Omit<Student, 'id'>[]): Student[] {
  const used = new Map<string, number>()
  return list.map((student) => {
    const base = `${student.no ?? ''}:${student.name}`
    const count = (used.get(base) ?? 0) + 1
    used.set(base, count)
    return { ...student, id: count === 1 ? base : `${base}#${count}` }
  })
}

/* ───────────── 자리에 보이는 글 ───────────── */

/** 자리에 보이는 방식: 번호와 이름 / 이름만 / 번호만 */
export type LabelMode = 'both' | 'name' | 'number'
export const labelModes: readonly LabelMode[] = ['both', 'name', 'number']

/** 번호만으로 만든 명단(이름 칸이 번호와 같은 학생)인지 */
export const numbersOnly = (s: Student) => s.no !== null && s.name === String(s.no)

/** 명단에 번호와 이름이 함께 있는 학생이 있으면 표시 방식을 고를 수 있다. */
export const canChooseLabel = (students: Student[]) => students.some((s) => s.no !== null && !numbersOnly(s))

/**
 * 자리에 쓸 글. 번호가 없는 학생은 어느 방식에서도 이름이 나오고,
 * 번호만 만든 명단은 번호가 크게 나온다(big).
 */
export function seatParts(s: Student, mode: LabelMode): { no: string; name: string; big: boolean } {
  if (numbersOnly(s)) return { no: '', name: String(s.no), big: true }
  if (s.no === null || mode === 'name') return { no: '', name: s.name, big: false }
  if (mode === 'number') return { no: '', name: String(s.no), big: true }
  return { no: String(s.no), name: s.name, big: false }
}

/** 이미지·공개 연출처럼 한 줄 글자만 쓰는 곳의 표시 */
export function seatText(s: Student, mode: LabelMode): string {
  const { no, name } = seatParts(s, mode)
  return no ? `${no} ${name}` : name
}

/** 번호만으로 명단 만들기. missing은 전출 등으로 비어 있는 번호 */
export const numberedRoster = (last: number, missing: readonly number[] = []): Student[] =>
  withIds(
    Array.from({ length: last }, (_, i) => i + 1)
      .filter((no) => !missing.includes(no))
      .map((no) => ({ no, name: String(no), gender: '' as Gender, front: false })),
  )

/** 명단의 끝 번호와 중간에 빠진 번호 */
export function numbersOf(students: Student[]): { last: number; missing: number[] } {
  const used = new Set(students.flatMap((s) => (s.no === null ? [] : [s.no])))
  const last = used.size ? Math.max(...used) : students.length
  const missing: number[] = []
  if (used.size) for (let no = 1; no < last; no++) if (!used.has(no)) missing.push(no)
  return { last, missing }
}

/** "7, 15 20-22" → [7, 15, 20, 21, 22] */
export function parseNumberList(text: string, max: number): number[] {
  const found = new Set<number>()
  for (const [, from, to] of text.matchAll(/(\d+)(?:\s*[-~～]\s*(\d+))?/g)) {
    const end = Math.min(Number(to ?? from), max)
    for (let no = Math.max(1, Number(from)); no <= end; no++) found.add(no)
  }
  return [...found].sort((a, b) => a - b)
}

/** 이름만 적은 명단에 번호를 차례로 붙인다. 쓰던 번호와 사람 수가 같으면 그 번호(빠진 번호 포함)를 그대로 쓴다. */
export function numberNames(students: Student[], numbers: readonly number[] = []): Student[] {
  const use = numbers.length === students.length ? [...numbers].sort((a, b) => a - b) : students.map((_, i) => i + 1)
  return withIds(students.map(({ id: _, ...student }, i) => ({ ...student, no: use[i] })))
}

/**
 * 명단을 바꿔 넣을 때 뽑아 둔 자리를 이어 쓰기 위한 짝 맞추기(옛 id → 새 id).
 * 번호만 있던 명단에 이름을 넣거나 그 반대면 번호로, 같은 반 명단을 고쳐 넣었으면 학생으로 맞춘다.
 * 다른 반 명단이면 null.
 */
export function carryRoster(before: Student[], after: Student[]): Map<string, string> | null {
  const map = new Map<string, string>()
  const used = new Set<string>()
  const link = (from: Student, to: Student | undefined) => {
    if (!to || map.has(from.id) || used.has(to.id)) return
    map.set(from.id, to.id)
    used.add(to.id)
  }
  const byNo = () => {
    const found = new Map<number, Student>()
    for (const s of after) if (s.no !== null && !found.has(s.no)) found.set(s.no, s)
    for (const s of before) if (s.no !== null) link(s, found.get(s.no))
  }
  if (before.some(numbersOnly) || after.some(numbersOnly)) {
    byNo()
    return map.size ? map : null
  }
  const found = new Map(after.map((s) => [s.id, s]))
  for (const s of before) link(s, found.get(s.id))
  if (!map.size || map.size * 2 < before.length) return null
  byNo()
  return map
}

/** 자리가 없는 학생을 빈자리에 앞쪽부터 앉힌다. 못 앉은 학생 수를 돌려준다. */
export function fillEmpty(layout: Layout, students: Student[], assignment: Map<string, string>): number {
  const seated = new Set(assignment.values())
  const waiting = students.filter((s) => !seated.has(s.id)).sort((a, b) => Number(b.front) - Number(a.front))
  for (const seat of seatsOf(layout)) {
    if (!waiting.length) break
    if (!assignment.has(seat.key)) assignment.set(seat.key, waiting.shift()!.id)
  }
  return waiting.length
}

/** 직접 입력한 글을 표로 바꾼다. 엑셀에서 복사한 글(탭 구분)도, "1 김민준 남 O" 같은 한 줄 입력도 받는다. */
export function rowsFromText(text: string): string[][] {
  const lines = text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  if (lines.length === 1 && !lines[0].includes('\t')) {
    const items = lines[0].split(/[,，、;]/).map((item) => item.trim()).filter(Boolean)
    if (items.length > 1) return items.map(splitLine)
    const words = lines[0].split(/\s+/)
    if (words.length > 2 && words.every((word) => /^[가-힣]{2,5}$/.test(word))) return words.map((word) => ['', word, '', ''])
  }
  return lines.map(splitLine)
}

function splitLine(line: string): string[] {
  if (line.includes('\t')) return line.split('\t').map((cell) => cell.trim())
  if (line.includes(',')) return line.split(',').map((cell) => cell.trim())
  let words = line.split(/\s+/)
  let no = ''
  let gender = ''
  let front = ''
  const lead = words[0].match(/^(\d{1,3})[.)번]?$/)
  if (lead && words.length > 1) {
    no = lead[1]
    words = words.slice(1)
  }
  while (words.length > 1) {
    const last = words[words.length - 1]
    if (!gender && parseGender(last)) gender = words.pop()!
    else if (!front && parseFront(last, false)) front = words.pop()!
    else break
  }
  return [no, words.join(' '), gender, front]
}

/* ───────────── 자리 배정 ───────────── */

export type Rules = {
  pairRule: PairRule
  /** 앞자리 학생이 앉을 수 있는 앞쪽 줄 수 */
  frontRows: number
  separate: [string, string][]
  /** 지난 배치(자리 → 학생). 주면 같은 짝·같은 자리를 피한다. */
  previous?: Map<string, string>
}

export type Issues = { front: number; separate: number; pair: number; repeat: number }
export type DrawResult =
  | { ok: true; assignment: Map<string, string>; issues: Issues }
  | { ok: false; missing: number }

// 조건을 어긴 정도에 매기는 벌점. 앞자리·떨어뜨리기는 반드시 지킬 조건으로 크게 준다.
const weight = { front: 1000, separate: 400, sameDesk: 400, empty: 50, repeatPartner: 40, pair: 30, repeatSeat: 6 }

/** 0 이상 1 미만의 난수. 뽑기 결과를 예측할 수 없게 crypto를 쓴다. */
function makeRandom(): () => number {
  const buffer = new Uint32Array(256)
  let index = buffer.length
  return () => {
    if (index >= buffer.length) {
      crypto.getRandomValues(buffer)
      index = 0
    }
    return buffer[index++] / 2 ** 32
  }
}

/**
 * 고정한 자리(locked)는 그대로 두고 나머지 학생을 자리에 배정한다.
 * 무작위 배치에서 시작해 벌점이 줄거나 같은 맞바꾸기만 받아들이는 방식(여러 번 다시 시작)이라
 * 조건이 없으면 완전한 무작위, 조건이 있으면 조건을 지키는 배치 가운데 무작위에 가깝게 나온다.
 */
export function drawSeats(
  layout: Layout,
  students: Student[],
  locked: Map<string, string>,
  rules: Rules,
  random: () => number = makeRandom(),
): DrawResult {
  const seats = seatsOf(layout)
  const seatIndex = new Map(seats.map((seat, i) => [seat.key, i]))
  const studentIndex = new Map(students.map((student, i) => [student.id, i]))
  const at = new Int32Array(seats.length).fill(-1)
  const fixed = new Uint8Array(seats.length)
  const placed = new Set<number>()

  for (const [key, id] of locked) {
    const i = seatIndex.get(key)
    const s = studentIndex.get(id)
    if (i === undefined || s === undefined || placed.has(s)) continue
    at[i] = s
    fixed[i] = 1
    placed.add(s)
  }
  const freeSeats = seats.flatMap((_, i) => (fixed[i] ? [] : [i]))
  const pool = students.flatMap((_, s) => (placed.has(s) ? [] : [s]))
  if (pool.length > freeSeats.length) return { ok: false, missing: pool.length - freeSeats.length }

  // 벌점 계산에 쓰는 표를 미리 만든다.
  const deskPairs: [number, number][] = []
  seats.forEach((a, i) =>
    seats.forEach((b, j) => {
      if (i < j && deskmates(a, b, layout.group)) deskPairs.push([i, j])
    }),
  )
  const separate = rules.separate
    .map(([a, b]) => [studentIndex.get(a), studentIndex.get(b)] as const)
    .filter((pair): pair is readonly [number, number] => pair[0] !== undefined && pair[1] !== undefined && pair[0] !== pair[1])
  const previousSeat = new Map<number, string>()
  const previousPartners = new Set<string>()
  if (rules.previous) {
    const old = [...rules.previous].flatMap(([key, id]) => {
      const s = studentIndex.get(id)
      return s === undefined ? [] : [{ s, key, ...parseKey(key) }]
    })
    for (const a of old) {
      previousSeat.set(a.s, a.key)
      for (const b of old) if (a.s < b.s && deskmates(a, b, layout.group)) previousPartners.add(`${a.s}:${b.s}`)
    }
  }
  const pairKey = (a: number, b: number) => (a < b ? `${a}:${b}` : `${b}:${a}`)
  const lastRow = layout.rows - 1
  const frontRows = Math.max(1, rules.frontRows)
  const where = new Int32Array(students.length)

  function issues(): Issues & { cost: number } {
    const result = { front: 0, separate: 0, pair: 0, repeat: 0, cost: 0 }
    where.fill(-1)
    for (let i = 0; i < seats.length; i++) {
      const s = at[i]
      const { row, key } = seats[i]
      if (s < 0) {
        result.cost += weight.empty * (lastRow - row)
        continue
      }
      where[s] = i
      if (students[s].front && row >= frontRows) {
        result.front++
        result.cost += weight.front * (row - frontRows + 1)
      }
      if (previousSeat.get(s) === key) result.cost += weight.repeatSeat
    }
    for (const [i, j] of deskPairs) {
      const a = at[i]
      const b = at[j]
      if (a < 0 || b < 0) continue
      const ga = students[a].gender
      const gb = students[b].gender
      if (ga && gb && ((rules.pairRule === 'mixed' && ga === gb) || (rules.pairRule === 'same' && ga !== gb))) {
        result.pair++
        result.cost += weight.pair
      }
      if (previousPartners.has(pairKey(a, b))) {
        result.repeat++
        result.cost += weight.repeatPartner
      }
    }
    for (const [a, b] of separate) {
      const i = where[a]
      const j = where[b]
      if (i < 0 || j < 0) continue
      const sa = seats[i]
      const sb = seats[j]
      if (Math.abs(sa.row - sb.row) <= 1 && Math.abs(sa.col - sb.col) <= 1) {
        result.separate++
        result.cost += weight.separate + (deskmates(sa, sb, layout.group) ? weight.sameDesk : 0)
      }
    }
    return result
  }

  const fill = [...pool, ...Array(freeSeats.length - pool.length).fill(-1)]
  let best: { at: Int32Array; cost: number } | undefined
  const rounds = freeSeats.length > 1 ? 14 : 1
  const steps = Math.min(6000, 60 * freeSeats.length + 400)
  for (let round = 0; round < rounds; round++) {
    // 피셔-예이츠 섞기
    for (let i = fill.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[fill[i], fill[j]] = [fill[j], fill[i]]
    }
    freeSeats.forEach((seat, k) => (at[seat] = fill[k]))
    let cost = issues().cost
    for (let step = 0; step < steps && cost > 0 && freeSeats.length > 1; step++) {
      const i = freeSeats[Math.floor(random() * freeSeats.length)]
      const j = freeSeats[Math.floor(random() * freeSeats.length)]
      if (i === j || at[i] === at[j]) continue
      ;[at[i], at[j]] = [at[j], at[i]]
      const next = issues().cost
      if (next <= cost) cost = next
      else [at[i], at[j]] = [at[j], at[i]]
    }
    if (!best || cost < best.cost) best = { at: at.slice(), cost }
    if (best.cost === 0) break
  }

  at.set(best!.at)
  const { cost: _, ...found } = issues()
  const assignment = new Map<string, string>()
  seats.forEach((seat, i) => {
    if (at[i] >= 0) assignment.set(seat.key, students[at[i]].id)
  })
  return { ok: true, assignment, issues: found }
}
