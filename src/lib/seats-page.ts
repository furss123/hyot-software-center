// 자리 뽑기 화면. 계산은 seats-core.ts, 한 명씩 공개는 seats-show.ts, 문구는 seats-copy.ts.
// 명단은 이 브라우저 안에서만 다루며, '명단 기억'을 켰을 때만 localStorage에 저장한다.
// 데스크톱 앱(SeatPicker/src/main.ts)과 같은 흐름이다.
import { chairMask, icons, offMask } from './seats-art'
import { seatsCopy } from './seats-copy'
import {
  canChooseLabel,
  drawSeats,
  labelModes,
  limits,
  numberedRoster,
  numbersOnly,
  parseKey,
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

type StartView = 'choose' | 'text' | 'count'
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
const rosterReport = $('[data-roster-report]')
const rosterStep = $('[data-step="roster"]')
const rosterEmpty = $('[data-roster-empty]')
const startLabel = $('[data-start-label]')
const roomSize = $('[data-room-size]')
const hint = $('[data-hint]')
const selectionTip = $('[data-selection-tip]')
const rosterBox = $('[data-roster]')
const rosterCount = $('[data-roster-count]')
const rosterMeta = $('[data-roster-meta]')
const rosterList = $<HTMLOListElement>('[data-roster-list]')
const classInput = $<HTMLInputElement>('[data-class-name]')
const labelPick = $('[data-label-pick]')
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
const printTitle = $('[data-print-title]')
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
  /** 가운데 '명단 넣기' 화면을 보이는지 (명단이 있어도 다시 넣을 때) */
  starting: false,
  startView: 'choose' as StartView,
  /** '자리를 누르면 바꾸기' 안내를 본 적 있는지 */
  hintSeen: false,
  /** 번호로 뽑을 때 학생 수 (마지막 값을 기억) */
  count: 28,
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
  message: '',
  messageError: false,
}

const sound = new Sound(true)
let show: Show | null = null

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
    const { layout, pairRule, frontRows, avoid, view, label, reveal, sound, title, remember, hintSeen, count } = state
    localStorage.setItem(
      settingsKey,
      JSON.stringify({ layout, pairRule, frontRows, avoid, view, label, reveal, sound, title, remember, hintSeen, count }),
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

/** 새 명단에 맞게 세로 줄 수(모자라면 가로 칸 수도)를 맞춘다. */
function fitRoom(count: number) {
  const layout = state.layout
  const capacity = () => layout.rows * layout.cols - layout.off.length
  if (capacity() >= count && capacity() - count < layout.cols) return
  layout.rows = clamp(Math.ceil((count + layout.off.length) / layout.cols), limits.rows[0], limits.rows[1])
  if (capacity() < count) layout.cols = clamp(Math.ceil(count / layout.rows), limits.cols[0], limits.cols[1])
  pruneToLayout()
}

function setRoster(students: Student[], note: string) {
  if (students.length > MAX_STUDENTS) {
    students = students.slice(0, MAX_STUDENTS)
    note = copy.tooMany(MAX_STUDENTS)
  }
  const ids = new Set(students.map((s) => s.id))
  state.roster = students
  state.assignment.clear()
  state.locked.clear()
  state.selected = null
  state.currentDate = ''
  state.starting = false
  state.startView = 'choose'
  state.message = note
  state.messageError = false
  state.separate = state.separate.filter(([a, b]) => ids.has(a) && ids.has(b))
  fitRoom(students.length)
  report(rosterReport, '')
  renderRosterList()
  update()
}

function removeStudent(id: string) {
  state.roster = state.roster.filter((s) => s.id !== id)
  for (const [key, value] of state.assignment) {
    if (value === id) {
      state.assignment.delete(key)
      state.locked.delete(key)
    }
  }
  state.separate = state.separate.filter(([a, b]) => a !== id && b !== id)
  if (!state.roster.length) clearRoster()
  else {
    renderRosterList()
    update()
  }
}

function clearRoster() {
  state.roster = []
  state.assignment.clear()
  state.locked.clear()
  state.separate = []
  state.selected = null
  state.currentDate = ''
  state.message = ''
  renderRosterList()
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

function toggleOff(key: string) {
  const off = new Set(state.layout.off)
  if (off.has(key)) off.delete(key)
  else {
    off.add(key)
    const id = state.assignment.get(key)
    state.assignment.delete(key)
    state.locked.delete(key)
    if (id) {
      // 비운 자리에 있던 학생은 남은 빈자리 가운데 가장 앞쪽으로 옮긴다.
      const empty = seatsOf({ ...state.layout, off: [...off] }).find((seat) => !state.assignment.has(seat.key))
      if (empty) state.assignment.set(empty.key, id)
    }
    state.currentDate = state.assignment.size ? today() : state.currentDate
  }
  state.layout.off = [...off]
}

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
    const name = span(numbersOnly(student) ? nameOf(student) : student.name)
    name.className = 'r-name'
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
  // 1단계: 명단이 있으면 완료 표시, 없으면 지금 할 일
  rosterStep.toggleAttribute('data-done', roster.length > 0)
  rosterStep.toggleAttribute('data-current', roster.length === 0)
  rosterEmpty.hidden = roster.length > 0
  rosterBox.hidden = roster.length === 0
  rosterCount.textContent = roster.length ? copy.people(roster.length) : ''
  startLabel.textContent = roster.length ? copy.replaceRoster : copy.addRoster
  roomSize.textContent = `${state.layout.cols} × ${state.layout.rows}`
  const offCount = state.layout.off.length
  markButton.setAttribute('aria-pressed', String(state.marking))
  markLabel.textContent = state.marking ? copy.markDone : copy.mark
  markCount.hidden = state.marking || !offCount
  markCount.textContent = String(offCount)

  // 가운데 시작 화면 (X 표시 중에는 배치도가 보이게 비킨다)
  const starting = (roster.length === 0 || state.starting) && !state.marking
  startPanel.hidden = !starting
  stage.toggleAttribute('data-starting', starting)
  for (const view of startViews) view.hidden = view.dataset.startView !== state.startView
  startCancel.hidden = roster.length === 0

  if (roster.length) {
    const males = roster.filter((s) => s.gender === 'M').length
    const females = roster.filter((s) => s.gender === 'F').length
    const fronts = roster.filter((s) => s.front).length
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
  setPressed(pairButtons, 'data-pair', state.pairRule)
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
  stage.toggleAttribute('data-marking', state.marking)
  setPressed(viewButtons, 'data-view', state.view)
  setPressed(labelButtons, 'data-label', state.label)
  labelPick.hidden = !canChooseLabel(state.roster)
  front.textContent = state.view === 'teacher' ? copy.desk : copy.board
  room.style.setProperty('--cols', String(cols))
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
        seat.toggleAttribute('data-covered', hidden)
        seat.toggleAttribute('data-off', off.has(key))
        seat.toggleAttribute('data-locked', locked)
        seat.toggleAttribute('data-selected', state.selected === key)
        seat.setAttribute('aria-pressed', String(state.marking ? off.has(key) : state.selected === key))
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

  // 인쇄할 때만 보이는 제목
  const date = document.createElement('small')
  date.textContent = copy.date(new Date())
  printTitle.replaceChildren(span([state.title, copy.printTitle].filter(Boolean).join(' ')), date)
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
  labelPick.inert = showing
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
    summary.hidden = selection.hidden = hint.hidden = true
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

  // 처음 뽑은 뒤 한 번: 자리를 누르면 바꿀 수 있다는 안내
  const showHint = !state.hintSeen && state.assignment.size > 0 && !key && !animation && !state.marking
  hint.hidden = !showHint
  summary.hidden = !!key || showHint || state.marking || !state.roster.length
  selection.hidden = !key
  if (key) {
    const student = students.get(state.assignment.get(key) ?? '')
    const off = state.layout.off.includes(key)
    selectionName.textContent = student ? nameOf(student) : off ? copy.offState : copy.emptyState
    selectionTip.hidden = !student
    lockButton.hidden = !student
    $('[data-lock-label]').textContent = state.locked.has(key) ? copy.unlock : copy.lock
    offButton.textContent = off ? copy.enable : copy.disable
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
    markSummary.replaceChildren(
      ...(state.roster.length ? [figure(copy.students, state.roster.length)] : []),
      figure(copy.seats, seatCount),
    )
  }

  drawButton.disabled = !state.roster.length || missing > 0 || !!animation
  // 명단은 넣었는데 아직 안 뽑았으면 뽑기 단추가 다음 할 일
  drawButton.toggleAttribute('data-ready', !drawButton.disabled && !state.assignment.size && !state.starting)
  drawIcon.innerHTML = icons.shuffle
  drawLabel.textContent = state.assignment.size ? copy.redraw : copy.draw

  if (state.roster.length && missing > 0) report(chartReport, copy.shortage(missing), true)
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
      if (item.final.length) {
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
      state.message = ''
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
  const locked = new Map<string, string>()
  for (const key of state.locked) {
    const id = state.assignment.get(key)
    if (id) locked.set(key, id)
  }
  const previous = state.avoid && state.previous ? new Map(state.previous.arrangement) : undefined
  const result = drawSeats(state.layout, state.roster, locked, {
    pairRule: state.layout.group > 1 ? state.pairRule : 'any',
    frontRows: state.frontRows,
    separate: state.separate,
    previous,
  })
  if (!result.ok) {
    report(chartReport, copy.shortage(result.missing), true)
    return
  }
  state.assignment = result.assignment
  state.locked = new Set(locked.keys())
  state.selected = null
  state.currentDate = today()
  state.message = (Object.keys(result.issues) as (keyof typeof result.issues)[])
    .filter((key) => result.issues[key] > 0)
    .map((key) => copy.issues[key](result.issues[key]))
    .join('  ')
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
    state.message = text
    state.messageError = true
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
  setRoster(result.students, result.skipped ? copy.skipped(result.skipped) : '')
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
classInput.value = state.title
countInput.value = String(state.count)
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
  else if (view === 'count') countInput.select()
  if (matchMedia('(max-width: 960px)').matches) stage.scrollIntoView({ block: 'center', behavior: 'smooth' })
}

for (const button of $$<HTMLButtonElement>('[data-start-go]')) {
  button.addEventListener('click', () => openStart(button.dataset.startGo as StartView))
}
$('[data-open-start]').addEventListener('click', () => openStart())
startCancel.addEventListener('click', () => {
  state.starting = false
  state.startView = 'choose'
  report(rosterReport, '')
  update()
})
for (const button of $$<HTMLButtonElement>('[data-count-step]')) {
  button.addEventListener('click', () => {
    countInput.value = String(clamp((Math.round(Number(countInput.value)) || 0) + Number(button.dataset.countStep), 1, MAX_STUDENTS))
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
})
window.addEventListener('dragleave', (event) => {
  if (!event.relatedTarget) dropzone.removeAttribute('data-dragging')
})
window.addEventListener('drop', (event) => {
  if (!hasFiles(event)) return
  event.preventDefault()
  dropzone.removeAttribute('data-dragging')
  const file = event.dataTransfer?.files[0]
  if (!file || (show && !show.ended)) return
  void readFile(file)
})

$('[data-text-load]').addEventListener('click', () => {
  const found = rosterFromRows(rowsFromText(textInput.value))
  if (!found.students.length) report(rosterReport, copy.noStudentsText, true)
  else setRoster(found.students, found.skipped ? copy.skipped(found.skipped) : '')
})

$('[data-count-load]').addEventListener('click', () => {
  const count = Math.round(Number(countInput.value))
  if (!isInt(count, 1, MAX_STUDENTS)) {
    report(rosterReport, copy.tooMany(MAX_STUDENTS), true)
    return
  }
  state.count = count
  setRoster(numberedRoster(count), '')
})
countInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') $('[data-count-load]').click()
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
    if (key === 'front') state.frontRows = clamp(state.frontRows + delta, 1, state.layout.rows)
    else if (key === 'cols') state.layout.cols = clamp(state.layout.cols + delta, ...limits.cols)
    else if (key === 'rows') state.layout.rows = clamp(state.layout.rows + delta, ...limits.rows)
    pruneToLayout()
    update()
  })
}

for (const button of groupButtons) {
  button.addEventListener('click', () => {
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
  if (!state.separate.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) state.separate.push([a, b])
  update()
})

pairsList.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>('[data-remove-pair]')
  if (!button) return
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

room.addEventListener('click', (event) => {
  const seat = (event.target as Element).closest<HTMLButtonElement>('.seat')
  if (!seat || (show && !show.ended)) return
  if (animation) {
    animation.finish()
    return
  }
  const key = seat.dataset.key!
  if (state.marking) {
    toggleOff(key)
    state.message = ''
    update()
    return
  }
  const selected = state.selected
  state.hintSeen = true
  if (!selected || selected === key) {
    state.selected = selected === key ? null : key
  } else {
    const off = state.layout.off
    const movable = !off.includes(selected) && !off.includes(key)
    if (movable && (state.assignment.has(selected) || state.assignment.has(key))) {
      swap(selected, key)
      state.selected = null
      state.message = ''
    } else {
      state.selected = key
    }
  }
  update()
})

lockButton.addEventListener('click', () => {
  const key = state.selected
  if (!key || !state.assignment.has(key)) return
  if (state.locked.has(key)) state.locked.delete(key)
  else state.locked.add(key)
  update()
})

offButton.addEventListener('click', () => {
  if (!state.selected) return
  toggleOff(state.selected)
  update()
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
  state.layout.off = []
  update()
})

$('[data-deselect]').addEventListener('click', () => {
  state.selected = null
  update()
})

// Space·Enter·→ 다음, Esc 선택 취소
document.addEventListener('keydown', (event) => {
  const typing = (event.target as Element).closest('input, textarea, select')
  if (show && !show.ended && !typing && (event.key === ' ' || event.key === 'Enter' || event.key === 'ArrowRight')) {
    event.preventDefault()
    if (!show.auto) void draw()
  } else if (event.key === 'Escape' && state.marking) {
    setMarking(false)
  } else if (event.key === 'Escape' && state.selected && !document.fullscreenElement) {
    state.selected = null
    update()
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
printButton.addEventListener('click', () => {
  state.selected = null
  renderStage()
  renderFoot()
  window.print()
})
