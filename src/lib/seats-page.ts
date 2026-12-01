// 자리 뽑기 화면. 계산은 seats-core.ts, 문구는 seats-copy.ts.
// 명단은 이 브라우저 안에서만 다루며, '이 기기에 기억하기'를 켰을 때만 localStorage에 저장한다.
import { seatsCopy } from './seats-copy'
import {
  drawSeats,
  limits,
  numberedRoster,
  parseKey,
  rosterFromRows,
  rowsFromText,
  seatKey,
  seatsOf,
  type Gender,
  type Layout,
  type PairRule,
  type RosterResult,
  type Student,
} from './seats-core'

type Mode = 'file' | 'text' | 'count'
type View = 'student' | 'teacher'
type Saved = { arrangement: [string, string][]; locked: string[]; date: string }

const MAX_STUDENTS = 120
const settingsKey = 'seats-settings'
const dataKey = 'seats-data'

const root = document.querySelector<HTMLElement>('[data-seats]')!
const $ = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
const $$ = <T extends Element = HTMLElement>(selector: string) => [...root.querySelectorAll<T>(selector)]
const locale = document.documentElement.lang === 'en' ? 'en' : 'ko'
const copy = seatsCopy[locale]

const app = $('[data-app]')
const modeButtons = $$<HTMLButtonElement>('[data-mode]')
const modePanels = $$('[data-mode-panel]')
const dropzone = $('[data-dropzone]')
const fileInput = $<HTMLInputElement>('[data-file]')
const textInput = $<HTMLTextAreaElement>('[data-text]')
const countInput = $<HTMLInputElement>('[data-count]')
const rosterReport = $('[data-roster-report]')
const rosterBox = $('[data-roster]')
const rosterCount = $('[data-roster-count]')
const rosterMeta = $('[data-roster-meta]')
const rosterList = $<HTMLOListElement>('[data-roster-list]')
const classInput = $<HTMLInputElement>('[data-class-name]')
const groupButtons = $$<HTMLButtonElement>('[data-group]')
const pairButtons = $$<HTMLButtonElement>('[data-pair]')
const pairHelp = $('[data-pair-help]')
const frontBox = $('[data-front-box]')
const separateA = $<HTMLSelectElement>('[data-separate-a]')
const separateB = $<HTMLSelectElement>('[data-separate-b]')
const separateAdd = $<HTMLButtonElement>('[data-separate-add]')
const pairsList = $<HTMLUListElement>('[data-pairs]')
const avoidBox = $('[data-avoid-box]')
const avoidInput = $<HTMLInputElement>('[data-avoid]')
const previousDate = $('[data-previous-date]')
const rememberInput = $<HTMLInputElement>('[data-remember]')
const chart = $('[data-chart]')
const viewButtons = $$<HTMLButtonElement>('[data-view]')
const fullscreenButton = $<HTMLButtonElement>('[data-fullscreen]')
const stage = $('[data-stage]')
const front = $('[data-front]')
const room = $('[data-room]')
const printTitle = $('[data-print-title]')
const summary = $('[data-summary]')
const selection = $('[data-selection]')
const selectionName = $('[data-selection-name]')
const selectionHint = $('[data-selection-hint]')
const lockButton = $<HTMLButtonElement>('[data-lock]')
const offButton = $<HTMLButtonElement>('[data-toggle-off]')
const drawButton = $<HTMLButtonElement>('[data-draw]')
const drawLabel = $('[data-draw-label]')
const chartReport = $('[data-chart-report]')

const state = {
  mode: 'file' as Mode,
  roster: [] as Student[],
  layout: { cols: 6, rows: 5, group: 2, off: [] } as Layout,
  pairRule: 'any' as PairRule,
  frontRows: 2,
  avoid: true,
  separate: [] as [string, string][],
  view: 'student' as View,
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
  message: '',
}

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
  if (typeof settings.title === 'string') state.title = settings.title.slice(0, 40)
  if (settings.mode === 'file' || settings.mode === 'text' || settings.mode === 'count') state.mode = settings.mode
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
    const { layout, pairRule, frontRows, avoid, view, title, remember, mode } = state
    localStorage.setItem(settingsKey, JSON.stringify({ layout, pairRule, frontRows, avoid, view, title, remember, mode }))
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
const numbersOnly = (s: Student) => s.no !== null && s.name === String(s.no)
const nameOf = (s: Student) => (numbersOnly(s) ? (locale === 'ko' ? `${s.no}번` : `No. ${s.no}`) : s.name)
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

function setRoster(students: Student[], message: string) {
  let note = message
  if (students.length > MAX_STUDENTS) {
    students = students.slice(0, MAX_STUDENTS)
    note += ` ${copy.tooMany(MAX_STUDENTS)}`
  }
  const ids = new Set(students.map((s) => s.id))
  state.roster = students
  state.assignment.clear()
  state.locked.clear()
  state.selected = null
  state.currentDate = ''
  state.message = ''
  state.separate = state.separate.filter(([a, b]) => ids.has(a) && ids.has(b))
  fitRoom(students.length)
  report(rosterReport, note)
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
  report(rosterReport, '')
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

function renderRosterList() {
  const items = state.roster.map((student) => {
    const li = document.createElement('li')
    li.dataset.id = student.id
    const no = document.createElement('span')
    no.className = 'r-no num'
    no.textContent = student.no === null ? '' : String(student.no)
    const name = document.createElement('span')
    name.className = 'r-name'
    name.textContent = numbersOnly(student) ? nameOf(student) : student.name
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

function renderSetup() {
  setPressed(modeButtons, 'data-mode', state.mode)
  for (const panel of modePanels) panel.hidden = panel.dataset.modePanel !== state.mode

  const roster = state.roster
  rosterBox.hidden = roster.length === 0
  if (roster.length) {
    const males = roster.filter((s) => s.gender === 'M').length
    const females = roster.filter((s) => s.gender === 'F').length
    const fronts = roster.filter((s) => s.front).length
    rosterCount.textContent = copy.people(roster.length)
    rosterMeta.textContent = [
      males || females ? copy.genderCount(males, females) : '',
      fronts ? copy.frontCount(fronts) : '',
    ]
      .filter(Boolean)
      .join(' · ')
  }

  const { cols, rows, group } = state.layout
  const values: Record<string, [number, number, number, string]> = {
    cols: [cols, limits.cols[0], limits.cols[1], String(cols)],
    rows: [rows, limits.rows[0], limits.rows[1], String(rows)],
    front: [state.frontRows, 1, rows, copy.frontRowsUnit(state.frontRows)],
  }
  for (const [key, [value, min, max, text]] of Object.entries(values)) {
    $(`[data-value="${key}"]`).textContent = text
    for (const button of $$<HTMLButtonElement>(`[data-step="${key}"]`)) {
      const delta = Number(button.dataset.delta)
      button.disabled = delta < 0 ? value <= min : value >= max
    }
  }
  setPressed(groupButtons, 'data-group', String(group))
  setPressed(pairButtons, 'data-pair', state.pairRule)
  $('[data-pair-box]').hidden = group === 1
  pairHelp.hidden = !(state.pairRule !== 'any' && roster.length > 0 && !roster.some((s) => s.gender))
  frontBox.hidden = !roster.some((s) => s.front)

  // 떨어뜨릴 학생
  const selectedA = separateA.value
  const selectedB = separateB.value
  const options = roster.map((s) => new Option(listLabel(s), s.id))
  separateA.replaceChildren(...options)
  separateB.replaceChildren(...options.map((option) => option.cloneNode(true) as HTMLOptionElement))
  if (roster.some((s) => s.id === selectedA)) separateA.value = selectedA
  if (roster.some((s) => s.id === selectedB)) separateB.value = selectedB
  else if (roster.length > 1) separateB.selectedIndex = 1
  const canSeparate = roster.length > 1
  separateA.disabled = separateB.disabled = separateAdd.disabled = !canSeparate
  const students = byId()
  pairsList.replaceChildren(
    ...state.separate.map(([a, b]) => {
      const li = document.createElement('li')
      const nameA = nameOf(students.get(a)!)
      const nameB = nameOf(students.get(b)!)
      const text = document.createElement('span')
      text.textContent = `${nameA} ↔ ${nameB}`
      const remove = document.createElement('button')
      remove.type = 'button'
      remove.textContent = '×'
      remove.dataset.removePair = `${a}\n${b}`
      remove.setAttribute('aria-label', copy.removePair(nameA, nameB))
      li.append(text, remove)
      return li
    }),
  )

  const previous = state.previous
  avoidBox.hidden = !(previous && previous.arrangement.length && roster.length)
  avoidInput.checked = state.avoid
  if (previous) {
    const [y, m, d] = previous.date.split('-').map(Number)
    previousDate.textContent = copy.previousFrom(copy.date(new Date(y, m - 1, d)))
  }
  rememberInput.checked = state.remember
}

const lockIcon =
  '<svg class="seat-lock" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.6 7V5.3a3.4 3.4 0 0 1 6.8 0V7" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="3" y="7" width="10" height="7.5" rx="1.8" fill="currentColor"/></svg>'

function seatContent(seat: HTMLButtonElement, student: Student | undefined) {
  seat.replaceChildren()
  if (!student) return
  if (student.no !== null && !numbersOnly(student)) {
    const no = document.createElement('span')
    no.className = 'seat-no'
    no.textContent = String(student.no)
    seat.append(no)
  }
  const name = document.createElement('span')
  name.className = numbersOnly(student) ? 'seat-name big' : 'seat-name'
  name.textContent = numbersOnly(student) ? String(student.no) : student.name
  seat.append(name)
}

function renderStage() {
  animation?.finish()
  const focused = room.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.key : undefined
  const { rows, cols, group } = state.layout
  const off = new Set(state.layout.off)
  const students = byId()
  stage.dataset.view = state.view
  setPressed(viewButtons, 'data-view', state.view)
  front.textContent = state.view === 'teacher' ? copy.desk : copy.board
  room.style.setProperty('--cols', String(cols))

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
        seatContent(seat, student)
        if (locked) seat.insertAdjacentHTML('beforeend', lockIcon)
        seat.toggleAttribute('data-off', off.has(key))
        seat.toggleAttribute('data-locked', locked)
        seat.toggleAttribute('data-selected', state.selected === key)
        seat.setAttribute('aria-pressed', String(state.selected === key))
        const what = off.has(key) ? copy.offState : student ? nameOf(student) : copy.emptyState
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
  const heading = document.createElement('span')
  heading.textContent = [state.title, copy.printTitle].filter(Boolean).join(' ')
  const date = document.createElement('small')
  date.textContent = copy.date(new Date())
  printTitle.replaceChildren(heading, date)
}

function renderFoot() {
  const key = state.selected
  const students = byId()
  const seatCount = seatsOf(state.layout).length
  const missing = state.roster.length - seatCount
  const seated = new Set(state.assignment.values())
  const unseated = state.assignment.size ? state.roster.filter((s) => !seated.has(s.id)).length : 0

  summary.hidden = !!key
  selection.hidden = !key
  if (key) {
    const student = students.get(state.assignment.get(key) ?? '')
    const off = state.layout.off.includes(key)
    selectionName.textContent = student ? copy.selected(nameOf(student)) : off ? copy.selectedOff : copy.selectedEmpty
    selectionHint.hidden = !student
    lockButton.hidden = !student
    lockButton.textContent = state.locked.has(key) ? copy.unlock : copy.lock
    offButton.textContent = off ? copy.enable : copy.disable
  }
  summary.textContent = state.roster.length
    ? [copy.summary(state.roster.length, seatCount), state.locked.size ? copy.keepLocked(state.locked.size) : '']
        .filter(Boolean)
        .join(' · ')
    : `${copy.seatsOnly(seatCount)} · ${copy.needRoster}`

  drawButton.disabled = !state.roster.length || missing > 0 || !!animation
  drawLabel.textContent = state.assignment.size ? copy.redraw : copy.draw

  if (state.roster.length && missing > 0) report(chartReport, copy.shortage(missing), true)
  else if (unseated) report(chartReport, copy.unseated(unseated))
  else report(chartReport, state.message)
}

function update() {
  renderSetup()
  renderStage()
  renderFoot()
  save()
}

/* ───────────── 뽑기 애니메이션 ───────────── */

let animation: { finish: () => void } | null = null

function reveal(skip: Set<string>): Promise<void> {
  const seats = [...room.querySelectorAll<HTMLButtonElement>('.seat')].filter(
    (seat) => !seat.hasAttribute('data-off') && !skip.has(seat.dataset.key!),
  )
  if (!seats.length) return Promise.resolve()
  // 움직임 줄이기를 켠 기기에서도 이름만 제자리에서 바뀐다. 대신 더 느리게 바꾼다.
  const interval = matchMedia('(prefers-reduced-motion: reduce)').matches ? 140 : 70
  const names = state.roster.map((s) => (numbersOnly(s) ? String(s.no) : s.name))
  const start = performance.now()
  const step = Math.min(60, 1500 / seats.length)
  const items = seats.map((seat, index) => {
    const final = [...seat.childNodes]
    const rolling = document.createElement('span')
    rolling.className = 'seat-name'
    seat.replaceChildren(rolling)
    seat.setAttribute('data-rolling', '')
    return { seat, final, rolling, stop: start + 450 + index * step, done: false }
  })

  return new Promise((resolve) => {
    let last = 0
    const settle = (item: (typeof items)[number]) => {
      item.done = true
      item.seat.replaceChildren(...item.final)
      item.seat.removeAttribute('data-rolling')
      if (item.final.length) item.seat.setAttribute('data-settled', '')
    }
    const finish = () => {
      animation = null
      for (const item of items) if (!item.done) settle(item)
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

async function draw() {
  if (!state.roster.length || animation) return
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
  const notes = (Object.keys(result.issues) as (keyof typeof result.issues)[])
    .filter((key) => result.issues[key] > 0)
    .map((key) => copy.issues[key](result.issues[key]))
  state.message = [copy.done, ...notes].join(' ')
  report(chartReport, '')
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
    report(rosterReport, copy.readError, true)
    return
  }
  if (!result) {
    report(rosterReport, copy.noStudents, true)
    return
  }
  setRoster(result.students, copy.loadedFrom(file.name, result.students.length) + (result.skipped ? copy.skipped(result.skipped) : ''))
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
  const rowGap = 16
  const pad = 44
  const titleH = 58
  const boardH = 34
  const boardGap = 26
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
  const color = { paper: '#f6f5ef', desk: '#fdfdf9', line: '#cdd4c6', ink: '#172b23', soft: '#5d6c63', action: '#19382a', onAction: '#f3f8ed', off: '#e9ebe2' }
  ctx.fillStyle = color.paper
  ctx.fillRect(0, 0, width, height)

  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = color.ink
  ctx.font = `780 26px ${family}`
  ctx.fillText([state.title, copy.printTitle].filter(Boolean).join(' '), pad, pad + 26)
  ctx.fillStyle = color.soft
  ctx.font = `600 15px ${family}`
  ctx.textAlign = 'right'
  ctx.fillText(copy.date(new Date()), width - pad, pad + 24)

  const roomTop = pad + titleH + (teacher ? 0 : boardH + boardGap)
  const boardTop = teacher ? roomTop + roomH + boardGap : pad + titleH
  const boardW = Math.min(roomW * 0.46, 340)
  ctx.fillStyle = color.action
  roundRect(ctx, (width - boardW) / 2, boardTop, boardW, boardH, boardH / 2)
  ctx.fill()
  ctx.fillStyle = color.onAction
  ctx.font = `700 14px ${family}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText((teacher ? copy.desk : copy.board).split('').join(' '), width / 2, boardTop + boardH / 2 + 1)

  const students = byId()
  const off = new Set(state.layout.off)
  const x = (col: number, span = 1) => {
    const left = col * seatW + Math.floor(col / group) * deskGap
    return pad + (teacher ? roomW - left - span * seatW : left)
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
      ctx.save()
      roundRect(ctx, dx, dy, deskW, seatH, 12)
      ctx.fillStyle = color.desk
      ctx.fill()
      ctx.clip()
      for (let col = start; col < start + size; col++) {
        const sx = x(col)
        const key = seatKey(row, col)
        if (off.has(key)) {
          ctx.fillStyle = color.off
          ctx.fillRect(sx, dy, seatW, seatH)
          continue
        }
        const student = students.get(state.assignment.get(key) ?? '')
        if (!student) continue
        const big = numbersOnly(student)
        const label = big ? String(student.no) : student.name
        let size = big ? 32 : 26
        ctx.font = `720 ${size}px ${family}`
        while (size > 12 && ctx.measureText(label).width > seatW - 22) {
          size -= 1
          ctx.font = `720 ${size}px ${family}`
        }
        ctx.fillStyle = color.ink
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(label, sx + seatW / 2, dy + seatH / 2 + 4)
        if (!big && student.no !== null) {
          ctx.fillStyle = color.soft
          ctx.font = `650 13px ${family}`
          ctx.textAlign = 'left'
          ctx.textBaseline = 'top'
          ctx.fillText(String(student.no), sx + 10, dy + 9)
        }
      }
      ctx.restore()
      ctx.strokeStyle = color.line
      ctx.lineWidth = 1.2
      roundRect(ctx, dx, dy, deskW, seatH, 12)
      ctx.stroke()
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

/* ───────────── 이벤트 ───────────── */

load()
classInput.value = state.title
renderRosterList()
update()
app.hidden = false

for (const button of modeButtons) {
  button.addEventListener('click', () => {
    state.mode = button.dataset.mode as Mode
    update()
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
  if (!file) return
  state.mode = 'file'
  update()
  void readFile(file)
})

$('[data-text-load]').addEventListener('click', () => {
  const found = rosterFromRows(rowsFromText(textInput.value))
  if (!found.students.length) report(rosterReport, copy.noStudents, true)
  else setRoster(found.students, copy.loadedText(found.students.length) + (found.skipped ? copy.skipped(found.skipped) : ''))
})

$('[data-count-load]').addEventListener('click', () => {
  const count = Math.round(Number(countInput.value))
  if (!isInt(count, 1, MAX_STUDENTS)) {
    report(rosterReport, copy.tooMany(MAX_STUDENTS), true)
    return
  }
  setRoster(numberedRoster(count), copy.loadedText(count))
})
countInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') $('[data-count-load]').click()
})

$('[data-roster-clear]').addEventListener('click', clearRoster)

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

for (const button of $$<HTMLButtonElement>('[data-step]')) {
  button.addEventListener('click', () => {
    const delta = Number(button.dataset.delta)
    const key = button.dataset.step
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

drawButton.addEventListener('click', () => void draw())

room.addEventListener('click', (event) => {
  const seat = (event.target as Element).closest<HTMLButtonElement>('.seat')
  if (!seat) return
  if (animation) {
    animation.finish()
    return
  }
  const key = seat.dataset.key!
  const selected = state.selected
  if (!selected || selected === key) {
    state.selected = selected === key ? null : key
  } else {
    const off = state.layout.off
    const movable = !off.includes(selected) && !off.includes(key)
    if (movable && (state.assignment.has(selected) || state.assignment.has(key))) {
      swap(selected, key)
      state.selected = null
      state.message = copy.swapped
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

$('[data-deselect]').addEventListener('click', () => {
  state.selected = null
  update()
})

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.selected && !document.fullscreenElement) {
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
  $('[data-fullscreen-label]').textContent = on ? copy.exitFullscreen : copy.fullscreen
  fullscreenButton.setAttribute('aria-label', on ? copy.exitFullscreen : copy.fullscreen)
  $('[data-icon-enter]').toggleAttribute('hidden', on)
  $('[data-icon-exit]').toggleAttribute('hidden', !on)
})

$('[data-image]').addEventListener('click', () => void saveImage())
$('[data-print]').addEventListener('click', () => {
  state.selected = null
  renderStage()
  renderFoot()
  window.print()
})
