// 인쇄 창과 인쇄 용지(A4 가로). 디자인·명렬표 위치·방향을 미리 보고 고른다.
// 미리 보기와 실제 인쇄가 같은 용지를 쓴다. 길이는 모두 mm로 계산한다.
// 데스크톱 앱(자리 뽑기/src/print.ts)과 웹판(홈페이지/src/lib/seats-print.ts)이 같은 파일이다.
import { canChooseLabel, labelModes, numbersOnly, seatKey, seatParts, type LabelMode, type Layout, type Student } from './seats-core'
import { DESIGN_CSS, designGroups, printDesigns, specs, type Cell, type DesignGroup, type DesignWords, type PrintDesign } from './seats-designs'

export const rosterSides = ['none', 'left', 'right'] as const
export type RosterSide = (typeof rosterSides)[number]
export const printViews = ['student', 'teacher', 'both'] as const
export type PrintView = (typeof printViews)[number]

export type PrintOptions = {
  design: PrintDesign
  /** 명렬표(학번·이름 표)를 넣는 쪽 */
  roster: RosterSide
  /** X 표시한 자리도 인쇄할지 */
  off: boolean
  /** 번호 앞에 붙여 학번을 만드는 숫자(14 → 1401). null이면 명단·학급 이름에서 찾는다 */
  prefix: string | null
}
export type PrintData = {
  title: string
  date: string
  students: Student[]
  layout: Layout
  assignment: ReadonlyMap<string, string>
  label: LabelMode
  view: 'student' | 'teacher'
  /** 명단 파일에 학번이 있었으면 그 앞부분 */
  prefix?: string
}
export type PrintCopy = {
  title: string
  chart: string
  board: string
  desk: string
  design: string
  groups: Record<DesignGroup, string>
  designs: Record<PrintDesign, string>
  words: DesignWords
  ink: string
  roster: string
  rosterSides: Record<RosterSide, string>
  rosterNeedsNames: string
  addNames: string
  idHead: string
  noHead: string
  nameHead: string
  prefix: string
  prefixHint: string
  view: string
  views: Record<PrintView, string>
  label: string
  labels: Record<LabelMode, string>
  showOff: string
  close: string
  print: string
}

export const defaultPrint: PrintOptions = { design: 'table', roster: 'right', off: true, prefix: null }

export function readPrintOptions(value: unknown): PrintOptions {
  const saved = (value && typeof value === 'object' ? value : {}) as Partial<PrintOptions>
  return {
    design: printDesigns.includes(saved.design!) ? saved.design! : defaultPrint.design,
    roster: rosterSides.includes(saved.roster!) ? saved.roster! : defaultPrint.roster,
    off: typeof saved.off === 'boolean' ? saved.off : defaultPrint.off,
    prefix: typeof saved.prefix === 'string' ? saved.prefix : null,
  }
}

/** 이름이 있는 명단이어야 명렬표를 넣을 수 있다. */
export const canPrintRoster = (students: Student[]) => students.some((s) => !numbersOnly(s))

/** 학급 이름(1학년 4반, 1-4)에서 학번 앞부분 14를 얻는다. */
function prefixFromTitle(title: string) {
  const match = title.match(/(\d)\s*학년\s*(\d{1,2})\s*반/) ?? title.match(/(?:^|\s)(\d)\s*-\s*(\d{1,2})(?:\s|$|반)/)
  return match ? match[1] + match[2] : ''
}
const prefixOf = (data: PrintData, options: PrintOptions) => options.prefix ?? (data.prefix || prefixFromTitle(data.title))

/* ───────────── 용지 ───────────── */

const page = { w: 297, h: 210, gap: 7 }

function el(className: string, text = '') {
  const element = document.createElement('div')
  element.className = className
  if (text) element.textContent = text
  return element
}
const mm = (n: number) => `${Math.round(n * 1000) / 1000}mm`

/** 글자 너비 어림(글자 크기 1에 대한 비율) */
function em(text: string) {
  let width = 0
  for (const ch of text) width += /[0-9]/.test(ch) ? 0.6 : /[\s.,'()-]/.test(ch) ? 0.32 : /[a-z]/.test(ch) ? 0.56 : /[A-Z]/.test(ch) ? 0.68 : 0.93
  return width
}

type View = 'student' | 'teacher'

function chartPart(data: PrintData, options: PrintOptions, copy: PrintCopy, view: View, width: number, height: number) {
  const spec = specs[options.design]
  const { rows, cols, group } = data.layout
  const teacher = view === 'teacher'
  const chart = el('ps-chart')
  chart.style.width = mm(width)
  // 비행기처럼 배치도 양옆을 비우는 디자인
  const side = options.design === 'plane' ? 6 : 0
  width -= side * 2

  const head = el('ps-head')
  head.style.height = mm(spec.title)
  head.append(el('ps-name', [data.title, copy.chart].filter(Boolean).join(' ')), el('ps-date', data.date))
  chart.append(head)

  const desks = Math.ceil(cols / group)
  const deskGap = desks > 5 ? spec.deskGap * 0.6 : spec.deskGap
  const roomH = height - spec.title - spec.front - spec.frontGap
  const seatW = (width - (desks - 1) * deskGap) / cols
  const rowGap = Math.min(spec.rowGap, (roomH * 0.4) / Math.max(rows - 1, 1))
  const seatH = Math.min((roomH - (rows - 1) * rowGap) / rows, spec.maxSeat)
  const split = group > 1 ? Math.min(spec.split, seatW * 0.12) : 0
  const bodyH = rows * seatH + (rows - 1) * rowGap
  const room = el('ps-room')
  room.style.height = mm(bodyH)
  if (spec.room)
    room.innerHTML = `<svg class="ps-art" viewBox="0 0 ${width} ${bodyH}" aria-hidden="true">${spec.room({ w: width, h: bodyH, rows, seatH, rowGap })}</svg>`

  const front = el('ps-front')
  const frontW = spec.frontW === 'seat' ? Math.max(seatW, 26) : width * spec.frontW
  front.style.width = mm(frontW)
  front.style.height = mm(spec.front)
  const extra = copy.words.fronts[options.design]
  if (spec.frontArt) front.innerHTML = spec.frontArt(frontW, spec.front)
  front.append(el('ps-front-text', (teacher ? copy.desk : copy.board) + (extra ? ` · ${extra}` : '')))

  // 글자 크기: 보통 길이의 이름이 모두 같은 크기로 들어가게 정하고, 긴 이름만 줄인다.
  const [top, right, bottom, left] = spec.inset ?? [0.04, 0.05, 0.04, 0.05]
  const cellW = seatW - split
  const areaW = cellW * (1 - left - right)
  const areaH = seatH * (1 - top - bottom)
  const wide = (text: string) => em(text) * (spec.narrow ?? 1)
  const students = new Map(data.students.map((s) => [s.id, s]))
  const seated = [...data.assignment.values()].flatMap((id) => students.get(id) ?? []).map((s) => seatParts(s, data.label))
  const usual = Math.max(1.2, ...seated.map((p) => Math.min(wide(p.name), 3.8)))
  const numbered = seated.some((p) => p.no)
  const gap = 0.32
  const noW = Math.max(0, ...seated.map((p) => (p.no ? wide(p.no) : 0))) * spec.noScale + gap
  const inlineSize = Math.min(areaH * spec.font, areaW / (usual + (numbered && spec.no === 'inline' ? noW : 0)))
  const stackedSize = Math.min(areaH * Math.min(spec.font, 0.42), areaW / usual)
  // 번호와 이름은 한 줄로 쓴다. 칸이 많아 글자가 너무 작아질 때만 번호를 이름 위로 올린다.
  const stacked = numbered && spec.no === 'inline' && inlineSize < 5 && stackedSize > inlineSize * 1.15
  const size = stacked ? stackedSize : inlineSize

  const off = new Set(data.layout.off)
  let order = 0
  for (let row = 0; row < rows; row++) {
    const y = (teacher ? rows - 1 - row : row) * (seatH + rowGap)
    for (let desk = 0; desk < desks; desk++) {
      const end = Math.min((desk + 1) * group, cols)
      // X 자리를 빼고 인쇄하면 책상도 남은 자리만큼만 그린다.
      let run: number[] = []
      const flush = () => {
        if (!run.length) return
        const box = el('ps-table')
        box.dataset.desk = String(desk % 6)
        const x = run[0] * seatW + desk * deskGap
        const w = run.length * seatW
        box.style.cssText = `left:${mm(teacher ? width - x - w : x)};top:${mm(y)};width:${mm(w)};height:${mm(seatH)};gap:${mm(split)};padding:0 ${mm(split / 2)}`
        for (const col of teacher ? [...run].reverse() : run) box.append(seatPart(row, col, desk))
        room.append(box)
        run = []
      }
      for (let col = desk * group; col < end; col++) {
        if (off.has(seatKey(row, col)) && !options.off) flush()
        else run.push(col)
      }
      flush()
    }
  }

  function seatPart(row: number, col: number, desk: number) {
    const seat = el('ps-seat')
    const key = seatKey(row, col)
    const i = order++
    seat.dataset.tint = String((row * 2 + col) % 6)
    seat.dataset.line = String((teacher ? rows - 1 - row : row) % 8)
    if (off.has(key)) {
      seat.classList.add('ps-off')
      seat.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20"/></svg>'
      return seat
    }
    const student = students.get(data.assignment.get(key) ?? '')
    const parts = student ? seatParts(student, data.label) : null
    if (!student) seat.classList.add('ps-empty')
    const cell: Cell = { w: cellW, h: seatH, i, row, col, desk: desk % 6, no: parts?.no ?? '', empty: !student, teacher }
    if (spec.art) seat.innerHTML = spec.art(cell, copy.words)
    if (!parts) return seat
    const area = el('ps-in')
    area.style.cssText = `inset:${mm(seatH * top)} ${mm(cellW * right)} ${mm(seatH * bottom)} ${mm(cellW * left)}`
    if (spec.left) area.classList.add('ps-left')
    const text = parts.name
    const inline = parts.no && spec.no === 'inline'
    const extraW = inline && !stacked ? wide(parts.no) * spec.noScale + gap : 0
    // 띄어 쓴 긴 이름은 두 줄로 나눠 너무 작아지지 않게 한다.
    const wrap = text.includes(' ') && wide(text) > usual * 1.3
    const textW = wrap ? Math.max(...text.split(' ').map(wide)) : wide(text)
    const own = parts.big ? Math.min(areaH * 0.8, seatH * 0.52, areaW * 0.55) : Math.min(wrap ? size * 0.72 : size, areaW / (textW + extraW))
    area.style.fontSize = mm(own)
    if (inline) {
      const number = el('ps-no', parts.no)
      number.style.fontSize = `${stacked ? 0.6 : spec.noScale}em`
      area.append(number)
      area.classList.toggle('ps-stack', stacked)
    } else if (parts.no && spec.no === 'corner') {
      const number = el('ps-no ps-corner', parts.no)
      number.style.fontSize = mm(Math.min(seatH * 0.22, cellW * 0.13, 5.6))
      seat.append(number)
    }
    const label = el('ps-text', text)
    if (wrap) label.classList.add('ps-wrap')
    area.append(label)
    seat.append(area)
    return seat
  }

  if (teacher) {
    front.style.marginTop = mm(spec.frontGap)
    chart.append(room, front)
  } else {
    front.style.marginBottom = mm(spec.frontGap)
    chart.append(front, room)
  }
  return chart
}

const rosterColumns = (students: Student[]) => (students.length <= 44 ? 1 : students.length <= 88 ? 2 : 3)

/** 명렬표: 학번·이름 두 칸 표. 용지 위에서 아래까지 쓴다. */
function rosterPart(data: PrintData, options: PrintOptions, copy: PrintCopy, width: number, height: number) {
  const box = el('ps-roster')
  box.style.width = mm(width)
  const students = [...data.students]
  if (students.every((s) => s.no !== null)) students.sort((a, b) => a.no! - b.no!)
  const prefix = prefixOf(data, options)
  const digits = prefix ? 2 : 1
  const columns = rosterColumns(students)
  const perColumn = Math.ceil(students.length / columns)
  const rowH = Math.min(height / (perColumn + 1), 8)
  const columnW = (width - (columns - 1) * 2) / columns
  const narrow = specs[options.design].narrow ?? 1
  const idW = columnW * 0.44
  const row = (id: string, name: string, className = '') => {
    const line = el(`ps-row ${className}`)
    line.style.height = mm(rowH)
    const first = el('ps-id', id)
    const second = el('ps-who', name)
    for (const [cell, text, room] of [[first, id, idW], [second, name, columnW - idW]] as const)
      cell.style.fontSize = `calc(${mm(Math.min(rowH * 0.62, 4.4, (room * 0.86) / Math.max(em(text) * narrow, 1)))} * var(--rs,1))`
    line.append(first, second)
    return line
  }
  for (let c = 0; c < columns; c++) {
    const table = el('ps-list')
    table.append(row(prefix ? copy.idHead : copy.noHead, copy.nameHead, 'ps-row-head'))
    for (const s of students.slice(c * perColumn, (c + 1) * perColumn))
      table.append(row(s.no === null ? '' : prefix + String(s.no).padStart(digits, '0'), numbersOnly(s) ? '' : s.name))
    box.append(table)
  }
  return box
}

function printSheet(data: PrintData, options: PrintOptions, copy: PrintCopy, view: View) {
  const spec = specs[options.design]
  const sheet = el(`ps pt-${options.design}`)
  sheet.dataset.view = view
  const [top, right, bottom, left] = spec.pad
  sheet.style.padding = spec.pad.map(mm).join(' ')
  if (spec.page) sheet.innerHTML = `<svg class="ps-page" viewBox="0 0 ${page.w} ${page.h}" aria-hidden="true">${spec.page(page.w, page.h)}</svg>`
  const w = page.w - left - right
  const h = page.h - top - bottom
  const side = canPrintRoster(data.students) ? options.roster : 'none'
  const columns = rosterColumns(data.students)
  const rosterW = side === 'none' ? 0 : columns === 1 ? 46 : columns * 36
  const chart = chartPart(data, options, copy, view, side === 'none' ? w : w - rosterW - page.gap, h)
  if (side === 'none') sheet.append(chart)
  else {
    const roster = rosterPart(data, options, copy, rosterW, h)
    sheet.append(...(side === 'left' ? [roster, chart] : [chart, roster]))
  }
  return sheet
}

const printSheets = (data: PrintData, options: PrintOptions, copy: PrintCopy, view: PrintView) =>
  (view === 'both' ? (['student', 'teacher'] as const) : [view]).map((v) => printSheet(data, options, copy, v))

/* ───────────── 인쇄 창 ───────────── */

export type PrintHost = {
  copy: PrintCopy
  /** 인쇄 글꼴 CSS 주소 */
  fonts: string
  /** 창을 붙일 곳(색 변수를 물려받는다). 없으면 body */
  mount?: HTMLElement
  data: () => PrintData
  options: PrintOptions
  onOptions: (options: PrintOptions) => void
  onLabel: (label: LabelMode) => void
  /** 번호만 있을 때 '명단 넣기'를 누르면 */
  onAddNames: () => void
}

export function startPrint(host: PrintHost) {
  const { copy } = host
  const options = { ...host.options }
  let view: PrintView = 'student'
  const style = document.createElement('style')
  style.textContent = CSS + DESIGN_CSS
  document.head.append(style)
  // 글꼴은 글자마다 나뉜 파일이라 실제로 쓰는 디자인을 그릴 때만 받는다.
  const fonts = document.createElement('link')
  fonts.rel = 'stylesheet'
  fonts.href = host.fonts
  document.head.append(fonts)

  const root = el('ps-root')
  document.body.append(root)

  const dialog = document.createElement('dialog')
  dialog.className = 'pd'
  dialog.setAttribute('aria-label', copy.title)
  dialog.innerHTML = `<div class="pd-in"><div class="pd-preview" tabindex="-1"></div><div class="pd-side"><h2></h2><div class="pd-options"></div>
<div class="pd-foot"><button type="button" class="pd-btn"></button><button type="button" class="pd-btn pd-main"></button></div></div></div>`
  const preview = dialog.querySelector<HTMLElement>('.pd-preview')!
  const box = dialog.querySelector<HTMLElement>('.pd-options')!
  dialog.querySelector('h2')!.textContent = copy.title
  const [closeButton, printButton] = dialog.querySelectorAll<HTMLButtonElement>('.pd-foot button')
  closeButton.textContent = copy.close
  printButton.textContent = copy.print

  const button = (text: string, onClick: () => void, className = '') => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = className
    b.textContent = text
    b.addEventListener('click', onClick)
    return b
  }
  const section = (title: string, ...children: Node[]) => {
    const part = el('pd-part')
    part.setAttribute('role', 'group')
    part.setAttribute('aria-label', title)
    part.append(el('pd-label', title), ...children)
    box.append(part)
    return part
  }
  function choices<T extends string>(values: readonly T[], names: Record<T, string>, onPick: (value: T) => void) {
    const seg = el('pd-seg')
    const buttons = values.map((value) => button(names[value], () => onPick(value)))
    seg.append(...buttons)
    return {
      seg,
      show: (current: T, enabled = true) =>
        buttons.forEach((b, i) => {
          b.setAttribute('aria-pressed', String(values[i] === current))
          b.disabled = !enabled
        }),
    }
  }
  const change = (next: Partial<PrintOptions>) => {
    Object.assign(options, next)
    host.onOptions({ ...options })
    render()
  }

  const side = choices(rosterSides, copy.rosterSides, (roster) => change({ roster }))
  const needNames = el('pd-note', copy.rosterNeedsNames)
  needNames.append(
    ' ',
    button(copy.addNames, () => {
      dialog.close()
      host.onAddNames()
    }, 'pd-link'),
  )
  const prefixLabel = document.createElement('label')
  prefixLabel.className = 'pd-prefix'
  const prefixInput = document.createElement('input')
  prefixInput.inputMode = 'numeric'
  prefixInput.maxLength = 4
  prefixInput.autocomplete = 'off'
  prefixInput.addEventListener('input', () => {
    prefixInput.value = prefixInput.value.replace(/\D/g, '')
    change({ prefix: prefixInput.value })
  })
  prefixLabel.append(copy.prefix, prefixInput, el('pd-hint', copy.prefixHint))
  section(copy.roster, side.seg, prefixLabel, needNames)
  const views = choices(printViews, copy.views, (value) => {
    view = value
    render()
  })
  section(copy.view, views.seg)
  const labels = choices(labelModes, copy.labels, (value) => {
    host.onLabel(value)
    render()
  })
  const labelPart = section(copy.label, labels.seg)
  const offLabel = document.createElement('label')
  offLabel.className = 'pd-check'
  const offInput = document.createElement('input')
  offInput.type = 'checkbox'
  offInput.addEventListener('change', () => change({ off: offInput.checked }))
  offLabel.append(offInput, copy.showOff)
  box.append(offLabel)
  const inkNote = el('pd-note pd-ink', copy.ink)
  const designButtons = (Object.keys(designGroups) as DesignGroup[]).flatMap((group) => {
    const grid = el('pd-designs')
    section(`${copy.design} · ${copy.groups[group]}`, grid)
    return designGroups[group].map((design) => {
      const b = button('', () => change({ design }), 'pd-design')
      const thumb = el('pd-frame')
      thumb.setAttribute('aria-hidden', 'true')
      b.append(thumb, el('', copy.designs[design]))
      grid.append(b)
      return { design: design as PrintDesign, b, thumb }
    })
  })

  /** 용지를 미리 보기 칸 너비에 맞춰 줄인다. */
  const fit = (frame: HTMLElement) => {
    const sheet = frame.firstElementChild as HTMLElement | null
    if (sheet?.offsetWidth) sheet.style.transform = `scale(${frame.clientWidth / sheet.offsetWidth})`
  }
  const frames = () => dialog.querySelectorAll<HTMLElement>('.pd-frame')
  new ResizeObserver(() => frames().forEach(fit)).observe(preview)

  function render() {
    const data = host.data()
    const named = canPrintRoster(data.students)
    inkNote.hidden = !specs[options.design].ink
    preview.replaceChildren(
      ...printSheets(data, options, copy, view).map((sheet) => {
        const frame = el('pd-frame')
        frame.append(sheet)
        return frame
      }),
      inkNote,
    )
    for (const { design, b, thumb } of designButtons) {
      b.setAttribute('aria-pressed', String(options.design === design))
      thumb.replaceChildren(printSheet(data, { ...options, design }, copy, view === 'teacher' ? 'teacher' : 'student'))
    }
    side.show(named ? options.roster : 'none', named)
    needNames.hidden = named
    prefixLabel.hidden = !named || options.roster === 'none'
    if (document.activeElement !== prefixInput) prefixInput.value = prefixOf(data, options)
    views.show(view)
    labels.show(data.label)
    labelPart.hidden = !canChooseLabel(data.students)
    offInput.checked = options.off
    offLabel.hidden = !data.layout.off.length
    frames().forEach(fit)
  }

  closeButton.addEventListener('click', () => dialog.close())
  printButton.addEventListener('click', async () => {
    await document.fonts.ready
    window.print()
  })
  let down = false
  dialog.addEventListener('pointerdown', (event) => (down = event.target === dialog))
  dialog.addEventListener('click', (event) => {
    if (down && event.target === dialog) dialog.close()
  })
  ;(host.mount ?? document.body).append(dialog)

  // 창을 열지 않고 브라우저 메뉴로 인쇄해도 고른 디자인으로 나온다.
  window.addEventListener('beforeprint', () => {
    const data = host.data()
    root.replaceChildren(...printSheets(data, options, copy, dialog.open ? view : data.view))
  })
  window.addEventListener('afterprint', () => root.replaceChildren())

  return {
    open() {
      if (document.querySelector('dialog[open]')) return
      view = host.data().view
      dialog.showModal()
      render()
      box.scrollTop = 0
      printButton.focus()
    },
  }
}

const CSS = `
.ps-root{display:none}
.ps{box-sizing:border-box;position:relative;display:flex;gap:${page.gap}mm;width:${page.w}mm;height:${page.h}mm;overflow:hidden;background:#fff;color:#17171a;font-synthesis:none;
font-family:'Wanted Sans Variable','Wanted Sans',sans-serif;font-weight:700;line-height:1.1;letter-spacing:-.03em;word-break:keep-all;text-align:left;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.ps *{box-sizing:border-box}
.ps text{letter-spacing:0;white-space:pre}
.ps-page{position:absolute;inset:0;width:100%;height:100%}
.ps-art{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.ps-chart,.ps-roster{position:relative;flex:none;display:flex}
.ps-chart{flex-direction:column}
.ps-head{flex:none;display:flex;justify-content:space-between;align-items:flex-start;gap:4mm}
.ps-name{overflow:visible;font-size:6.6mm;font-weight:800;letter-spacing:-.045em;white-space:nowrap}
.ps-date{flex:none;padding-top:1.6mm;color:#5c5c66;font-size:3.6mm;font-weight:600;letter-spacing:0}
.ps-front{position:relative;flex:none;align-self:center;display:flex;align-items:center;justify-content:center;font-size:4.6mm;letter-spacing:.3em;text-indent:.3em;white-space:nowrap}
.ps-front-text{position:relative}
.ps-room{flex:none;position:relative}
.ps-table{position:absolute;display:flex}
.ps-seat{position:relative;flex:1 1 0;min-width:0}
.ps-in{position:absolute;display:flex;align-items:center;justify-content:center;gap:0 .32em;white-space:nowrap}
.ps-left{justify-content:flex-start}
.ps-stack{flex-direction:column;flex-wrap:nowrap;align-items:center;justify-content:center;gap:.06em}
.ps-text{line-height:1.2}
.ps-wrap{white-space:normal;line-height:1.05;text-align:center}
.ps-left .ps-wrap{text-align:left}
.ps-no{color:#6b6b75;font-variant-numeric:tabular-nums;letter-spacing:0;line-height:1.2}
.ps-corner{position:absolute;z-index:1}
.ps-off{display:grid;place-items:center}
.ps-off svg{width:34%;height:46%;fill:none;stroke:var(--x,#a9a9b2);stroke-width:1.8;stroke-linecap:round}
.ps-roster{gap:2mm;align-items:flex-start}
.ps-list{flex:1 1 0;min-width:0;border:var(--ro,.25mm solid var(--rl));border-radius:var(--rr,0);overflow:hidden;background:var(--rb,#fff);color:var(--ri,inherit);font-weight:var(--rw,600)}
.ps-row{display:flex;line-height:1}
.ps-row+.ps-row{border-top:.2mm solid var(--rl)}
.ps-row:nth-child(odd){background:var(--ralt,transparent)}
.ps-row.ps-row-head{background:var(--rh);color:var(--rhi,inherit);font-weight:800}
.ps-id,.ps-who{display:flex;align-items:center;justify-content:center;min-width:0;white-space:nowrap}
.ps-id{flex:0 0 44%;letter-spacing:0;font-variant-numeric:tabular-nums;border-right:.2mm solid var(--rcol,var(--rl))}
.ps-who{flex:1}

.pd{box-sizing:border-box;width:min(1400px,calc(100vw - 32px));max-width:none;height:min(880px,calc(100vh - 32px));max-height:none;padding:0;border:1px solid var(--line);border-radius:12px;overflow:hidden;
background:var(--surface);color:var(--ink);box-shadow:0 16px 48px rgb(0 0 0 / .22);font-size:14px;line-height:1.4;text-align:left}
.pd::backdrop{background:rgb(0 0 0 / .4)}
.pd *{box-sizing:border-box}
.pd [hidden]{display:none!important}
.pd-in{display:grid;grid-template-columns:minmax(0,1fr) 372px;height:100%}
.pd-preview{display:flex;flex-direction:column;gap:18px;min-height:0;overflow:auto;padding:24px;background:var(--surface-toned,var(--paper));outline:none}
.pd-preview .pd-frame{width:100%;max-width:calc((min(880px,100vh - 32px) - 76px) * 1.4143);margin:auto;flex:none;box-shadow:0 1px 3px rgb(0 0 0 / .16),0 10px 30px -12px rgb(0 0 0 / .3)}
.pd-frame{position:relative;aspect-ratio:297/210;overflow:hidden;background:#fff}
.pd-frame .ps{position:absolute;top:0;left:0;transform-origin:0 0}
.pd-side{display:flex;flex-direction:column;min-height:0;border-left:1px solid var(--line)}
.pd h2{margin:0;padding:18px 18px 4px;font-size:18px;font-weight:700;letter-spacing:-.02em;line-height:1.3}
.pd-options{flex:1;display:flex;flex-direction:column;gap:16px;min-height:0;overflow-y:auto;padding:12px 18px 16px;scrollbar-width:thin}
.pd-label{margin-bottom:7px;color:var(--ink-soft);font-size:13px;font-weight:650}
.pd-designs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.pd-design{display:block;padding:4px 4px 5px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink-soft);font:inherit;font-size:12.5px;font-weight:620;text-align:center;cursor:pointer}
.pd-design .pd-frame{margin-bottom:4px;border-radius:4px;pointer-events:none}
.pd-design:hover{color:var(--ink);border-color:var(--ink-faint)}
.pd-design[aria-pressed=true]{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);color:var(--ink);font-weight:700}
.pd-seg{display:flex;gap:2px;padding:3px;border-radius:8px;background:var(--surface-toned)}
.pd-seg button{flex:1;min-height:32px;padding:0 6px;border:0;border-radius:6px;background:transparent;color:var(--ink-soft);font:inherit;font-size:13px;font-weight:600;white-space:nowrap;cursor:pointer}
.pd-seg button:hover:not(:disabled){color:var(--ink)}
.pd-seg button[aria-pressed=true]{background:var(--thumb,var(--surface));color:var(--ink);font-weight:680;box-shadow:0 1px 2px rgb(0 0 0 / .1)}
.pd-seg button:disabled{opacity:.45;cursor:default}
.pd-ink{align-self:center;margin:-6px 0 0}
.pd-prefix{display:flex;align-items:center;gap:8px;margin-top:9px;font-size:13px;font-weight:600}
.pd-prefix input{width:58px;min-height:32px;padding:0 8px;border:1px solid var(--line);border-radius:6px;background:var(--paper,var(--surface));color:var(--ink);font:inherit;text-align:center}
.pd-hint{color:var(--ink-soft);font-weight:500}
.pd-note{margin-top:7px;color:var(--ink-soft);font-size:12.5px}
.pd-link{padding:0;border:0;background:none;color:var(--link);font:inherit;font-weight:680;text-decoration:underline;text-underline-offset:.2em;cursor:pointer}
.pd-check{display:flex;align-items:center;gap:8px;font-weight:600;cursor:pointer}
.pd-check input{width:17px;height:17px;margin:0;accent-color:var(--action,var(--ink))}
.pd-foot{display:flex;gap:8px;padding:12px 18px 16px;border-top:1px solid var(--line)}
.pd-btn{min-height:40px;padding:0 18px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);font:inherit;font-weight:650;cursor:pointer}
.pd-btn:hover{background:var(--surface-toned)}
.pd-main{flex:1;border-color:var(--action,var(--ink));background:var(--action,var(--ink));color:var(--on-action,var(--surface))}
.pd-main:hover{background:var(--action,var(--ink));opacity:.88}
.pd :focus-visible{outline:2px solid var(--focus,currentColor);outline-offset:2px}
@media (max-width:760px){
.pd-in{display:flex;flex-direction:column;overflow-y:auto}
.pd-preview{flex:none;padding:14px;overflow:visible}
.pd-side{flex:none;border-left:0;border-top:1px solid var(--line)}
.pd-options{overflow:visible}
.pd-foot{position:sticky;bottom:0;background:var(--surface)}
}

@media print{
@page{size:A4 landscape;margin:0}
html,body{height:auto!important;min-height:0!important;margin:0!important;padding:0!important;overflow:visible!important;background:#fff!important}
body>:not(.ps-root){display:none!important}
.ps-root{display:block}
.ps-root .ps{height:${page.h - 0.4}mm;break-inside:avoid;break-after:page}
.ps-root .ps:last-child{break-after:auto}
}
`
