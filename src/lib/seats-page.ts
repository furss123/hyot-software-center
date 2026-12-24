// 자리 뽑기 화면. 계산은 seats-core.ts, 한 명씩 공개는 seats-show.ts, 문구는 seats-copy.ts.
// 명단은 이 브라우저 안에서만 다루며, '명단 기억'을 켰을 때만 localStorage에 저장한다.
// 데스크톱 앱(SeatPicker/src/main.ts)과 같은 흐름이다.
import { chairMask, icons, offMask } from './seats-art'
import { seatsCopy } from './seats-copy'
import { canPrintRoster, readPrintOptions, startPrint, type PrintOptions } from './seats-print'
import {
  canChooseLabel,
  carryRoster,
  drawSeats,
  fillEmpty,
  labelModes,
  limits,
  numberedRoster,
  numberNames,
  numbersOf,
  numbersOnly,
  parseKey,
  parseNumberList,
  rosterFromRows,
  rowsFromText,
  seatKey,
  seatParts,
  seatsOf,
  seatText,
  type Gender,
  type Layout,
  type LabelMode,
  type PairRule,
  type RosterResult,
  type Student,
} from './seats-core'
import { Show } from './seats-show'
import { Sound } from './seats-sound'

type StartView = 'choose' | 'text'
type View = 'student' | 'teacher'
type Reveal = 'all' | 'one'
type Saved = { arrangement: [string, string][]; locked: string[]; date: string }

const MAX_STUDENTS = 120
const settingsKey = 'seats-settings'
const dataKey = 'seats-data'

const root = document.querySelector<HTMLElement>('[data-seats]')!
const $ = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
const $$ = <T extends Element = HTMLElement>(selector: string) => [...root.querySelectorAll<T>(selector)]
const locale = document.documentElement.lang === 'en' ? 'en' : 'ko'
const copy = seatsCopy[locale]
document.documentElement.style.setProperty('--chair', chairMask)
document.documentElement.style.setProperty('--off-mark', offMask)

const app = $('[data-app]')
const setup = $('[data-setup]')
const startPanel = $('[data-start]')
const startViews = $$('[data-start-view]')
const startCancel = $<HTMLButtonElement>('[data-start-cancel]')
const dropzone = $('[data-dropzone]')
const fileInput = $<HTMLInputElement>('[data-file]')
const textInput = $<HTMLTextAreaElement>('[data-text]')
const countInput = $<HTMLInputElement>('[data-count]')
const missingInput = $<HTMLInputElement>('[data-missing]')
const numbersBox = $('[data-numbers]')
const nameTip = $('[data-name-tip]')
const addForm = $('[data-add-form]')
const addInput = $<HTMLInputElement>('[data-add-name]')
const useNumbers = $<HTMLButtonElement>('[data-use-numbers]')
const keepNote = $('[data-keep-note]')
const rosterReport = $('[data-roster-report]')
const rosterStep = $('[data-step="roster"]')
const startLabel = $('[data-start-label]')
const roomSize = $('[data-room-size]')
const hint = $('[data-hint]')
const selectionTip = $('[data-selection-tip]')
const rosterCount = $('[data-roster-count]')
const rosterMeta = $('[data-roster-meta]')
const rosterList = $<HTMLOListElement>('[data-roster-list]')
const classInput = $<HTMLInputElement>('[data-class-name]')
const labelPick = $('[data-label-pick]')
const addNames = $<HTMLButtonElement>('[data-add-names]')
const undoButton = $<HTMLButtonElement>('[data-undo]')
const redoButton = $<HTMLButtonElement>('[data-redo]')
const pairNote = $('[data-pair-note]')
const addRow = $<HTMLButtonElement>('[data-add-row]')
const labelButtons = $$<HTMLButtonElement>('[data-label]')
const groupButtons = $$<HTMLButtonElement>('[data-group]')
const pairButtons = $$<HTMLButtonElement>('[data-pair]')
const frontBox = $('[data-front-box]')
const separateA = $<HTMLSelectElement>('[data-separate-a]')
const separateB = $<HTMLSelectElement>('[data-separate-b]')
const separateAdd = $<HTMLButtonElement>('[data-separate-add]')
const pairsList = $<HTMLUListElement>('[data-pairs]')
const separateBox = $('[data-separate-box]')
const avoidBox = $('[data-avoid-box]')
const avoidInput = $<HTMLInputElement>('[data-avoid]')
const previousDate = $('[data-previous-date]')
const rememberInput = $<HTMLInputElement>('[data-remember]')
const chart = $('[data-chart]')
const viewSwitch = $('[data-view-switch]')
const viewButtons = $$<HTMLButtonElement>('[data-view]')
const soundButton = $<HTMLButtonElement>('[data-sound]')
const fullscreenButton = $<HTMLButtonElement>('[data-fullscreen]')
const imageButton = $<HTMLButtonElement>('[data-image]')
const printButton = $<HTMLButtonElement>('[data-print]')
const stage = $('[data-stage]')
const front = $('[data-front]')
const room = $('[data-room]')
const summary = $('[data-summary]')
const selection = $('[data-selection]')
const selectionName = $('[data-selection-name]')
const lockButton = $<HTMLButtonElement>('[data-lock]')
const offButton = $<HTMLButtonElement>('[data-toggle-off]')
const markButton = $<HTMLButtonElement>('[data-mark]')
const markLabel = $('[data-mark-label]')
const markCount = $('[data-mark-count]')
const markBar = $('[data-mark-bar]')
const markSummary = $('[data-mark-summary]')
const showBar = $('[data-show-bar]')
const autoButton = $<HTMLButtonElement>('[data-auto]')
const revealAllButton = $<HTMLButtonElement>('[data-reveal-all]')
const revealSwitch = $('[data-reveal-mode]')
const revealButtons = $$<HTMLButtonElement>('[data-reveal]')
const drawButton = $<HTMLButtonElement>('[data-draw]')
const drawIcon = $('[data-draw-icon]')
const drawLabel = $('[data-draw-label]')
const chartReport = $('[data-chart-report]')

const state = {
  /** 가운데 '학생 명단 넣기' 화면을 보이는지 */
  starting: false,
  startView: 'choose' as StartView,
  /** '자리를 누르면 바꾸기' 안내를 본 적 있는지 */
  hintSeen: false,
  /** 번호로 뽑을 때 끝 번호와 빠진 번호 (마지막 값을 기억) */
  count: 28,
  missing: [] as number[],
  roster: [] as Student[],
  layout: { cols: 6, rows: 5, group: 2, off: [] } as Layout,
  pairRule: 'any' as PairRule,
  frontRows: 2,
  avoid: true,
  separate: [] as [string, string][],
  view: 'student' as View,
  /** 자리에 보이는 방식: 번호 이름 / 이름 / 번호 */
  label: 'both' as LabelMode,
  reveal: 'all' as Reveal,
  sound: true,
  title: '',
  remember: false,
  /** 자리 → 학생 id */
  assignment: new Map<string, string>(),
  /** 다시 뽑아도 그대로 둘 자리 */
  locked: new Set<string>(),
  /** 지난 배치. 날짜가 바뀐 뒤 다시 뽑을 때 같은 짝·자리를 피하는 기준 */
  previous: null as Saved | null,
  /** 지금 배치를 만든 날짜(YYYY-MM-DD) */
  currentDate: '',
  selected: null as string | null,
  /** 'X 표시' 중: 자리를 누르면 바로 X를 넣고 뺀다 */
  marking: false,
  print: readPrintOptions(null) as PrintOptions,
  /** 명단 파일의 학번에서 번호를 뺀 앞부분 */
  idPrefix: '',
  message: '',
  messageError: false,
}

const sound = new Sound(true)
let show: Show | null = null
/** X를 표시해 옮겨 앉힌 학생. X를 지우면 원래 자리로 돌려놓는다. */
const displaced = new Map<string, { id: string; to: string | null; locked: boolean }>()

/* ───────────── 저장 ───────────── */

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
const isInt = (n: unknown, min: number, max: number): n is number =>
  Number.isInteger(n) && (n as number) >= min && (n as number) <= max

function readJson(key: string): Record<string, unknown> | undefined {
  try {
    const raw = localStorage.getItem(key)
    const value = raw ? JSON.parse(raw) : undefined
    return value && typeof value === 'object' ? value : undefined
  } catch {
    return undefined
  }
}

const isPairList = (value: unknown): value is [string, string][] =>
  Array.isArray(value) && value.every((pair) => Array.isArray(pair) && pair.length === 2 && pair.every((v) => typeof v === 'string'))

function readSaved(value: unknown): Saved | null {
  if (!value || typeof value !== 'object') return null
  const saved = value as Partial<Saved>
  if (!isPairList(saved.arrangement) || typeof saved.date !== 'string') return null
  const locked = Array.isArray(saved.locked) ? saved.locked.filter((key): key is string => typeof key === 'string') : []
  return { arrangement: saved.arrangement, locked, date: saved.date }
}

function load() {
  const settings = readJson(settingsKey) ?? {}
  const layout = settings.layout as Partial<Layout> | undefined
  if (layout && isInt(layout.cols, ...limits.cols) && isInt(layout.rows, ...limits.rows) && isInt(layout.group, ...limits.group)) {
    const off = Array.isArray(layout.off) ? layout.off.filter((key): key is string => typeof key === 'string') : []
    state.layout = { cols: layout.cols, rows: layout.rows, group: layout.group, off }
    pruneToLayout()
  }
  if (['any', 'mixed', 'same'].includes(settings.pairRule as string)) state.pairRule = settings.pairRule as PairRule
  if (isInt(settings.frontRows, 1, limits.rows[1])) state.frontRows = settings.frontRows
  if (typeof settings.avoid === 'boolean') state.avoid = settings.avoid
  if (settings.view === 'student' || settings.view === 'teacher') state.view = settings.view
  if (settings.reveal === 'all' || settings.reveal === 'one') state.reveal = settings.reveal
  if (labelModes.includes(settings.label as LabelMode)) state.label = settings.label as LabelMode
  if (typeof settings.sound === 'boolean') state.sound = settings.sound
  if (typeof settings.title === 'string') state.title = settings.title.slice(0, 40)
  if (typeof settings.hintSeen === 'boolean') state.hintSeen = settings.hintSeen
  if (isInt(settings.count, 1, MAX_STUDENTS)) state.count = settings.count
  if (Array.isArray(settings.missing)) state.missing = settings.missing.filter((n) => isInt(n, 1, MAX_STUDENTS))
  state.print = readPrintOptions(settings.print)
  if (typeof settings.idPrefix === 'string') state.idPrefix = settings.idPrefix
  state.remember = settings.remember === true
  if (!state.remember) return

  const data = readJson(dataKey) ?? {}
  if (Array.isArray(data.roster)) {
    state.roster = data.roster
      .filter(
        (s): s is Student =>
          !!s &&
          typeof s.id === 'string' &&
          typeof s.name === 'string' &&
          (s.no === null || Number.isInteger(s.no)) &&
          ['M', 'F', ''].includes(s.gender) &&
          typeof s.front === 'boolean',
      )
      .slice(0, MAX_STUDENTS)
  }
  const ids = new Set(state.roster.map((s) => s.id))
  if (isPairList(data.separate)) state.separate = data.separate.filter(([a, b]) => ids.has(a) && ids.has(b))
  const current = readSaved(data.current)
  if (current) {
    state.assignment = new Map(current.arrangement.filter(([, id]) => ids.has(id)))
    state.locked = new Set(current.locked.filter((key) => state.assignment.has(key)))
    state.currentDate = current.date
    pruneToLayout()
  }
  // 다른 날에 만든 배치를 열었으면 그 배치가 '지난 배치'가 된다.
  state.previous = current && current.date !== today() ? current : readSaved(data.previous)
}

function save() {
  try {
    const { layout, pairRule, frontRows, avoid, view, label, reveal, sound, title, remember, hintSeen, count, missing, print, idPrefix } = state
    localStorage.setItem(
      settingsKey,
      JSON.stringify({ layout, pairRule, frontRows, avoid, view, label, reveal, sound, title, remember, hintSeen, count, missing, print, idPrefix }),
    )
    if (!remember) {
      localStorage.removeItem(dataKey)
      return
    }
    const current: Saved | undefined = state.assignment.size
      ? { arrangement: [...state.assignment], locked: [...state.locked], date: state.currentDate || today() }
      : undefined
    localStorage.setItem(
      dataKey,
      JSON.stringify({ roster: state.roster, separate: state.separate, current, previous: state.previous ?? undefined }),
    )
  } catch {
    // 저장소를 막은 브라우저에서도 화면은 그대로 쓸 수 있다.
  }
}

/* ───────────── 상태 바꾸기 ───────────── */

const byId = () => new Map(state.roster.map((s) => [s.id, s]))
const nameOf = (s: Student) => (numbersOnly(s) ? copy.numberName(s.no!) : s.name)
const listLabel = (s: Student) => (s.no !== null && !numbersOnly(s) ? `${s.no}. ${s.name}` : nameOf(s))

function setMessage(text: string, error = false) {
  state.message = text
  state.messageError = error
}

/** 교실 크기가 바뀐 뒤 범위 밖의 자리 정보를 지운다. */
function pruneToLayout() {
  const { rows, cols } = state.layout
  const inside = (key: string) => {
    const { row, col } = parseKey(key)
    return row < rows && col < cols
  }
  state.layout.off = state.layout.off.filter(inside)
  for (const key of [...state.assignment.keys()]) {
    if (!inside(key) || state.layout.off.includes(key)) state.assignment.delete(key)
  }
  for (const key of [...state.locked]) if (!state.assignment.has(key)) state.locked.delete(key)
  if (state.selected && !inside(state.selected)) state.selected = null
  state.frontRows = clamp(state.frontRows, 1, rows)
}

/** 명단에 맞게 세로 줄 수(모자라면 가로 칸 수도)를 늘린다. shrink면 남는 줄도 줄인다. */
function fitRoom(count: number, shrink = false) {
  const layout = state.layout
  const capacity = () => layout.rows * layout.cols - layout.off.length
  if (capacity() >= count && (!shrink || capacity() - count < layout.cols)) return
  layout.rows = clamp(Math.ceil((count + layout.off.length) / layout.cols), limits.rows[0], limits.rows[1])
  if (capacity() < count) layout.cols = clamp(Math.ceil(count / layout.rows), limits.cols[0], limits.cols[1])
  pruneToLayout()
}

/** 명단이 바뀌어 학생 id가 달라졌을 때 자리·따로 앉히기·지난 배치를 새 id로 옮긴다. */
function moveIds(map: ReadonlyMap<string, string>) {
  const moved = [...state.assignment].flatMap(([key, id]): [string, string][] => {
    const next = map.get(id)
    return next ? [[key, next]] : []
  })
  state.assignment = new Map(moved)
  for (const key of [...state.locked]) if (!state.assignment.has(key)) state.locked.delete(key)
  state.separate = state.separate.flatMap(([a, b]): [string, string][] => {
    const x = map.get(a)
    const y = map.get(b)
    return x && y ? [[x, y]] : []
  })
  if (state.previous) {
    const arrangement = state.previous.arrangement.map(([key, id]): [string, string] => [key, map.get(id) ?? id])
    state.previous = { ...state.previous, arrangement }
  }
}

/** 뽑은 뒤에 학생이나 자리가 늘었으면 자리 없는 학생을 빈자리에 앉힌다. */
function seatRest() {
  if (state.assignment.size) fillEmpty(state.layout, state.roster, state.assignment)
}

function setRoster(students: Student[], note = '', prefix = '') {
  checkpoint()
  state.idPrefix = prefix
  const notes = [note]
  if (students.length > MAX_STUDENTS) {
    students = students.slice(0, MAX_STUDENTS)
    notes.push(copy.tooMany(MAX_STUDENTS))
  }
  const before = state.roster
  if (students.every((s) => s.no === null)) {
    // 이름만 있는 명단: 번호를 차례로 붙여 ‘번호 이름’으로 보이게 한다.
    students = numberNames(students, before.flatMap((s) => (s.no === null ? [] : [s.no])))
    notes.push(copy.numbered)
  }
  const carry = carryRoster(before, students)
  if (carry && before.every(numbersOnly)) {
    // 번호에 적어 둔 성별·앞자리는 이름을 넣어도 남긴다.
    const old = new Map(before.map((s) => [carry.get(s.id), s]))
    students = students.map((s) => ({ ...s, gender: s.gender || (old.get(s.id)?.gender ?? ''), front: s.front || !!old.get(s.id)?.front }))
  }
  state.roster = students
  moveIds(carry ?? new Map())
  if (state.assignment.size) notes.push(copy.seatsKept)
  else state.currentDate = ''
  displaced.clear()
  state.selected = null
  state.starting = false
  state.startView = 'choose'
  fitRoom(students.length, !state.assignment.size && !state.layout.off.length)
  seatRest()
  report(rosterReport, '')
  setMessage(notes.filter(Boolean).join('  '))
  renderRosterList()
  update()
}

/** 번호로 쓰는 명단의 끝 번호·빠진 번호를 바꾼다. 이미 적은 이름과 뽑아 둔 자리는 그대로 둔다. */
function setNumbers(last: number, missing: readonly number[]) {
  const old = new Map(state.roster.map((s) => [s.no, s]))
  const next = numberedRoster(last, missing).map((s) => old.get(s.no) ?? s)
  if (!next.length) {
    renderSetup()
    return
  }
  checkpoint()
  state.roster = next
  dropMissing()
  fitRoom(next.length, !state.assignment.size && !state.layout.off.length)
  seatRest()
  setMessage('')
  renderRosterList()
  update()
}

/** 명단에 없는 학생을 자리와 조건에서 뺀다. */
function dropMissing() {
  const ids = new Set(state.roster.map((s) => s.id))
  for (const [key, id] of [...state.assignment]) {
    if (ids.has(id)) continue
    state.assignment.delete(key)
    state.locked.delete(key)
  }
  state.separate = state.separate.filter(([a, b]) => ids.has(a) && ids.has(b))
}

function removeStudent(id: string) {
  checkpoint()
  state.roster = state.roster.filter((s) => s.id !== id)
  if (!state.roster.length) state.roster = numberedRoster(state.count, state.missing)
  dropMissing()
  renderRosterList()
  update()
}

/** 다른 학생과 겹치지 않는 id */
function newId(no: number | null, name: string) {
  const base = `${no ?? ''}:${name}`
  const used = new Set(state.roster.map((s) => s.id))
  let id = base
  for (let n = 2; used.has(id); n++) id = `${base}#${n}`
  return id
}

/** 명단에서 이름을 고친다. 번호만 있던 학생은 이름이 생기고, 지우면 다시 번호만 남는다. */
function renameStudent(student: Student, text: string) {
  const name = text.replace(/\s+/g, ' ').trim().slice(0, 30) || (student.no === null ? student.name : String(student.no))
  if (name === student.name) return
  checkpoint()
  const from = student.id
  student.name = name
  student.id = newId(student.no, name)
  moveIds(new Map([...state.roster.map((s): [string, string] => [s.id, s.id]), [from, student.id]]))
}

/** 전학 온 학생처럼 한 명씩 더한다. 이미 뽑았으면 빈자리에 앉힌다. */
function addStudent(text: string) {
  const [found] = rosterFromRows(rowsFromText(text)).students
  if (!found || state.roster.length >= MAX_STUDENTS) return
  checkpoint()
  const numbered = state.roster.every((s) => s.no !== null)
  const no = found.no ?? (numbered ? numbersOf(state.roster).last + 1 : null)
  state.roster.push({ ...found, no, id: newId(no, found.name) })
  if (numbered) state.roster.sort((a, b) => a.no! - b.no!)
  fitRoom(state.roster.length)
  seatRest()
  setMessage('')
  renderRosterList()
  update()
}

/* 되돌리기: 뽑기·자리 바꾸기·X 표시·명단·교실 모양 */

const undoStack: string[] = []
let redoStack: string[] = []

const snapshot = () =>
  JSON.stringify({
    roster: state.roster,
    layout: state.layout,
    separate: state.separate,
    assignment: [...state.assignment],
    locked: [...state.locked],
    currentDate: state.currentDate,
    previous: state.previous,
  })

/** 바꾸기 직전에 부른다. */
function checkpoint() {
  const now = snapshot()
  if (undoStack[undoStack.length - 1] !== now) undoStack.push(now)
  if (undoStack.length > 60) undoStack.shift()
  redoStack = []
}

function travel(from: string[], to: string[]) {
  if (show && !show.ended) return
  animation?.finish()
  const now = snapshot()
  let target = from.pop()
  while (target === now) target = from.pop()
  if (target) {
    to.push(now)
    const past = JSON.parse(target)
    state.roster = past.roster
    state.layout = past.layout
    state.separate = past.separate
    state.assignment = new Map(past.assignment)
    state.locked = new Set(past.locked)
    state.currentDate = past.currentDate
    state.previous = past.previous
    state.selected = null
    state.frontRows = clamp(state.frontRows, 1, state.layout.rows)
    displaced.clear()
    setMessage('')
    renderRosterList()
  }
  update()
}

function swap(a: string, b: string) {
  const sa = state.assignment.get(a)
  const sb = state.assignment.get(b)
  const la = state.locked.has(a)
  const lb = state.locked.has(b)
  state.assignment.delete(a)
  state.assignment.delete(b)
  state.locked.delete(a)
  state.locked.delete(b)
  // 학생이 자리를 옮기면 고정도 학생을 따라간다.
  if (sa) state.assignment.set(b, sa)
  if (sb) state.assignment.set(a, sb)
  if (sa && la) state.locked.add(b)
  if (sb && lb) state.locked.add(a)
  state.currentDate = today()
}

/** 자리에 X를 넣거나 지운다. */
function setOff(key: string, on: boolean) {
  const off = new Set(state.layout.off)
  if (off.has(key) === on) return
  if (on) {
    off.add(key)
    state.layout.off = [...off]
    const id = state.assignment.get(key)
    if (!id) return
    // 앉아 있던 학생은 남은 빈자리 가운데 가장 앞쪽으로 옮긴다.
    const locked = state.locked.delete(key)
    state.assignment.delete(key)
    const empty = seatsOf(state.layout).find((seat) => !state.assignment.has(seat.key))
    if (empty) state.assignment.set(empty.key, id)
    displaced.set(key, { id, to: empty?.key ?? null, locked })
  } else {
    off.delete(key)
    state.layout.off = [...off]
    // 잘못 표시했다가 지우면 학생이 원래 자리로 돌아온다.
    const back = displaced.get(key)
    displaced.delete(key)
    const seated = new Set(state.assignment.values())
    if (back && (back.to === null ? !seated.has(back.id) : state.assignment.get(back.to) === back.id) && state.roster.some((s) => s.id === back.id)) {
      if (back.to) {
        state.assignment.delete(back.to)
        state.locked.delete(back.to)
      }
      state.assignment.set(key, back.id)
      if (back.locked) state.locked.add(key)
    }
    seatRest()
  }
  if (state.assignment.size) state.currentDate = today()
}

/** 누르기만 해도 X가 되는 때: 'X 표시' 중이거나 아직 뽑기 전 */
const painting = () => state.marking || !state.assignment.size

const hasGenders = () => state.roster.some((s) => s.gender === 'M') && state.roster.some((s) => s.gender === 'F')

/* ───────────── 화면 그리기 ───────────── */

function report(element: HTMLElement, text: string, error = false) {
  element.textContent = text
  element.toggleAttribute('data-error', error)
}

function setPressed(buttons: HTMLButtonElement[], attribute: string, value: string) {
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.getAttribute(attribute) === value))
}

function span(text: string) {
  const element = document.createElement('span')
  element.textContent = text
  return element
}

function chip(action: string, text: string, label: string) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'chip'
  button.dataset.act = action
  button.textContent = text
  button.setAttribute('aria-label', label)
  button.title = label
  return button
}

function renderRosterList() {
  const items = state.roster.map((student) => {
    const li = document.createElement('li')
    li.dataset.id = student.id
    const no = span(student.no === null ? '' : String(student.no))
    no.className = 'r-no num'
    const name = document.createElement('input')
    name.className = 'r-name'
    name.maxLength = 30
    name.autocomplete = 'off'
    name.spellcheck = false
    name.placeholder = copy.namePlaceholder
    name.setAttribute('aria-label', copy.nameOfNumber(student.no))
    name.value = numbersOnly(student) ? '' : student.name
    const gender = chip('gender', copy.gender[student.gender], copy.genderButton(nameOf(student)))
    const front = chip('front', copy.frontShort, copy.frontButton(nameOf(student)))
    front.setAttribute('aria-pressed', String(student.front))
    const remove = chip('remove', '×', copy.removeButton(nameOf(student)))
    remove.classList.add('ghost')
    li.append(no, name, gender, front, remove)
    return li
  })
  rosterList.replaceChildren(...items)
}

function renderSetup() {
  const roster = state.roster
  // 1단계: 번호로 시작하고, 이름을 넣으면 완료 표시
  const named = canPrintRoster(roster)
  const numbers = roster.some(numbersOnly)
  rosterStep.toggleAttribute('data-done', named && !numbers)
  numbersBox.hidden = !numbers
  nameTip.hidden = named
  addForm.hidden = numbers
  startLabel.textContent = named ? copy.replaceRoster : copy.addRoster
  if (numbers) {
    const { last, missing } = numbersOf(roster)
    state.count = last
    state.missing = missing
    if (document.activeElement !== countInput) countInput.value = String(last)
    if (document.activeElement !== missingInput) missingInput.value = missing.join(', ')
  }
  roomSize.textContent = `${state.layout.cols} × ${state.layout.rows}`
  const offCount = state.layout.off.length
  markButton.setAttribute('aria-pressed', String(state.marking))
  markLabel.textContent = state.marking ? copy.markDone : copy.mark
  markCount.hidden = state.marking || !offCount
  markCount.textContent = String(offCount)

  startPanel.hidden = !state.starting
  stage.toggleAttribute('data-starting', state.starting)
  for (const view of startViews) view.hidden = view.dataset.startView !== state.startView
  useNumbers.hidden = !named
  keepNote.hidden = !(state.assignment.size && roster.every(numbersOnly))

  if (roster.length) {
    const males = roster.filter((s) => s.gender === 'M').length
    const females = roster.filter((s) => s.gender === 'F').length
    const fronts = roster.filter((s) => s.front).length
    rosterCount.textContent = copy.people(roster.length)
    rosterMeta.replaceChildren(
      ...[males || females ? copy.male(males) : '', males || females ? copy.female(females) : '', fronts ? copy.front(fronts) : '']
        .filter(Boolean)
        .map(span),
    )
  }

  const { cols, rows, group } = state.layout
  const values: Record<string, [number, number, number, string]> = {
    cols: [cols, limits.cols[0], limits.cols[1], String(cols)],
    rows: [rows, limits.rows[0], limits.rows[1], String(rows)],
    front: [state.frontRows, 1, rows, copy.rowsUnit(state.frontRows)],
  }
  for (const [key, [value, min, max, text]] of Object.entries(values)) {
    $(`[data-value="${key}"]`).textContent = text
    for (const button of $$<HTMLButtonElement>(`[data-step-btn="${key}"]`)) {
      const delta = Number(button.dataset.delta)
      button.disabled = delta < 0 ? value <= min : value >= max
    }
  }
  setPressed(groupButtons, 'data-group', String(group))
  const genders = hasGenders()
  setPressed(pairButtons, 'data-pair', genders ? state.pairRule : 'any')
  for (const button of pairButtons) button.disabled = !genders && button.dataset.pair !== 'any'
  pairNote.hidden = genders
  $('[data-pair-box]').hidden = group === 1
  frontBox.hidden = !roster.some((s) => s.front)

  // 떨어뜨리기
  const selectedA = separateA.value
  const selectedB = separateB.value
  const options = roster.map((s) => new Option(listLabel(s), s.id))
  separateA.replaceChildren(...options)
  separateB.replaceChildren(...options.map((option) => option.cloneNode(true) as HTMLOptionElement))
  if (roster.some((s) => s.id === selectedA)) separateA.value = selectedA
  if (roster.some((s) => s.id === selectedB)) separateB.value = selectedB
  else if (roster.length > 1) separateB.selectedIndex = 1
  separateA.disabled = separateB.disabled = separateAdd.disabled = roster.length < 2
  separateBox.hidden = roster.length < 2
  const students = byId()
  pairsList.replaceChildren(
    ...state.separate.map(([a, b]) => {
      const li = document.createElement('li')
      const nameA = nameOf(students.get(a)!)
      const nameB = nameOf(students.get(b)!)
      const remove = document.createElement('button')
      remove.type = 'button'
      remove.innerHTML = icons.close
      remove.dataset.removePair = `${a}\n${b}`
      remove.setAttribute('aria-label', copy.removePair(nameA, nameB))
      li.append(span(`${nameA} ↔ ${nameB}`), remove)
      return li
    }),
  )

  const previous = state.previous
  avoidBox.hidden = !(previous && previous.arrangement.length && roster.length)
  avoidInput.checked = state.avoid
  if (previous) {
    const [y, m, d] = previous.date.split('-').map(Number)
    previousDate.textContent = copy.shortDate(new Date(y, m - 1, d))
  }
  rememberInput.checked = state.remember
}

const lockIcon =
  '<svg class="seat-lock" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.6 7V5.3a3.4 3.4 0 0 1 6.8 0V7" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="3" y="7" width="10" height="7.5" rx="1.8" fill="currentColor"/></svg>'

/** 자리 안 글: 방식에 따라 ‘번호 이름’ / 이름 / 번호 */
function seatContent(seat: HTMLButtonElement, student: Student | undefined) {
  seat.replaceChildren()
  if (!student) return
  const { no, name, big } = seatParts(student, state.label)
  const label = document.createElement('span')
  label.className = 'seat-label'
  if (no) {
    const number = span(no)
    number.className = 'seat-no'
    label.append(number)
  }
  const text = span(name)
  text.className = big ? 'seat-name big' : 'seat-name'
  label.append(text)
  seat.append(label)
}

function offMark() {
  const mark = span('')
  mark.className = 'seat-x'
  mark.dataset.x = ''
  mark.title = copy.offMarkTitle
  mark.innerHTML = icons.close
  return mark
}

function renderStage() {
  animation?.finish()
  const focused = room.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.key : undefined
  const { rows, cols, group } = state.layout
  const off = new Set(state.layout.off)
  const students = byId()
  const covered = show && !show.ended ? show.covered : null
  stage.dataset.view = state.view
  stage.dataset.label = state.label
  // 칸이 많아 자리가 좁으면 번호를 이름 위에 놓는다.
  stage.toggleAttribute('data-dense', cols >= 9)
  const paint = painting() && !covered
  stage.toggleAttribute('data-marking', state.marking)
  stage.toggleAttribute('data-painting', paint)
  setPressed(viewButtons, 'data-view', state.view)
  setPressed(labelButtons, 'data-label', state.label)
  labelPick.hidden = !canChooseLabel(state.roster)
  addNames.hidden = canPrintRoster(state.roster)
  front.textContent = state.view === 'teacher' ? copy.desk : copy.board
  stage.style.setProperty('--cols', String(cols))

  const rowsElements: HTMLElement[] = []
  for (let row = 0; row < rows; row++) {
    const rowElement = document.createElement('div')
    rowElement.className = 'desk-row'
    for (let start = 0; start < cols; start += group) {
      const size = Math.min(group, cols - start)
      const desk = document.createElement('div')
      desk.className = 'desk'
      desk.style.setProperty('--size', String(size))
      for (let col = start; col < start + size; col++) {
        const key = seatKey(row, col)
        const seat = document.createElement('button')
        seat.type = 'button'
        seat.className = 'seat'
        seat.dataset.key = key
        const student = students.get(state.assignment.get(key) ?? '')
        const locked = !!student && state.locked.has(key)
        const hidden = covered?.has(key) ?? false
        seatContent(seat, student)
        if (locked) seat.insertAdjacentHTML('beforeend', lockIcon)
        // 자리 모서리의 ×: 'X 표시'를 켜지 않아도 바로 X
        if (!paint && !hidden && !off.has(key)) seat.append(offMark())
        if (off.has(key)) seat.title = copy.offTitle
        seat.toggleAttribute('data-covered', hidden)
        seat.toggleAttribute('data-off', off.has(key))
        seat.toggleAttribute('data-locked', locked)
        seat.toggleAttribute('data-selected', state.selected === key)
        seat.setAttribute('aria-pressed', String(paint ? off.has(key) : state.selected === key))
        const what = hidden ? copy.coveredState : off.has(key) ? copy.offState : student ? nameOf(student) : copy.emptyState
        seat.setAttribute('aria-label', [copy.seatName(row + 1, col + 1), what, locked ? copy.lockedState : ''].filter(Boolean).join(', '))
        desk.append(seat)
      }
      rowElement.append(desk)
    }
    rowsElements.push(rowElement)
  }
  room.replaceChildren(...rowsElements)
  if (focused) room.querySelector<HTMLElement>(`[data-key="${focused}"]`)?.focus({ preventScroll: true })
}

function renderFoot() {
  const key = state.selected
  const students = byId()
  const seatCount = seatsOf(state.layout).length
  const missing = state.roster.length - seatCount
  const seated = new Set(state.assignment.values())
  const unseated = state.assignment.size ? state.roster.filter((s) => !seated.has(s.id)).length : 0
  const showing = show !== null && !show.ended

  // 한 명씩 공개 중에는 설정을 잠근다.
  setup.inert = showing
  viewSwitch.inert = showing
  labelPick.inert = addNames.inert = showing
  undoButton.disabled = showing || !undoStack.length
  redoButton.disabled = showing || !redoStack.length
  classInput.disabled = showing
  imageButton.disabled = printButton.disabled = showing
  showBar.hidden = !showing
  revealSwitch.hidden = showing
  setPressed(revealButtons, 'data-reveal', state.reveal)
  soundButton.innerHTML = state.sound ? icons.soundOn : icons.soundOff
  soundButton.title = state.sound ? copy.soundOn : copy.soundOff
  soundButton.setAttribute('aria-label', soundButton.title)

  markBar.hidden = !state.marking || showing
  if (showing) {
    summary.hidden = selection.hidden = hint.hidden = addRow.hidden = true
    drawButton.removeAttribute('data-ready')
    $('[data-progress-done]').textContent = String(show!.index)
    $('[data-progress-total]').textContent = String(show!.total)
    autoButton.setAttribute('aria-pressed', String(show!.auto))
    drawButton.disabled = show!.busy || show!.auto
    drawIcon.innerHTML = icons.next
    drawLabel.textContent = copy.next
    report(chartReport, '')
    return
  }

  // 뽑기 전: 누르면 X. 처음 뽑은 뒤 한 번: 자리를 끌어서 바꿀 수 있다는 안내
  const drawn = state.assignment.size > 0
  const showHint = !key && !animation && !state.marking && (drawn ? !state.hintSeen : !state.layout.off.length)
  hint.hidden = !showHint
  // 손가락으로 끌면 페이지가 움직이므로 휴대폰에는 누르는 방법만 알린다.
  hint.textContent = !drawn ? copy.hintOff : matchMedia('(hover: none)').matches ? copy.hintTouch : copy.hint
  summary.hidden = !!key || (drawn && showHint) || state.marking
  selection.hidden = !key
  if (key) {
    const student = students.get(state.assignment.get(key) ?? '')
    selectionName.textContent = student ? nameOf(student) : copy.emptyState
    selectionTip.hidden = !student
    lockButton.hidden = !student
    $('[data-lock-label]').textContent = state.locked.has(key) ? copy.unlock : copy.lock
  }
  const figure = (label: string, value: number) => {
    const element = span(label)
    const number = document.createElement('b')
    number.className = 'num'
    number.textContent = String(value)
    element.append(number)
    return element
  }
  summary.replaceChildren(
    figure(copy.students, state.roster.length),
    figure(copy.seats, seatCount),
    ...(state.layout.off.length ? [span(copy.offCount(state.layout.off.length))] : []),
    ...(state.locked.size ? [span(copy.lockedCount(state.locked.size))] : []),
  )
  if (state.marking) {
    markSummary.replaceChildren(figure(copy.students, state.roster.length), figure(copy.seats, seatCount))
  }

  drawButton.disabled = !state.roster.length || missing > 0 || !!animation
  // 명단은 넣었는데 아직 안 뽑았으면 뽑기 단추가 다음 할 일
  drawButton.toggleAttribute('data-ready', !drawButton.disabled && !state.assignment.size && !state.starting)
  drawIcon.innerHTML = icons.shuffle
  drawLabel.textContent = state.assignment.size ? copy.redraw : copy.draw

  addRow.hidden = missing <= 0
  if (missing > 0) report(chartReport, copy.shortage(missing), true)
  else if (unseated) report(chartReport, copy.unseated(unseated))
  else report(chartReport, key ? '' : state.message, state.messageError)
}

function update() {
  renderSetup()
  renderStage()
  renderFoot()
  save()
}

/* ───────────── 한 번에 공개 ───────────── */

let animation: { finish: () => void } | null = null

function reveal(skip: Set<string>): Promise<void> {
  const seats = [...room.querySelectorAll<HTMLButtonElement>('.seat')].filter(
    (seat) => !seat.hasAttribute('data-off') && !skip.has(seat.dataset.key!),
  )
  if (!seats.length) return Promise.resolve()
  // 움직임 줄이기를 켠 기기에서도 이름만 제자리에서 바뀐다. 대신 더 느리게 바꾼다.
  const interval = matchMedia('(prefers-reduced-motion: reduce)').matches ? 140 : 70
  const names = state.roster.map((s) => seatText(s, state.label))
  const start = performance.now()
  const step = Math.min(60, 1500 / seats.length)
  const items = seats.map((seat, index) => {
    const final = [...seat.childNodes]
    const rolling = span('')
    rolling.className = 'seat-name'
    seat.replaceChildren(rolling)
    seat.setAttribute('data-rolling', '')
    return { seat, final, rolling, stop: start + 450 + index * step, done: false }
  })
  sound.roll(true)

  return new Promise((resolve) => {
    let last = 0
    let settled = 0
    const settle = (item: (typeof items)[number]) => {
      item.done = true
      item.seat.replaceChildren(...item.final)
      item.seat.removeAttribute('data-rolling')
      if (item.seat.querySelector('.seat-label')) {
        item.seat.setAttribute('data-settled', '')
        if (settled++ % 2 === 0) sound.tick(settled / items.length)
      }
    }
    const finish = () => {
      animation = null
      for (const item of items) if (!item.done) settle(item)
      sound.roll(false)
      sound.pair()
      renderFoot()
      resolve()
    }
    const frame = (now: number) => {
      if (animation !== current) return
      const shuffle = now - last > interval
      if (shuffle) last = now
      let pending = 0
      for (const item of items) {
        if (item.done) continue
        if (now >= item.stop) settle(item)
        else {
          pending++
          if (shuffle) item.rolling.textContent = names[Math.floor(Math.random() * names.length)]
        }
      }
      if (pending) requestAnimationFrame(frame)
      else finish()
    }
    const current = { finish }
    animation = current
    renderFoot()
    requestAnimationFrame(frame)
  })
}

/* ───────────── 한 명씩 공개 ───────────── */

function shuffled<T>(list: T[]) {
  const copied = [...list]
  for (let i = copied.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copied[i], copied[j]] = [copied[j], copied[i]]
  }
  return copied
}

/** 책상 단위로 섞어서, 한 자리를 공개한 뒤 바로 그 짝을 공개하게 한다. */
function revealOrder() {
  const desks = new Map<string, string[]>()
  for (const key of state.assignment.keys()) {
    if (state.locked.has(key)) continue
    const { row, col } = parseKey(key)
    const desk = `${row}-${Math.floor(col / state.layout.group)}`
    desks.set(desk, [...(desks.get(desk) ?? []), key])
  }
  return shuffled([...desks.values()]).flatMap((keys) => shuffled(keys))
}

function startShow() {
  const students = byId()
  const nameAt = (key: string) => {
    const student = students.get(state.assignment.get(key) ?? '')
    return student ? seatText(student, state.label) : ''
  }
  show = new Show({
    stage,
    room,
    order: revealOrder(),
    nameAt,
    partnerOf: (key, covered) => {
      if (state.layout.group < 2) return null
      const { row, col } = parseKey(key)
      for (const other of [seatKey(row, col - 1), seatKey(row, col + 1)]) {
        const p = parseKey(other)
        if (p.col < 0 || Math.floor(p.col / state.layout.group) !== Math.floor(col / state.layout.group)) continue
        const partner = students.get(state.assignment.get(other) ?? '')
        if (!covered.has(other) && partner) return nameOf(partner)
      }
      return null
    },
    caption: copy.partner,
    sound,
    onChange: renderFoot,
    onEnd: () => {
      show = null
      setMessage('')
      update()
    },
  })
  renderStage()
  renderFoot()
  void show.next()
}

async function draw() {
  if (show && !show.ended) {
    sound.unlock()
    void show.next()
    return
  }
  if (!state.roster.length || animation) return
  sound.unlock()
  state.marking = false
  state.starting = false
  const locked = new Map<string, string>()
  for (const key of state.locked) {
    const id = state.assignment.get(key)
    if (id) locked.set(key, id)
  }
  const previous = state.avoid && state.previous ? new Map(state.previous.arrangement) : undefined
  const result = drawSeats(state.layout, state.roster, locked, {
    pairRule: state.layout.group > 1 && hasGenders() ? state.pairRule : 'any',
    frontRows: state.frontRows,
    separate: state.separate,
    previous,
  })
  if (!result.ok) {
    update()
    return
  }
  checkpoint()
  displaced.clear()
  state.assignment = result.assignment
  state.locked = new Set(locked.keys())
  state.selected = null
  state.currentDate = today()
  const notes = (Object.keys(result.issues) as (keyof typeof result.issues)[])
    .filter((key) => result.issues[key] > 0)
    .map((key) => copy.issues[key](result.issues[key]))
    .join('  ')
  setMessage(notes)
  if (state.reveal === 'one') {
    renderSetup()
    save()
    startShow()
    return
  }
  update()
  await reveal(new Set(locked.keys()))
  renderFoot()
}

/* ───────────── 명단 읽기 ───────────── */

function decodeText(buffer: ArrayBuffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer)
  } catch {
    // 한국어 Windows 엑셀이 저장한 csv는 EUC-KR(CP949)인 경우가 많다.
    return new TextDecoder('euc-kr').decode(buffer)
  }
}

/** 명단을 못 읽었을 때: 시작 화면이 보이면 그 안에, 아니면 아래 칸에 알린다. */
function loadError(text: string) {
  if (startPanel.hidden) {
    setMessage(text, true)
    renderFoot()
  } else report(rosterReport, text, true)
}

async function readFile(file: File) {
  report(rosterReport, copy.reading)
  let result: RosterResult | undefined
  try {
    const XLSX = await import('xlsx')
    const buffer = await file.arrayBuffer()
    const csv = /\.(csv|txt)$/i.test(file.name) || file.type === 'text/csv'
    const book = csv
      ? XLSX.read(decodeText(buffer), { type: 'string', raw: true })
      : XLSX.read(buffer, { type: 'array', dense: true })
    for (const name of book.SheetNames) {
      // 양식의 '사용법' 시트처럼 안내만 적은 시트는 건너뛴다.
      if (/사용법|안내|설명|instruction|how to/i.test(name)) continue
      const rows = XLSX.utils.sheet_to_json<unknown[]>(book.Sheets[name], { header: 1, raw: false, defval: '', blankrows: false })
      const found = rosterFromRows(rows)
      if (found.students.length) {
        result = found
        break
      }
    }
  } catch {
    loadError(copy.readError)
    return
  }
  if (!result) {
    loadError(copy.noStudents)
    return
  }
  setRoster(result.students, result.skipped ? copy.skipped(result.skipped) : '', result.prefix)
}

/* ───────────── 이미지 저장 ───────────── */

async function saveImage() {
  const family = getComputedStyle(document.body).fontFamily
  try {
    await Promise.all([document.fonts.load(`700 26px ${family}`), document.fonts.load(`600 14px ${family}`)])
  } catch {}
  const { rows, cols, group } = state.layout
  const teacher = state.view === 'teacher'
  const seatW = 150
  const seatH = 86
  const deskGap = cols > 8 ? 16 : 24
  const rowGap = 18
  const pad = 44
  const titleH = 58
  const boardH = 34
  const boardGap = 30
  const desks = Math.ceil(cols / group)
  const roomW = cols * seatW + (desks - 1) * deskGap
  const roomH = rows * seatH + (rows - 1) * rowGap
  const width = roomW + pad * 2
  const height = pad + titleH + boardH + boardGap + roomH + pad
  const scale = 2
  const canvas = document.createElement('canvas')
  canvas.width = width * scale
  canvas.height = height * scale
  const ctx = canvas.getContext('2d')!
  ctx.scale(scale, scale)
  const color = {
    paper: '#f4f3ef', desk: '#fffefb', edge: '#e2dccf', line: '#ece7dd', ink: '#1b2130', soft: '#8a91a1',
    board: '#2b3442', boardInk: '#eef1f6', tray: '#b89363', off: '#eeece6', offMark: '#b3ad9f',
  }
  ctx.fillStyle = color.paper
  ctx.fillRect(0, 0, width, height)

  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = color.ink
  ctx.font = `800 26px ${family}`
  ctx.fillText([state.title, copy.printTitle].filter(Boolean).join(' '), pad, pad + 26)
  ctx.fillStyle = color.soft
  ctx.font = `600 15px ${family}`
  ctx.textAlign = 'right'
  ctx.fillText(copy.date(new Date()), width - pad, pad + 24)

  const roomTop = pad + titleH + (teacher ? 0 : boardH + boardGap)
  const boardTop = teacher ? roomTop + roomH + boardGap : pad + titleH
  const boardW = Math.min(roomW * 0.48, 360)
  ctx.fillStyle = color.tray
  roundRect(ctx, (width - boardW) / 2, boardTop + 3, boardW, boardH, 6)
  ctx.fill()
  ctx.fillStyle = color.board
  roundRect(ctx, (width - boardW) / 2, boardTop, boardW, boardH, 6)
  ctx.fill()
  ctx.fillStyle = color.boardInk
  ctx.font = `700 14px ${family}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText((teacher ? copy.desk : copy.board).split('').join('  '), width / 2, boardTop + boardH / 2 + 1)

  const students = byId()
  const off = new Set(state.layout.off)
  const x = (col: number) => {
    const left = col * seatW + Math.floor(col / group) * deskGap
    return pad + (teacher ? roomW - left - seatW : left)
  }
  const y = (row: number) => {
    const top = row * (seatH + rowGap)
    return roomTop + (teacher ? roomH - top - seatH : top)
  }
  for (let row = 0; row < rows; row++) {
    for (let start = 0; start < cols; start += group) {
      const size = Math.min(group, cols - start)
      const dx = teacher ? x(start + size - 1) : x(start)
      const dy = y(row)
      const deskW = size * seatW
      ctx.fillStyle = color.edge
      roundRect(ctx, dx, dy + 3, deskW, seatH, 11)
      ctx.fill()
      ctx.save()
      roundRect(ctx, dx, dy, deskW, seatH, 11)
      ctx.fillStyle = color.desk
      ctx.fill()
      ctx.clip()
      for (let col = start; col < start + size; col++) {
        const sx = x(col)
        const key = seatKey(row, col)
        if (off.has(key)) {
          ctx.fillStyle = color.off
          ctx.fillRect(sx, dy, seatW, seatH)
          const cx = sx + seatW / 2
          const cy = dy + seatH / 2
          const r = 15
          ctx.strokeStyle = color.offMark
          ctx.lineWidth = 3.2
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(cx - r, cy - r)
          ctx.lineTo(cx + r, cy + r)
          ctx.moveTo(cx + r, cy - r)
          ctx.lineTo(cx - r, cy + r)
          ctx.stroke()
          continue
        }
        const student = students.get(state.assignment.get(key) ?? '')
        if (!student) continue
        const { no, name, big } = seatParts(student, state.label)
        let size = big ? 32 : 26
        const noFont = (n: number) => `650 ${Math.round(n * 0.64)}px ${family}`
        const gap = 9
        // 번호와 이름을 한 줄에 놓고, 칸을 넘으면 글자를 줄인다.
        const widthOf = (n: number) => {
          ctx.font = `750 ${n}px ${family}`
          const nameW = ctx.measureText(name).width
          if (!no) return nameW
          ctx.font = noFont(n)
          return ctx.measureText(no).width + gap + nameW
        }
        while (size > 12 && widthOf(size) > seatW - 22) size -= 1
        const total = widthOf(size)
        ctx.textBaseline = 'alphabetic'
        const baseline = dy + seatH / 2 + size * 0.34
        let left = sx + (seatW - total) / 2
        ctx.textAlign = 'left'
        if (no) {
          ctx.fillStyle = color.soft
          ctx.font = noFont(size)
          ctx.fillText(no, left, baseline)
          left += ctx.measureText(no).width + gap
        }
        ctx.fillStyle = color.ink
        ctx.font = `750 ${size}px ${family}`
        ctx.fillText(name, left, baseline)
      }
      ctx.restore()
      ctx.strokeStyle = color.line
      ctx.lineWidth = 1.2
      ctx.beginPath()
      for (let i = 1; i < size; i++) {
        ctx.moveTo(dx + i * seatW, dy)
        ctx.lineTo(dx + i * seatW, dy + seatH)
      }
      ctx.stroke()
    }
  }

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) return
  const link = document.createElement('a')
  const title = [state.title.replace(/[\\/:*?"<>|]/g, ''), copy.imageFile, today()].filter(Boolean).join(' ')
  link.href = URL.createObjectURL(blob)
  link.download = `${title}.png`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r)
  else ctx.rect(x, y, w, h)
}

/* ───────────── 시작 ───────────── */

load()
sound.setEnabled(state.sound)
if (!state.roster.length) {
  state.roster = numberedRoster(state.count, state.missing)
  fitRoom(state.roster.length)
}
classInput.value = state.title
renderRosterList()
update()
app.hidden = false

/* ───────────── 이벤트 ───────────── */

// 시작 화면: 파일 열기 / 이름 붙여넣기 / 번호로 뽑기
function openStart(view: StartView = 'choose') {
  state.marking = false
  state.starting = true
  state.startView = view
  state.selected = null
  report(rosterReport, '')
  update()
  if (view === 'text') textInput.focus()
  if (matchMedia('(max-width: 960px)').matches) stage.scrollIntoView({ block: 'center', behavior: 'smooth' })
}

for (const button of $$<HTMLButtonElement>('[data-start-go]')) {
  button.addEventListener('click', () => openStart(button.dataset.startGo as StartView))
}
for (const button of $$('[data-open-start]')) button.addEventListener('click', () => openStart())
function closeStart() {
  state.starting = false
  state.startView = 'choose'
  report(rosterReport, '')
  update()
}
startCancel.addEventListener('click', closeStart)
startPanel.addEventListener('click', (event) => {
  if (event.target === startPanel) closeStart()
})
useNumbers.addEventListener('click', () => {
  const { last, missing } = numbersOf(state.roster)
  setRoster(numberedRoster(last, missing))
})
// 번호로 시작: 끝 번호와 빠진 번호
for (const button of $$<HTMLButtonElement>('[data-count-step]')) {
  button.addEventListener('click', () => setNumbers(clamp(state.count + Number(button.dataset.countStep), 1, MAX_STUDENTS), state.missing))
}
countInput.addEventListener('change', () => {
  const last = Math.round(Number(countInput.value))
  countInput.blur()
  if (Number.isFinite(last) && last > 0) setNumbers(clamp(last, 1, MAX_STUDENTS), state.missing)
  else renderSetup()
})
missingInput.addEventListener('change', () => {
  const missing = parseNumberList(missingInput.value, state.count)
  missingInput.blur()
  setNumbers(state.count, missing)
})
for (const input of [countInput, missingInput]) {
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') input.blur()
  })
}

$('[data-choose]').addEventListener('click', () => fileInput.click())
fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0]
  if (file) void readFile(file)
  fileInput.value = ''
})

// 파일을 페이지 아무 곳에 놓아도 명단으로 읽는다. 놓친 파일을 브라우저가 열어 버리지 않게 막는다.
const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes('Files') ?? false
window.addEventListener('dragover', (event) => {
  if (!hasFiles(event)) return
  event.preventDefault()
  dropzone.toggleAttribute('data-dragging', true)
  stage.toggleAttribute('data-file', true)
})
window.addEventListener('dragleave', (event) => {
  if (event.relatedTarget) return
  dropzone.removeAttribute('data-dragging')
  stage.removeAttribute('data-file')
})
window.addEventListener('drop', (event) => {
  if (!hasFiles(event)) return
  event.preventDefault()
  dropzone.removeAttribute('data-dragging')
  stage.removeAttribute('data-file')
  const file = event.dataTransfer?.files[0]
  if (!file || showing()) return
  void readFile(file)
})

$('[data-text-load]').addEventListener('click', () => {
  const found = rosterFromRows(rowsFromText(textInput.value))
  if (!found.students.length) report(rosterReport, copy.noStudentsText, true)
  else setRoster(found.students, found.skipped ? copy.skipped(found.skipped) : '', found.prefix)
})

rosterList.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>('[data-act]')
  const id = button?.closest<HTMLElement>('li')?.dataset.id
  const student = state.roster.find((s) => s.id === id)
  if (!button || !student) return
  if (button.dataset.act === 'remove') {
    removeStudent(student.id)
    return
  }
  checkpoint()
  if (button.dataset.act === 'gender') {
    const order: Gender[] = ['M', 'F', '']
    student.gender = order[(order.indexOf(student.gender) + 1) % order.length]
    button.textContent = copy.gender[student.gender]
  } else {
    student.front = !student.front
    button.setAttribute('aria-pressed', String(student.front))
  }
  update()
})

// 명단에서 이름 바로 고치기. Enter를 누르면 다음 학생으로 넘어간다.
rosterList.addEventListener('change', (event) => {
  const input = event.target as HTMLInputElement
  const li = input.closest<HTMLElement>('li')
  const student = state.roster.find((s) => s.id === li?.dataset.id)
  if (!li || !student) return
  renameStudent(student, input.value)
  li.dataset.id = student.id
  input.value = numbersOnly(student) ? '' : student.name
  update()
})
rosterList.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.isComposing || !(event.target as Element).matches('input')) return
  const next = (event.target as Element).closest('li')?.nextElementSibling?.querySelector('input')
  if (next) next.focus()
  else (event.target as HTMLInputElement).blur()
})
function submitStudent() {
  addStudent(addInput.value)
  addInput.value = ''
  addInput.focus()
}
$('[data-add-student]').addEventListener('click', submitStudent)
addInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.isComposing) submitStudent()
})

classInput.addEventListener('input', () => {
  state.title = classInput.value.trim().slice(0, 40)
  update()
})
classInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === 'Escape') classInput.blur()
})

for (const button of labelButtons) {
  button.addEventListener('click', () => {
    state.label = button.dataset.label as LabelMode
    update()
  })
}

for (const button of $$<HTMLButtonElement>('[data-step-btn]')) {
  button.addEventListener('click', () => {
    const delta = Number(button.dataset.delta)
    const key = button.dataset.stepBtn
    if (key !== 'front') checkpoint()
    if (key === 'front') state.frontRows = clamp(state.frontRows + delta, 1, state.layout.rows)
    else if (key === 'cols') state.layout.cols = clamp(state.layout.cols + delta, ...limits.cols)
    else if (key === 'rows') state.layout.rows = clamp(state.layout.rows + delta, ...limits.rows)
    pruneToLayout()
    seatRest()
    setMessage('')
    update()
  })
}

addRow.addEventListener('click', () => {
  checkpoint()
  fitRoom(state.roster.length)
  seatRest()
  update()
})

for (const button of groupButtons) {
  button.addEventListener('click', () => {
    checkpoint()
    state.layout.group = Number(button.dataset.group)
    update()
  })
}

for (const button of pairButtons) {
  button.addEventListener('click', () => {
    state.pairRule = button.dataset.pair as PairRule
    update()
  })
}

separateAdd.addEventListener('click', () => {
  const a = separateA.value
  const b = separateB.value
  if (!a || !b || a === b) return
  if (!state.separate.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) {
    checkpoint()
    state.separate.push([a, b])
  }
  update()
})

pairsList.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>('[data-remove-pair]')
  if (!button) return
  checkpoint()
  const [a, b] = button.dataset.removePair!.split('\n')
  state.separate = state.separate.filter(([x, y]) => !(x === a && y === b))
  update()
})

avoidInput.addEventListener('change', () => {
  state.avoid = avoidInput.checked
  save()
})

rememberInput.addEventListener('change', () => {
  state.remember = rememberInput.checked
  save()
})

for (const button of viewButtons) {
  button.addEventListener('click', () => {
    state.view = button.dataset.view as View
    update()
  })
}

for (const button of revealButtons) {
  button.addEventListener('click', () => {
    state.reveal = button.dataset.reveal as Reveal
    renderFoot()
    save()
  })
}

soundButton.addEventListener('click', () => {
  state.sound = !state.sound
  sound.setEnabled(state.sound)
  if (state.sound) sound.tick(1)
  renderFoot()
  save()
})

autoButton.addEventListener('click', () => {
  sound.unlock()
  show?.setAuto(!show.auto)
})
revealAllButton.addEventListener('click', () => void show?.revealAll())

drawButton.addEventListener('click', () => void draw())

/* 자리 누르기·끌기
   - 뽑기 전이나 'X 표시' 중: 누르면 X, 누른 채 끌면 지나간 자리 모두
   - 뽑은 뒤: 끌어서 다른 자리에 놓으면 바꾸기, 누르면 고르기, X 자리는 누르면 지우기
   - 언제든 오른쪽 클릭: X 넣고 빼기 */
type Press = { key: string; x: number; y: number; paint: boolean | null; ghost: HTMLElement | null; over: string | null }
let press: Press | null = null
/** 끌기나 칠하기로 이미 처리한 누름이면 뒤따르는 click을 넘긴다. */
let handled = false

const seatAt = (x: number, y: number) => document.elementFromPoint(x, y)?.closest<HTMLElement>('.seat')?.dataset.key ?? null
const seatElement = (key: string | null) => (key ? room.querySelector<HTMLElement>(`[data-key="${key}"]`) : null)
const showing = () => show !== null && !show.ended

function paintSeat(key: string, on: boolean) {
  if (state.layout.off.includes(key) === on) return
  setOff(key, on)
  setMessage('')
  update()
}

function endPress() {
  press?.ghost?.remove()
  if (press) seatElement(press.key)?.removeAttribute('data-dragging')
  seatElement(press?.over ?? null)?.removeAttribute('data-over')
  stage.removeAttribute('data-moving')
  press = null
}

room.addEventListener('pointerdown', (event) => {
  handled = false
  endPress()
  const target = event.target as Element
  const key = target.closest<HTMLElement>('.seat')?.dataset.key
  if (!key || event.button !== 0 || !event.isPrimary || showing() || animation || target.closest('[data-x]')) return
  const paint = painting()
  // 손가락으로는 화면을 밀 수도 있으니 'X 표시' 중일 때만 끌어서 칠한다.
  if (paint && event.pointerType === 'touch' && !state.marking) return
  press = { key, x: event.clientX, y: event.clientY, paint: null, ghost: null, over: null }
  if (paint) {
    press.paint = !state.layout.off.includes(key)
    handled = true
    room.setPointerCapture(event.pointerId)
    checkpoint()
    paintSeat(key, press.paint)
  }
})

room.addEventListener('pointermove', (event) => {
  if (!press) return
  const key = seatAt(event.clientX, event.clientY)
  if (press.paint !== null) {
    if (key) paintSeat(key, press.paint)
    return
  }
  if (!press.ghost) {
    if (Math.hypot(event.clientX - press.x, event.clientY - press.y) < 7) return
    const student = byId().get(state.assignment.get(press.key) ?? '')
    if (!student) {
      press = null
      return
    }
    handled = true
    state.hintSeen = true
    room.setPointerCapture(event.pointerId)
    press.ghost = span(seatText(student, state.label))
    press.ghost.className = 'seat-ghost'
    press.ghost.style.fontSize = getComputedStyle(seatElement(press.key)!).fontSize
    stage.append(press.ghost)
    stage.setAttribute('data-moving', '')
    seatElement(press.key)?.setAttribute('data-dragging', '')
  }
  const box = stage.getBoundingClientRect()
  press.ghost.style.translate = `${event.clientX - box.left}px ${event.clientY - box.top}px`
  const over = key && key !== press.key && !state.layout.off.includes(key) ? key : null
  if (over !== press.over) {
    seatElement(press.over)?.removeAttribute('data-over')
    seatElement(over)?.setAttribute('data-over', '')
    press.over = over
  }
})

room.addEventListener('pointerup', () => {
  if (!press) return
  const { key, over, ghost } = press
  endPress()
  if (!ghost) return
  if (over) {
    checkpoint()
    swap(key, over)
    setMessage('')
  }
  state.selected = null
  update()
})
room.addEventListener('pointercancel', endPress)

room.addEventListener('contextmenu', (event) => {
  const key = (event.target as Element).closest<HTMLElement>('.seat')?.dataset.key
  if (!key) return
  event.preventDefault()
  // 터치로 길게 누르기는 끌기와 헷갈리므로 마우스 오른쪽 단추만 받는다.
  if (press || showing() || animation || (event as PointerEvent).pointerType === 'touch') return
  checkpoint()
  state.selected = null
  paintSeat(key, !state.layout.off.includes(key))
})

room.addEventListener('click', (event) => {
  // detail이 0이면 키보드(Enter·Space)로 누른 것
  if (event.detail && handled) {
    handled = false
    return
  }
  const seat = (event.target as Element).closest<HTMLButtonElement>('.seat')
  if (!seat || showing()) return
  if (animation) {
    animation.finish()
    return
  }
  const key = seat.dataset.key!
  const isOff = state.layout.off.includes(key)
  if (painting() || isOff || (event.target as Element).closest('[data-x]')) {
    checkpoint()
    state.selected = null
    paintSeat(key, !isOff)
    return
  }
  const selected = state.selected
  state.hintSeen = true
  if (!selected || selected === key) {
    state.selected = selected === key ? null : key
  } else if (state.assignment.has(selected) || state.assignment.has(key)) {
    checkpoint()
    swap(selected, key)
    state.selected = null
    setMessage('')
  } else {
    state.selected = key
  }
  update()
})

lockButton.addEventListener('click', () => {
  const key = state.selected
  if (!key || !state.assignment.has(key)) return
  checkpoint()
  if (state.locked.has(key)) state.locked.delete(key)
  else state.locked.add(key)
  update()
})

offButton.addEventListener('click', () => {
  const key = state.selected
  if (!key) return
  checkpoint()
  state.selected = null
  paintSeat(key, true)
})

function setMarking(on: boolean) {
  state.marking = on
  state.selected = null
  if (on) state.starting = false
  update()
}
markButton.addEventListener('click', () => setMarking(!state.marking))
$('[data-mark-done]').addEventListener('click', () => setMarking(false))
$('[data-mark-clear]').addEventListener('click', () => {
  checkpoint()
  for (const key of [...state.layout.off].reverse()) setOff(key, false)
  update()
})

undoButton.addEventListener('click', () => travel(undoStack, redoStack))
redoButton.addEventListener('click', () => travel(redoStack, undoStack))

$('[data-deselect]').addEventListener('click', () => {
  state.selected = null
  update()
})

// 인쇄 창: 디자인·명렬표·방향을 고른다.
const printer = startPrint({
  copy: copy.printing,
  fonts: '/seats/print-fonts/fonts.css',
  mount: root,
  options: state.print,
  data: () => ({
    title: state.title,
    date: copy.date(new Date()),
    students: state.roster,
    layout: state.layout,
    assignment: state.assignment,
    label: state.label,
    view: state.view,
    prefix: state.idPrefix,
  }),
  onOptions: (options) => {
    state.print = options
    save()
  },
  onLabel: (label) => {
    state.label = label
    update()
  },
  onAddNames: () => openStart(),
})
function print() {
  if (showing()) return
  animation?.finish()
  state.selected = null
  state.marking = false
  update()
  printer.open()
}
printButton.addEventListener('click', print)

// 단축키: Space·Enter·→ 다음, Esc 선택 취소, Ctrl+P 인쇄, Ctrl+Z 되돌리기
document.addEventListener('keydown', (event) => {
  if (document.querySelector('dialog[open]')) return
  const typing = (event.target as Element).closest('input, textarea, select')
  const command = event.ctrlKey || event.metaKey
  if (showing() && !typing && (event.key === ' ' || event.key === 'Enter' || event.key === 'ArrowRight')) {
    event.preventDefault()
    if (!show!.auto) void draw()
  } else if (event.key === 'Escape') {
    if (press) endPress()
    else if (state.starting) closeStart()
    else if (state.marking) setMarking(false)
    else if (state.selected && !document.fullscreenElement) {
      state.selected = null
      update()
    }
  } else if (command && event.key.toLowerCase() === 'p') {
    event.preventDefault()
    print()
  } else if (command && !typing && ['z', 'y'].includes(event.key.toLowerCase())) {
    event.preventDefault()
    if (event.key.toLowerCase() === 'y' || event.shiftKey) travel(redoStack, undoStack)
    else travel(undoStack, redoStack)
  }
})

fullscreenButton.hidden = !document.fullscreenEnabled
fullscreenButton.addEventListener('click', () => {
  if (document.fullscreenElement) void document.exitFullscreen()
  else chart.requestFullscreen().catch(() => {})
})
document.addEventListener('fullscreenchange', () => {
  const on = document.fullscreenElement === chart
  const label = on ? copy.exitFullscreen : copy.fullscreen
  fullscreenButton.innerHTML = on ? icons.exitFullscreen : icons.fullscreen
  fullscreenButton.title = label
  fullscreenButton.setAttribute('aria-label', label)
})

imageButton.addEventListener('click', () => void saveImage())
