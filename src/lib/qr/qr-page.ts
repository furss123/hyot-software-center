// QR코드 만들기 화면 동작 (웹·앱 공통). 저장하는 방법만 QrHost로 받는다.
import { checkQr, type Check } from './qr-check.ts'
import type { QrCopy } from './qr-copy.ts'
import {
  cardEntry, colorOf, contactKeys, defaultName, defaultNumbers, emptyFields, fileName, isBars, kinds, levels, listText, makeQr, numberEntries,
  parseContacts, parseRows, payload, rowsOf, uniqueNames,
  type BulkKind, type Code, type Contact, type Entry, type Fields, type Kind, type Level, type Make, type MapApp, type Numbers, type Parsed, type Payload, type Problem,
  type Qr, type Row, type Rows,
} from './qr-core.ts'
import {
  barColorProblem, canvasMeasure, cleanStyle, colorProblem, defaultStyle, drawCanvas, layout, samples, toSvg,
  type ColorProblem, type EyeShape, type Frame, type Gradient, type Layout, type Logo, type ModuleShape, type Sample, type Style,
} from './qr-draw.ts'
import { sizes } from './qr-markup.ts'
import { startPrint } from './qr-print.ts'
import { barTypes, makeBars, type BarType } from './qr-bars.ts'
import { startRead, type Hit, type ReadFile } from './qr-read.ts'
import { readSheets, sheetFile, type Sheet } from './qr-sheet.ts'
import { lists, most, newId, type Design, type Look, type Recent, type SavedLogo } from './qr-store.ts'
import { makeXlsx } from './qr-xlsx.ts'

export type QrHost = {
  /** 파일 하나 저장. 저장한 곳(이름)을 돌려주고, 취소하면 null */
  save(name: string, blob: Blob): Promise<string | null>
  /** 여러 파일 저장. make(i)는 차례로 부른다. */
  saveMany(names: string[], make: (i: number) => Promise<Blob>, progress: (done: number) => void): Promise<string | null>
  /** 링크를 새 창(앱은 기본 브라우저)으로 연다. */
  open(url: string): void
  /** '이 기기에 기억하기'의 처음 값. 여럿이 쓰는 컴퓨터일 수 있는 웹은 꺼 둔다. */
  remember: boolean
  /** 화면에서 고른 곳의 그림(앱에서만). 그만두면 null */
  screen?(): Promise<Blob | null>
}
type Format = 'png' | 'jpg' | 'svg'
type Item = { /** 파일 이름 */ name: string; /** 적힌 그대로의 이름 */ label: string; caption: string; qr: Code; drawn: Layout }
type Mark = Omit<Logo, 'scale'>
type Edited = { bulk: BulkKind; text: string; all: Entry[] } | null
type Settings = { style: Style; logoScale: number; level: Level; format: Format; size: number; names: boolean; remember: boolean }

const settingsKey = 'qr-settings'
const logoScales = [0.18, 0.22, 0.26]

function loadSettings(remember: boolean): Settings {
  const out: Settings = { style: { ...defaultStyle }, logoScale: 0.22, level: 'auto', format: 'png', size: 1200, names: true, remember }
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey) ?? '{}')
    out.style = cleanStyle(saved.style)
    if (typeof saved.remember === 'boolean') out.remember = saved.remember
    if (logoScales.includes(saved.logoScale)) out.logoScale = saved.logoScale
    if (levels.includes(saved.level)) out.level = saved.level
    if (['png', 'jpg', 'svg'].includes(saved.format)) out.format = saved.format
    if (sizes.includes(saved.size)) out.size = saved.size
    out.names = saved.names !== false
  } catch {}
  return out
}

/** 그림 파일 → 로고. 너무 크면 600px로 줄여 SVG에도 가볍게 들어가게 한다. */
async function readLogo(file: Blob, most = 600): Promise<Omit<Logo, 'scale'>> {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    // 크기가 적혀 있지 않은 SVG는 0으로 나오는 브라우저가 있다.
    const w = image.naturalWidth || 600
    const h = image.naturalHeight || 600
    const fit = Math.min(1, most / Math.max(w, h))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(w * fit))
    canvas.height = Math.max(1, Math.round(h * fit))
    const c = canvas.getContext('2d')!
    c.imageSmoothingQuality = 'high'
    c.drawImage(image, 0, 0, canvas.width, canvas.height)
    return { image: canvas, url: canvas.toDataURL('image/png'), width: canvas.width, height: canvas.height }
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** 저장한 로고(글로 적은 그림) → 그릴 수 있는 로고 */
async function loadLogo(saved: SavedLogo | null): Promise<Omit<Logo, 'scale'> | null> {
  if (!saved) return null
  const image = new Image()
  image.src = saved.url
  await image.decode()
  return { image, url: saved.url, width: saved.width, height: saved.height }
}
const icon = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>'

const pause = () => new Promise<void>((resolve) => setTimeout(resolve))

export function startQr(root: HTMLElement, copy: QrCopy, host: QrHost) {
  const $ = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
  const $$ = <T extends Element = HTMLElement>(selector: string) => [...root.querySelectorAll<T>(selector)]
  const canvas = $<HTMLCanvasElement>('[data-canvas]')
  const status = $('[data-status]')
  const notes = $('[data-notes]')
  const grid = $('[data-grid]')
  const report = $('[data-report]')
  const list = $<HTMLTextAreaElement>('[data-list]')
  const contacts = $<HTMLTextAreaElement>('[data-contacts]')
  const problemText = $('[data-problem]')
  const saveButton = $<HTMLButtonElement>('[data-save]')
  const copyButton = $<HTMLButtonElement>('[data-copy]')
  const printButton = $<HTMLButtonElement>('[data-print]')
  const excelButton = $<HTMLButtonElement>('[data-excel]')
  const logoFile = $<HTMLInputElement>('[data-logo-file]')
  const measure = canvasMeasure()

  const settings = loadSettings(host.remember)
  let logo: Omit<Logo, 'scale'> | null = null
  let mode: 'one' | 'many' | 'read' = 'one'
  let kind: Kind = 'link'
  let bulk: BulkKind = 'list'
  let caption = ''
  /** 여러 개에서 만들 코드. 연락처는 늘 QR */
  let make: Make = 'qr'
  const makeNow = (): Make => (mode === 'one' ? (kind === 'barcode' ? fields.barcode.type : 'qr') : bulk === 'contacts' ? 'qr' : make)
  /** 이름(없으면 내용)마다 넣은 로고. 이름이 같은 줄에는 함께 들어간다. */
  let logos = new Map<string, Mark>()
  const keyOf = (e: Pick<Entry, 'name' | 'value'>) => (e.name || e.value).normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase()
  const fields: Fields = emptyFields()
  let numbers = defaultNumbers()
  /** 번호표에서 하나씩 고치거나 뺀 것(null). 번호를 바꾸면 비운다. */
  let edits = new Map<number, Entry | null>()
  /** 하나씩 고친 목록: 글을 다시 나누다가 달라지지 않게 나눈 결과를 그대로 쓴다. */
  let edited: Edited = null
  /** 지금 목록의 모든 줄 */
  let entries: Entry[] = []
  /** 지금 저장·인쇄할 수 있는 것 */
  let items: Item[] = []
  let ready = false
  let busy = false
  /** 그리는 중에 내용이 바뀌면 앞의 작업을 그만둔다. */
  let turn = 0

  /** 소개 화면(fill)에서는 고른 모양을 저장하지 않는다. */
  let saving = true
  const keep = () => {
    if (!saving) return
    try {
      localStorage.setItem(settingsKey, JSON.stringify(settings))
    } catch {}
  }

  // ───── 만들기 ─────

  // 색이나 모양만 바꿀 때 칸 배열을 다시 계산하지 않는다.
  let cache = new Map<string, Code | Problem>()
  const codeOf = (text: string, marked = Boolean(logo)): Code | Problem => {
    const type = makeNow()
    const key = `${type}|${settings.level}|${marked ? 1 : 0}|${text}`
    let got = cache.get(key)
    if (!got) {
      if (cache.size > 4000) cache = new Map()
      cache.set(key, (got = type === 'qr' ? makeQr(text, settings.level, marked) : makeBars(text, type)))
    }
    return got
  }
  const draw = (qr: Code, words: string, style = settings.style, mark = logo) =>
    layout(qr, { ...style, frameText: style.frameText || copy.frameDefault }, mark && { ...mark, scale: settings.logoScale }, words, measure)
  /** 표의 '색' 칸에 적힌 색이 있으면 그 줄은 그 색 하나로 만든다. */
  const styleOf = (entry: Entry): Style => {
    const dark = colorOf(entry.color)
    return dark ? { ...settings.style, dark, dark2: null, eye: null, frameColor: null } : settings.style
  }
  const markOf = (entry: Entry) => logos.get(keyOf(entry)) ?? logo

  function setStatus(tone: '' | 'busy' | Check, text = '') {
    status.dataset.tone = tone
    if (status.textContent !== text) status.textContent = text
  }
  function setNotes(lines: (string | false | null | undefined)[], info: string | false = false) {
    notes.replaceChildren(
      ...lines.filter((l): l is string => Boolean(l)).map((text) => {
        const li = document.createElement('li')
        li.textContent = text
        return li
      }),
    )
    if (info) {
      const li = document.createElement('li')
      li.textContent = info
      li.dataset.tone = 'info'
      notes.append(li)
    }
  }
  function updateButtons() {
    const can = ready && items.length > 0 && !busy
    saveButton.disabled = copyButton.disabled = printButton.disabled = excelButton.disabled = !can
  }
  const colorProblemOf = (style: Style) => (makeNow() === 'qr' ? colorProblem(style) : barColorProblem(style))
  const colorNote = () => {
    const problem = colorProblemOf(settings.style)
    return problem && copy.colors[problem]
  }

  let problemTimer = 0
  /** 입력하는 도중에는 틀렸다고 하지 않고, 잠시 멈추면 알린다. */
  function showProblem(problem?: Problem) {
    clearTimeout(problemTimer)
    const text = problem ? copy.problems[problem] : ''
    if (!text || !problemText.hidden) {
      problemText.hidden = !text
      problemText.textContent = text
    } else {
      problemTimer = window.setTimeout(() => {
        problemText.hidden = false
        problemText.textContent = text
      }, 700)
    }
  }

  function renderOne() {
    const now = ++turn
    const made: Payload = payload(kind, fields[kind])
    const qr = made.text ? codeOf(made.text) : undefined
    const problem = made.problem ?? (typeof qr === 'string' ? qr : undefined)
    showProblem(problem)
    const has = typeof qr === 'object'
    canvas.hidden = !has
    $('[data-empty]').hidden = has
    $('[data-empty-text]').textContent = copy.waiting
    $('[data-contents-box]').hidden = !has
    items = []
    ready = has
    if (!has) {
      setStatus('')
      setNotes([])
      updateButtons()
      return
    }
    const item: Item = { name: defaultName(kind, fields[kind]), label: caption, caption, qr, drawn: draw(qr, caption) }
    items = [item]
    drawCanvas(canvas, item.drawn, 720)
    $('[data-contents]').textContent = made.text
    setNotes([colorNote(), made.note && copy.notes[made.note], qr.version >= 20 && copy.dense])
    setStatus('busy', copy.checking)
    updateButtons()
    window.setTimeout(async () => {
      if (now !== turn) return
      const result = await checkQr(qr, item.drawn).catch((): Check => 'unknown')
      if (now === turn) setStatus(result, copy[result])
    }, 200)
  }

  function rowsNow(): Rows {
    if (bulk === 'numbers') {
      // 뺀 자리는 건너뛰고, 고친 자리는 고친 것으로
      const made = numberEntries(numbers).map((entry, i) => ({ entry: edits.has(i) ? edits.get(i)! : entry, i })).filter((x) => x.entry)
      numberAt = made.map((x) => x.i)
      return rowsOf(made.map((x) => x.entry), false, make)
    }
    const text = (bulk === 'list' ? list : contacts).value
    if (edited?.bulk === bulk && edited.text === text) return rowsOf(edited.all, false, makeNow())
    return bulk === 'list' ? parseRows(text, make) : parseContacts(text)
  }
  /** 보이는 번호표의 원래 순서 */
  let numberAt: number[] = []
  const nameOf = (row: Row, i: number, count: number) => fileName(row.name, `QR ${String(i + 1).padStart(Math.max(2, String(count).length), '0')}`)

  /** 미리보기 그림은 보이는 칸만 그린다(1,000개를 모두 그려 두면 메모리를 200MB쯤 쓴다). */
  let views = new Map<Element, { index: number; paint(on: boolean): void }>()
  let inView = new Set<number>()
  const watcher = new IntersectionObserver((seen) => {
    for (const { target, isIntersecting } of seen) {
      const card = views.get(target)
      if (!card) continue
      if (isIntersecting) inView.add(card.index)
      else inView.delete(card.index)
      card.paint(isIntersecting)
    }
  }, { root: grid, rootMargin: '300px 0px' })

  async function renderMany() {
    const now = ++turn
    const parsed = rowsNow()
    entries = parsed.all
    const count = parsed.rows.length
    const empty = $('[data-empty]')
    empty.hidden = count > 0
    $('[data-empty-text]').textContent = copy.bulk.empty
    grid.hidden = !count
    items = []
    ready = false
    updateButtons()
    if (!count) {
      showRows = []
      views = new Map()
      watcher.disconnect()
      grid.replaceChildren()
      setStatus('')
      setNotes([])
      $('[data-count]').textContent = ''
      filter()
      return
    }
    setStatus('busy', copy.checking)
    const cards = parsed.rows.map((row, i) => {
      const li = document.createElement('li')
      const open = document.createElement('button')
      open.type = 'button'
      open.setAttribute('aria-label', copy.bulk.edit(row.name || String(i + 1)))
      open.addEventListener('click', () => editItem(i, row))
      const view = document.createElement('canvas')
      view.setAttribute('aria-hidden', 'true')
      const name = document.createElement('b')
      name.textContent = row.name || String(i + 1)
      const text = document.createElement('small')
      text.textContent = row.card ? row.value : row.text || row.value
      text.title = row.text || row.value
      open.append(view, name, text)
      li.append(open)
      return { li, view, text }
    })
    // 다시 그리는 동안 목록이 줄어들어 화면이 튀지 않도록 한 번에 바꾼다.
    const top = grid.scrollTop
    const built: { item: Item; li: HTMLElement }[] = []
    const nextViews: typeof views = new Map()
    const rows: typeof showRows = []
    const colors = new Set<ColorProblem>()
    let strange = 0
    let bad = 0
    let last = performance.now()
    for (const [i, row] of parsed.rows.entries()) {
      const { li, view, text } = cards[i]
      const mark = markOf(row)
      const code = row.problem ?? codeOf(row.text, Boolean(mark))
      if (row.color && !colorOf(row.color)) strange++
      let item: Item | null = null
      if (typeof code === 'string') {
        bad++
        li.dataset.state = 'error'
        text.textContent = copy.problems[code]
        view.remove()
      } else {
        const words = settings.names ? row.name : ''
        const style = styleOf(row)
        const problem = colorProblemOf(style)
        if (problem) colors.add(problem)
        const drawn = draw(code, words, style, mark)
        item = { name: nameOf(row, i, count), label: row.name || String(i + 1), caption: words, qr: code, drawn }
        view.style.aspectRatio = `${drawn.width} / ${drawn.height}`
        let painted = false
        const paint = (on: boolean) => {
          if (on === painted) return
          painted = on
          if (on) drawCanvas(view, drawn, 220, false, 1)
          else view.width = view.height = 1
        }
        nextViews.set(li, { index: i, paint })
        // 색만 바꿀 때 보이던 칸이 깜빡이지 않게 미리 그린다.
        if (inView.has(i) || i < 12) paint(true)
        built.push({ item, li })
      }
      rows.push({ row, item })
      if (performance.now() - last > 30) {
        await pause()
        if (now !== turn) return
        last = performance.now()
      }
    }
    watcher.disconnect()
    inView = new Set()
    views = nextViews
    grid.replaceChildren(...cards.map((c) => c.li))
    showRows = rows
    showLogos()
    filter()
    for (const li of views.keys()) watcher.observe(li)
    grid.scrollTop = top
    if (focusAt >= 0) {
      const left = [...grid.children].filter((li) => !(li as HTMLElement).hidden)
      ;(left.find((li) => [...grid.children].indexOf(li) >= focusAt) ?? left[left.length - 1])?.querySelector('button')?.focus()
    }
    focusAt = -1
    const names = uniqueNames(built.map((b) => b.item.name))
    built.forEach((b, i) => (b.item.name = names[i]))
    items = built.map((b) => b.item)
    ready = true
    $('[data-count]').textContent = copy.bulk.count(items.length)
    setNotes([
      ...[...colors].map((c) => copy.colors[c]), bad > 0 && copy.bulk.bad(bad), strange > 0 && copy.bulk.badColor(strange), parsed.cut > 0 && copy.bulk.cut(parsed.cut),
    ], parsed.header && copy.bulk.header)
    updateButtons()

    let unread = 0
    for (const [i, { item, li }] of built.entries()) {
      if (busy) await idle()
      if (now !== turn) return
      setStatus('busy', copy.bulk.checking(i, built.length))
      const result = await checkQr(item.qr, item.drawn).catch((): Check => 'unknown')
      if (now !== turn) return
      if (result !== 'ok') {
        unread++
        li.dataset.state = 'bad'
        filter()
      }
      await pause()
    }
    if (now !== turn) return
    if (!built.length) setStatus('')
    else if (unread) setStatus('bad', copy.bulk.unread(unread))
    else setStatus('ok', copy.bulk.checked(built.length))
  }
  /** 지금 보이는 줄과 만든 것(만들 수 없는 줄은 null). 엑셀 저장에 쓴다. */
  let showRows: { row: Row; item: Item | null }[] = []

  // ───── 목록에서 찾기, 되돌리기 ─────

  const findInput = $<HTMLInputElement>('[data-find]')
  const onlyInput = $<HTMLInputElement>('[data-only]')
  const plainWords = (s: string) => s.normalize('NFC').toLowerCase().replace(/\s+/g, '')
  /** 찾는 글과 '문제 있는 것만'에 맞는 칸만 보인다. 저장·인쇄에는 영향이 없다. */
  function filter() {
    const cells = [...grid.children] as HTMLElement[]
    const wrong = cells.filter((li) => li.dataset.state).length
    const canFind = showRows.length > 8 || Boolean(findInput.value)
    findInput.hidden = !canFind
    $('[data-only-box]').hidden = !wrong
    $('[data-only-text]').textContent = copy.bulk.onlyBad(wrong)
    if (!wrong) onlyInput.checked = false
    $('[data-undo]').hidden = !past.length
    $('[data-find-box]').hidden = mode !== 'many' || !(canFind || wrong || past.length)
    const words = plainWords(findInput.value)
    let shown = 0
    cells.forEach((li, i) => {
      const row = showRows[i]?.row
      const hit = !row || !words || [row.name || String(i + 1), row.value, row.text, ...(row.card ? Object.values(row.card) : [])].some((s) => plainWords(s).includes(words))
      li.hidden = !hit || (onlyInput.checked && !li.dataset.state)
      if (!li.hidden) shown++
    })
    $('[data-nothing]').hidden = mode !== 'many' || !cells.length || shown > 0
  }
  findInput.addEventListener('input', filter)
  onlyInput.addEventListener('change', filter)

  type Past = { bulk: BulkKind; make: Make; list: string; contacts: string; edited: Edited; edits: typeof edits; logos: typeof logos }
  let past: Past[] = []
  /** 목록을 바꾸기 전에 부른다. */
  const remember = () => {
    past.push({ bulk, make, list: list.value, contacts: contacts.value, edited, edits: new Map(edits), logos: new Map(logos) })
    if (past.length > 100) past.shift()
  }
  const forget = () => {
    past = []
  }
  function undo() {
    const back = past.pop()
    if (!back || busy) return
    ;({ bulk, make, edited, edits, logos } = back)
    list.value = back.list
    contacts.value = back.contacts
    showLogos()
    changed()
    say(copy.bulk.undone)
    if (!past.length) grid.querySelector('button')?.focus()
  }
  $('[data-undo]').addEventListener('click', undo)
  document.addEventListener('keydown', (event) => {
    if (!event.ctrlKey && !event.metaKey) return
    if (event.altKey || event.shiftKey || event.key.toLowerCase() !== 'z' || mode !== 'many' || !past.length) return
    // 글을 쓰는 칸에서는 그 칸의 되돌리기를 쓴다.
    if ((event.target as HTMLElement).closest?.('input, textarea, select') || document.querySelector('dialog[open]')) return
    event.preventDefault()
    undo()
  })
  /** 저장이 끝날 때까지 읽기 확인을 쉰다. */
  const idle = async () => {
    while (busy) await new Promise((resolve) => setTimeout(resolve, 100))
  }

  const render = () => {
    report.textContent = ''
    delete report.dataset.tone
    if (mode === 'one') renderOne()
    else if (mode === 'many') void renderMany()
    else {
      turn++
      items = []
      ready = false
      updateButtons()
    }
  }
  let timer = 0
  const later = (ms: number) => {
    clearTimeout(timer)
    // 기다리는 동안 앞의 것이 저장되지 않게 한다.
    turn++
    ready = false
    updateButtons()
    timer = window.setTimeout(render, ms)
  }

  // ───── 여러 개 가운데 하나 고치기 ─────

  const itemDialog = $<HTMLDialogElement>('[data-item-dialog]')
  const itemInput = (name: string) => $<HTMLInputElement>(`[data-item="${name}"]`)
  /** 고친 뒤 초점을 돌려줄 칸 */
  let focusAt = -1
  let editing = 0
  let editCard = false
  let preview: Item | null = null
  const ownColor = $<HTMLInputElement>('[data-own-color]')
  const ownColorValue = $<HTMLInputElement>('[data-own-color-value]')
  /** 이 줄에만 넣을 로고 */
  let ownLogo: Mark | null = null
  /** 표에 적혀 있던 색 글(그대로 두면 '빨강'처럼 적힌 대로 남긴다) */
  let colorWas = ''

  const editedRow = (): Row => {
    const entry: Entry = editCard
      ? cardEntry(Object.fromEntries(contactKeys.map((k) => [k, itemInput(`${k}-card`).value.trim()])) as Contact)
      : { name: itemInput('name').value.replace(/\s+/g, ' ').trim(), value: itemInput('value').value.trim() }
    const color = !ownColor.checked ? '' : colorOf(colorWas) === ownColorValue.value ? colorWas : ownColorValue.value
    return rowsOf([color ? { ...entry, color } : entry], false, makeNow()).rows[0]
  }
  function showItem() {
    const row = editedRow()
    const mark = ownLogo ?? logo
    const qr = row.problem ?? codeOf(row.text, Boolean(mark))
    $('[data-own-color-box]').hidden = !ownColor.checked
    $('[data-own-logo-row]').hidden = makeNow() !== 'qr'
    const image = $<HTMLImageElement>('[data-own-logo-image]')
    image.hidden = $('[data-own-logo-remove]').hidden = !ownLogo
    if (ownLogo) image.src = ownLogo.url
    else image.removeAttribute('src')
    const view = $<HTMLCanvasElement>('[data-item-canvas]')
    const message = $('[data-item-message]')
    view.hidden = typeof qr === 'string'
    message.textContent = typeof qr === 'string' ? copy.problems[qr] : ''
    preview = typeof qr === 'string' ? null : { name: nameOf(row, editing, items.length), label: row.name, caption: '', qr, drawn: draw(qr, settings.names ? row.name : '', styleOf(row), mark) }
    if (preview) drawCanvas(view, preview.drawn, 560)
    $<HTMLButtonElement>('[data-item-save]').disabled = !preview
  }
  function editItem(index: number, row: Row) {
    if (!ready || busy || document.querySelector('dialog[open]')) return
    editing = index
    editCard = Boolean(row.card)
    for (const el of $$('[data-item-fields]')) el.hidden = (el.dataset.itemFields === 'card') !== editCard
    if (row.card) for (const k of contactKeys) itemInput(`${k}-card`).value = row.card[k]
    else [itemInput('name').value, itemInput('value').value] = [row.name, row.value]
    colorWas = row.color ?? ''
    ownColor.checked = Boolean(colorOf(colorWas))
    ownColorValue.value = colorOf(colorWas) ?? '#1d4ed8'
    ownLogo = logos.get(keyOf(row)) ?? null
    showItem()
    itemDialog.showModal()
    itemInput(editCard ? 'name-card' : 'name').focus()
  }
  /** next가 없으면 뺀다. */
  function putItem(next: Entry | null) {
    remember()
    if (next) {
      const was = keyOf(showRows[editing].row)
      const key = keyOf(next)
      // 이름을 바꾸면 로고도 따라간다. 같은 이름이 또 있으면 그쪽 것은 남긴다.
      if (was !== key && showRows.filter(({ row }) => keyOf(row) === was).length < 2) logos.delete(was)
      if (ownLogo) logos.set(key, ownLogo)
      else logos.delete(key)
      showLogos()
    }
    if (bulk === 'numbers') edits.set(numberAt[editing], next)
    else {
      const all = [...entries]
      if (next) all[editing] = next
      else all.splice(editing, 1)
      const area = bulk === 'list' ? list : contacts
      area.value = all.length ? listText(all, copy.contact, copy.bulk.titles) : ''
      edited = { bulk, text: area.value, all }
    }
    focusAt = editing
    itemDialog.close()
    render()
  }
  for (const el of [...$$<HTMLInputElement>('[data-item]'), ownColor, ownColorValue]) el.addEventListener('input', showItem)
  const ownLogoFile = $<HTMLInputElement>('[data-own-logo-file]')
  $('[data-own-logo-add]').addEventListener('click', () => ownLogoFile.click())
  ownLogoFile.addEventListener('change', async () => {
    const file = ownLogoFile.files?.[0]
    ownLogoFile.value = ''
    if (!file) return
    const got = await readLogo(file, 300).catch(() => null)
    if (got) ownLogo = got
    showItem()
    if (!got) $('[data-item-message]').textContent = copy.logoError
  })
  $('[data-own-logo-remove]').addEventListener('click', () => {
    ownLogo = null
    showItem()
    $('[data-own-logo-add]').focus()
  })
  $('[data-item-form]').addEventListener('submit', (event) => {
    event.preventDefault()
    const { name, value, card, color } = editedRow()
    putItem({ name, value, ...(card ? { card } : {}), ...(color ? { color } : {}) })
  })
  $('[data-item-remove]').addEventListener('click', () => putItem(null))
  $('[data-item-close]').addEventListener('click', () => itemDialog.close())
  $('[data-item-save]').addEventListener('click', () => {
    const item = preview
    itemDialog.close()
    if (item) void run(async () => {
      const where = await host.save(`${item.name}.${settings.format}`, await fileOf(item, settings.format))
      if (where) say(copy.saved(where))
    }, copy.saveError, true)
  })
  let itemDown = false
  itemDialog.addEventListener('pointerdown', (event) => (itemDown = event.target === itemDialog))
  itemDialog.addEventListener('click', (event) => {
    if (itemDown && event.target === itemDialog) itemDialog.close()
  })

  // ───── 입력 ─────

  const sync = () => {
    root.dataset.mode = mode
    for (const el of $$('[data-make]')) el.hidden = mode === 'read'
    $('[data-read]').hidden = mode !== 'read'
    for (const el of $$('[data-bulk]')) el.hidden = el.dataset.bulk !== bulk
    $('[data-bulk-text]').hidden = bulk === 'numbers'
    $('[data-make-box]').hidden = bulk === 'contacts'
    $<HTMLSelectElement>('[data-make-kind]').value = make
    if (mode !== 'read') reading.leave()
    if (sheets.length < 2 || bulk === 'numbers') $('[data-sheet-box]').hidden = true
    else $('[data-sheet-box]').hidden = false
    for (const el of $$('[data-event-time]')) el.hidden = fields.event.allDay
    for (const el of $$('[data-one]')) el.hidden = mode !== 'one'
    for (const el of $$('[data-many]')) el.hidden = mode !== 'many'
    for (const el of $$('[data-kind]')) el.hidden = el.dataset.kind !== kind
    $('[data-wifi-password]').hidden = fields.wifi.security === 'nopass'
    $('[data-bar-hint]').textContent = copy.barcode.hints[fields.barcode.type]
    $('[data-sms]').hidden = fields.phone.action !== 'sms'
    $('[data-count]').hidden = grid.hidden = mode !== 'many'
    copyButton.hidden = mode !== 'one' || !canCopy
    excelButton.hidden = mode !== 'many'
    if (mode !== 'many') $('[data-find-box]').hidden = $('[data-nothing]').hidden = true
    if (mode === 'many') {
      canvas.hidden = true
      $('[data-contents-box]').hidden = true
    }
    saveButton.textContent = mode === 'one' ? copy.save : copy.saveAll
    const s = settings.style
    $<HTMLInputElement>('[data-dark]').value = s.dark
    $<HTMLInputElement>('[data-light]').value = s.light
    $<HTMLInputElement>('[data-light]').disabled = s.transparent
    $<HTMLInputElement>('[data-transparent]').checked = s.transparent
    $<HTMLInputElement>('[data-eye]').value = s.eye ?? s.dark
    $<HTMLInputElement>('[data-eye-same]').checked = !s.eye
    $('[data-eye-box]').hidden = !s.eye
    for (const b of $$<HTMLButtonElement>('[data-preset]')) b.setAttribute('aria-pressed', String(b.dataset.preset === s.dark && !s.dark2))
    $<HTMLInputElement>('[data-gradient]').checked = Boolean(s.dark2)
    $('[data-gradient-box]').hidden = !s.dark2
    if (s.dark2) $<HTMLInputElement>('[data-dark2]').value = s.dark2
    $<HTMLSelectElement>('[data-gradient-way]').value = s.gradient
    $('[data-frame-box]').hidden = s.frame === 'none'
    const frameText = $<HTMLInputElement>('[data-frame-text]')
    frameText.hidden = s.frame === 'line'
    if (frameText.value !== s.frameText) frameText.value = s.frameText
    $<HTMLInputElement>('[data-frame-color]').value = s.frameColor ?? s.dark
    for (const b of $$<HTMLButtonElement>('[data-sample]')) b.setAttribute('aria-pressed', String(sameLook(sampleStyle(b.dataset.sample as Sample), s)))
    const pick = (name: string, value: string) => $$<HTMLInputElement>(`input[name="${name}"]`).forEach((r) => (r.checked = r.value === value))
    pick('mode', mode)
    pick('kind', kind)
    pick('action', fields.phone.action)
    pick('app', fields.place.app)
    pick('bulk', bulk)
    pick('frame', s.frame)
    pick('shape', s.shape)
    pick('eyeShape', s.eyeShape)
    pick('margin', String(s.margin))
    pick('logoSize', String(settings.logoScale))
    $<HTMLSelectElement>('[data-level]').value = settings.level
    $<HTMLSelectElement>('[data-level]').disabled = Boolean(logo)
    $('[data-level-logo]').hidden = !logo
    $<HTMLInputElement>('[data-names]').checked = settings.names
    $<HTMLInputElement>('[data-remember]').checked = settings.remember
    $<HTMLSelectElement>('[data-format]').value = settings.format
    $<HTMLSelectElement>('[data-size]').value = String(settings.size)
    $('[data-size-box]').hidden = settings.format === 'svg'
    const image = $<HTMLImageElement>('[data-logo-image]')
    image.hidden = !logo
    if (logo) image.src = logo.url
    else image.removeAttribute('src')
    $('[data-logo-remove]').hidden = !logo
    // 바코드에는 색과 아래 글자만 쓴다.
    const qr = makeNow() === 'qr'
    for (const el of $$('[data-qr-only]')) el.hidden = !qr
    $('[data-dark-label]').textContent = qr ? copy.dark : copy.darkBar
    $('[data-result-title]').textContent = qr ? copy.result : copy.resultBar
    $('[data-logo-size]').hidden = !qr || !(logo || (mode === 'many' && logos.size))
  }
  const changed = (ms = 0) => {
    keep()
    sync()
    if (ms) later(ms)
    else render()
  }

  for (const input of $$<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('[data-field]')) {
    const [group, name] = input.dataset.field!.split('.')
    input.addEventListener('input', () => {
      const value = input instanceof HTMLInputElement && input.type === 'checkbox' ? input.checked : input.value
      if (!name) caption = String(value)
      else (fields[group as Kind] as Record<string, unknown>)[name] = value
      sync()
      later(80)
    })
  }
  for (const area of [list, contacts]) area.addEventListener('input', () => {
    forget()
    later(250)
  })
  $<HTMLSelectElement>('[data-make-kind]').addEventListener('change', (event) => {
    make = (event.currentTarget as HTMLSelectElement).value as Make
    changed()
  })
  for (const el of $$<HTMLInputElement>('[data-number]'))
    el.addEventListener('input', () => {
      const name = el.dataset.number as keyof Numbers
      numbers = { ...numbers, [name]: name === 'digits' ? Number(el.value) : el.value }
      edits.clear()
      forget()
      later(200)
    })
  for (const radio of $$<HTMLInputElement>('input[type="radio"]')) {
    radio.addEventListener('change', () => {
      if (!radio.checked) return
      const v = radio.value
      switch (radio.name) {
        case 'mode': mode = v as 'one'; break
        case 'bulk': bulk = v as BulkKind; $('[data-sheet-status]').hidden = true; sheets = []; break
        case 'app': fields.place.app = v as MapApp; break
        case 'frame': settings.style.frame = v as Frame; break
        case 'kind': kind = v as Kind; problemText.hidden = true; break
        case 'action': fields.phone.action = v as 'call'; break
        case 'shape': settings.style.shape = v as ModuleShape; break
        case 'eyeShape': settings.style.eyeShape = v as EyeShape; break
        case 'margin': settings.style.margin = Number(v); break
        case 'logoSize': settings.logoScale = Number(v); break
      }
      changed()
    })
  }
  for (const b of $$<HTMLButtonElement>('[data-preset]'))
    b.addEventListener('click', () => {
      settings.style.dark = b.dataset.preset!
      settings.style.dark2 = null
      changed()
    })
  const on = <T extends HTMLInputElement | HTMLSelectElement>(selector: string, type: string, run: (el: T) => void, ms = 0) =>
    $<T>(selector).addEventListener(type, (event) => {
      run(event.currentTarget as T)
      changed(ms)
    })
  on<HTMLInputElement>('[data-dark]', 'input', (el) => (settings.style.dark = el.value), 60)
  on<HTMLInputElement>('[data-light]', 'input', (el) => (settings.style.light = el.value), 60)
  on<HTMLInputElement>('[data-gradient]', 'change', (el) => (settings.style.dark2 = el.checked ? $<HTMLInputElement>('[data-dark2]').value : null))
  on<HTMLInputElement>('[data-dark2]', 'input', (el) => (settings.style.dark2 = el.value), 60)
  on<HTMLSelectElement>('[data-gradient-way]', 'change', (el) => (settings.style.gradient = el.value as Gradient))
  on<HTMLInputElement>('[data-frame-text]', 'input', (el) => (settings.style.frameText = el.value), 80)
  on<HTMLInputElement>('[data-frame-color]', 'input', (el) => (settings.style.frameColor = el.value), 60)
  on<HTMLInputElement>('[data-eye]', 'input', (el) => (settings.style.eye = el.value), 60)
  on<HTMLInputElement>('[data-eye-same]', 'change', (el) => (settings.style.eye = el.checked ? null : settings.style.dark))
  on<HTMLInputElement>('[data-transparent]', 'change', (el) => (settings.style.transparent = el.checked))
  on<HTMLInputElement>('[data-names]', 'change', (el) => (settings.names = el.checked))
  on<HTMLSelectElement>('[data-level]', 'change', (el) => (settings.level = el.value as Level))
  // 파일 형식과 크기는 그림을 다시 그리지 않아도 된다.
  $<HTMLSelectElement>('[data-format]').addEventListener('change', (event) => {
    settings.format = (event.currentTarget as HTMLSelectElement).value as Format
    keep()
    sync()
  })
  $<HTMLSelectElement>('[data-size]').addEventListener('change', (event) => {
    settings.size = Number((event.currentTarget as HTMLSelectElement).value)
    keep()
  })
  $('[data-reset]').addEventListener('click', () => {
    settings.style = { ...defaultStyle }
    settings.level = 'auto'
    settings.logoScale = 0.22
    logo = null
    $('[data-logo-error]').hidden = true
    changed()
  })

  // ───── 로고 ─────

  async function setLogo(file: Blob) {
    const error = $('[data-logo-error]')
    error.hidden = true
    try {
      logo = await readLogo(file)
      changed()
    } catch {
      error.hidden = false
    }
  }
  $('[data-logo-add]').addEventListener('click', () => logoFile.click())
  logoFile.addEventListener('change', () => {
    const file = logoFile.files?.[0]
    logoFile.value = ''
    if (file) void setLogo(file)
  })
  $('[data-logo-remove]').addEventListener('click', () => {
    logo = null
    changed()
    $('[data-logo-add]').focus()
  })
  // ───── 줄마다 다른 로고 ─────

  const logosFile = $<HTMLInputElement>('[data-logos-file]')
  /** 넣지 못한 그림 이름 */
  let failed: string[] = []
  function showLogos() {
    const n = showRows.filter(({ row }) => logos.has(keyOf(row))).length
    const el = $('[data-logos-status]')
    el.textContent = [n && copy.bulk.logos(n), failed.length && copy.bulk.noLogo(failed.slice(0, 8).join(', ') + (failed.length > 8 ? ' …' : ''))].filter(Boolean).join('\n')
    el.hidden = !el.textContent
    el.dataset.tone = failed.length ? 'bad' : ''
    $('[data-logos-off]').hidden = !logos.size
  }
  /** 그림 파일 이름과 이름이 같은 줄에 넣는다. */
  async function setLogos(files: File[]) {
    if (busy) return
    const names = new Map<string, string>()
    for (const { row } of showRows) {
      const key = keyOf(row)
      names.set(keyOf({ name: fileName(row.name || row.value), value: '' }), key)
      names.set(key, key)
    }
    failed = []
    const got: [string, Mark][] = []
    for (const file of files) {
      const key = names.get(keyOf({ name: file.name.replace(/\.[^.]*$/, ''), value: '' }))
      const mark = key === undefined ? null : await readLogo(file, 300).catch(() => null)
      if (mark) got.push([key!, mark])
      else failed.push(file.name)
    }
    if (got.length) {
      remember()
      for (const [key, mark] of got) logos.set(key, mark)
      changed()
    }
    showLogos()
  }
  $('[data-logos-add]').addEventListener('click', () => logosFile.click())
  logosFile.addEventListener('change', () => {
    const files = [...(logosFile.files ?? [])]
    logosFile.value = ''
    if (files.length) void setLogos(files)
  })
  $('[data-logos-off]').addEventListener('click', () => {
    remember()
    logos = new Map()
    failed = []
    showLogos()
    changed()
    $('[data-logos-add]').focus()
  })
  // ───── 견본과 저장한 모양 ─────

  function sampleStyle(name: Sample): Style {
    return { ...defaultStyle, ...(samples[name] as Partial<Style>) }
  }
  /** 테두리 글자와 여백은 견본에 들어 있지 않으므로 견주지 않는다. */
  function sameLook(a: Style, b: Style) {
    const plain = (s: Style) => JSON.stringify({ ...s, frameText: '', margin: 4, gradient: s.dark2 ? s.gradient : '' })
    return plain(a) === plain(b)
  }
  const sampleQr = makeQr('hyot.dev') as Qr
  const thumb = (view: HTMLCanvasElement, look: Style, mark: Omit<Logo, 'scale'> | null = null, scale = 0.22) => {
    const qr = mark ? (makeQr('hyot.dev', 'auto', true) as Qr) : sampleQr
    drawCanvas(view, layout(qr, { ...look, margin: 2, frameText: look.frameText || copy.frameDefault }, mark && { ...mark, scale }, '', measure), 132, false, 2)
  }
  for (const b of $$<HTMLButtonElement>('[data-sample]')) {
    const name = b.dataset.sample as Sample
    thumb(b.querySelector('canvas')!, sampleStyle(name))
    b.addEventListener('click', () => {
      const { margin, frameText } = settings.style
      settings.style = { ...sampleStyle(name), margin, frameText }
      changed()
    })
  }
  const lookNow = (): Look => ({
    style: { ...settings.style }, logoScale: settings.logoScale, logo: logo && { url: logo.url, width: logo.width, height: logo.height },
  })
  let looking = 0
  async function useLook(look: Look) {
    const now = ++looking
    const next = await loadLogo(look.logo).catch(() => null)
    if (now !== looking) return
    logo = next
    settings.style = cleanStyle(look.style)
    settings.logoScale = logoScales.includes(look.logoScale) ? look.logoScale : 0.22
    $('[data-logo-error]').hidden = true
    changed()
  }
  const designMessage = (text = '') => {
    $('[data-design-message]').textContent = text
    $('[data-design-message]').hidden = !text
  }
  const removeButton = (label: string, act: () => void) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'q-remove'
    b.setAttribute('aria-label', label)
    b.title = label
    b.innerHTML = icon
    b.addEventListener('click', act)
    return b
  }
  async function showDesigns(all: Design[]) {
    const marks = await Promise.all(all.map((d) => loadLogo(d.logo).catch(() => null)))
    const box = $('[data-designs]')
    box.hidden = $('[data-design-send]').hidden = !all.length
    box.replaceChildren(
      ...all.map((d, i) => {
        const wrap = document.createElement('div')
        const b = document.createElement('button')
        b.type = 'button'
        const view = document.createElement('canvas')
        view.setAttribute('aria-hidden', 'true')
        thumb(view, cleanStyle(d.style), marks[i], d.logoScale)
        const name = document.createElement('span')
        name.textContent = d.name
        b.title = d.name
        b.append(view, name)
        b.addEventListener('click', () => void useLook(d))
        const remove = removeButton(copy.designs.remove(d.name), async () => {
          await showDesigns(await lists('designs', (now) => now.filter((x) => x.id !== d.id)).catch(() => all))
          $('[data-design-add]').focus()
        })
        wrap.append(b, remove)
        return wrap
      }),
    )
  }
  const designForm = $<HTMLFormElement>('[data-design-form]')
  const designName = $<HTMLInputElement>('[data-design-name]')
  const openDesign = (open: boolean) => {
    designForm.hidden = !open
    $('[data-design-start]').hidden = open
    designMessage()
    if (open) {
      designName.value = ''
      designName.focus()
    } else $('[data-design-add]').focus()
  }
  $('[data-design-add]').addEventListener('click', () => openDesign(true))
  $('[data-design-cancel]').addEventListener('click', () => openDesign(false))
  designName.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') openDesign(false)
  })
  designForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    const look = lookNow()
    let full = false
    try {
      const all = await lists('designs', (now) => {
        full = now.length >= most.designs
        const name = designName.value.replace(/\s+/g, ' ').trim() || copy.designs.fallback(now.length + 1)
        return full ? now : [...now, { ...look, id: newId(), name }]
      })
      if (full) return designMessage(copy.designs.full(most.designs))
      openDesign(false)
      await showDesigns(all)
    } catch (error) {
      console.error(error)
      designMessage(copy.designs.error)
    }
  })
  void lists('designs').then(showDesigns).catch(() => {})

  // 모양을 파일로 주고받기
  $('[data-design-send]').addEventListener('click', async () => {
    designMessage()
    try {
      const all = (await lists('designs')).map(({ name, style, logoScale, logo }) => ({ name, style, logoScale, logo }))
      const where = await host.save(`${copy.designs.fileName}.json`, new Blob([JSON.stringify({ app: 'qr-maker', type: 'designs', version: 1, designs: all })], { type: 'application/json' }))
      if (where) designMessage(copy.saved(where))
    } catch (error) {
      console.error(error)
      designMessage(typeof error === 'string' ? `${copy.saveError} ${error}` : copy.saveError)
    }
  })
  async function takeDesigns(file: Blob) {
    designMessage()
    const got: (Look & { name: string })[] = []
    try {
      const data = JSON.parse(await file.text())
      if (data?.type !== 'designs' || !Array.isArray(data.designs)) throw new Error('designs')
      for (const d of data.designs.slice(0, 100)) {
        if (!d || typeof d !== 'object') continue
        // 로고는 안에 든 PNG·JPG만 받고, 실제로 열리는지 본 뒤 다시 그려 담는다.
        const url = d.logo?.url
        let mark: Mark | null = null
        if (typeof url === 'string') {
          if (!/^data:image\/(?:png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(url) || url.length > 6_000_000) continue
          const bytes = Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (ch) => ch.charCodeAt(0))
          mark = await readLogo(new Blob([bytes], { type: 'image/png' }))
        }
        const name = typeof d.name === 'string' ? d.name.replace(/\s+/g, ' ').trim().slice(0, 20) : ''
        got.push({
          name, style: cleanStyle(d.style), logoScale: logoScales.includes(d.logoScale) ? d.logoScale : 0.22, logo: mark && { url: mark.url, width: mark.width, height: mark.height },
        })
      }
      if (!got.length) throw new Error('empty')
    } catch (error) {
      console.warn(error)
      return designMessage(copy.designs.badFile)
    }
    try {
      const same = (a: Look & { name: string }, b: Look & { name: string }) =>
        a.name === b.name && JSON.stringify(cleanStyle(a.style)) === JSON.stringify(b.style) && a.logoScale === b.logoScale && Boolean(a.logo) === Boolean(b.logo) && a.logo?.width === b.logo?.width
      let added = 0
      let full = false
      const all = await lists('designs', (now) => {
        const next = [...now]
        for (const d of got) {
          if (next.some((x) => same(x, d))) continue
          if (next.length >= most.designs) {
            full = true
            break
          }
          next.push({ ...d, id: newId(), name: d.name || copy.designs.fallback(next.length + 1) })
          added++
        }
        return next
      })
      await showDesigns(all)
      designMessage([added && copy.designs.got(added), full && copy.designs.full(most.designs), !added && !full && copy.designs.same].filter(Boolean).join(' '))
    } catch (error) {
      console.error(error)
      designMessage(copy.designs.error)
    }
  }
  const designFile = $<HTMLInputElement>('[data-design-file]')
  $('[data-design-get]').addEventListener('click', () => designFile.click())
  designFile.addEventListener('change', () => {
    const file = designFile.files?.[0]
    designFile.value = ''
    if (file) void takeDesigns(file)
  })

  // ───── 최근 만든 것 ─────

  const recentBox = $('[data-recent]')
  /** 다시 불러왔을 때 같은 것인지 견줄 내용 */
  const recentKey = (r: Recent) =>
    JSON.stringify(r.mode === 'one' ? [r.kind, r.fields, r.caption] : [r.make ?? 'qr', ...(r.bulk === 'numbers' ? [r.numbers, r.edits] : [r.bulk, r.list])])
  function showRecent(all: Recent[]) {
    recentBox.hidden = $('[data-recent-clear]').hidden = !all.length
    const day = new Intl.DateTimeFormat(document.documentElement.lang || undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    recentBox.replaceChildren(
      ...all.map((r) => {
        const li = document.createElement('li')
        const b = document.createElement('button')
        b.type = 'button'
        b.setAttribute('aria-label', copy.recent.load(r.title))
        const name = document.createElement('b')
        name.textContent = r.title
        const small = document.createElement('small')
        small.textContent = `${r.mode === 'one' ? copy.kinds[r.kind] : `${copy.bulk.kinds[r.bulk]} ${copy.recent.many(r.count)}`} · ${day.format(r.time)}`
        b.append(name, small)
        b.addEventListener('click', () => void loadRecent(r))
        const remove = removeButton(copy.recent.remove(r.title), async () => {
          showRecent(await lists('recent', (now) => now.filter((x) => x.id !== r.id)).catch(() => all))
        })
        li.append(b, remove)
        return li
      }),
    )
  }
  const loadLogos = async (saved: [string, SavedLogo][] = []) => {
    const out = new Map<string, Mark>()
    for (const [key, one] of saved) {
      const mark = await loadLogo(one).catch(() => null)
      if (mark) out.set(key, mark)
    }
    return out
  }
  const saveLogos = () => [...logos].map(([key, { url, width, height }]): [string, SavedLogo] => [key, { url, width, height }])
  async function loadRecent(r: Recent) {
    mode = r.mode
    settings.names = r.names !== false
    if (r.mode === 'one') {
      kind = r.kind
      Object.assign(fields[kind], r.fields)
      // 1.1.0에 있던 WEP는 없어졌다.
      if (fields.wifi.security !== 'nopass') fields.wifi.security = 'WPA'
      caption = r.caption
    } else {
      bulk = r.bulk
      sheets = []
      $('[data-sheet-status]').hidden = true
      if (r.bulk === 'numbers') {
        numbers = { ...defaultNumbers(), ...r.numbers }
        edits = new Map(r.edits)
      } else (r.bulk === 'list' ? list : contacts).value = r.list
      make = r.make && (r.make === 'qr' || barTypes.includes(r.make)) ? r.make : 'qr'
      forget()
      edited = null
      logos = await loadLogos(r.logos)
      showLogos()
    }
    problemText.hidden = true
    putInputs()
    await useLook(r)
    root.scrollIntoView({ block: 'nearest' })
  }
  /** 지금 화면을 적어 두고, 저장·복사·인쇄를 마치면 부를 함수를 돌려준다(그 사이 내용이 바뀌어도 맞게 남는다). */
  function recentNow(): (() => void) {
    if (!settings.remember || !saving || !items.length) return () => {}
    const common = { ...lookNow(), id: newId(), time: Date.now(), names: settings.names, count: items.length }
    let next: Recent
    if (mode !== 'many') {
      const own = structuredClone(fields[kind])
      // 비밀번호는 남기지 않는다.
      if (kind === 'wifi') (own as Fields['wifi']).password = ''
      const title = items[0].name.replace(/^QR /, '')
      next = { ...common, mode: 'one', kind, fields: own, caption, title: title === 'QR' ? copy.kinds[kind] : title }
    } else {
      const title = items[0].name || copy.recent.untitled
      const used = new Set(showRows.map(({ row }) => keyOf(row)))
      Object.assign(common, { make, logos: saveLogos().filter(([key]) => used.has(key)) })
      if (bulk === 'numbers') next = { ...common, mode: 'many', bulk, numbers, edits: [...edits], caption: '', title }
      else next = { ...common, mode: 'many', bulk, list: (bulk === 'list' ? list : contacts).value, caption: '', title }
    }
    const key = recentKey(next)
    // 글자나 목록에 와이파이 QR의 원문이 들어 있으면 비밀번호도 들어 있으므로 아예 남기지 않는다.
    if (/WIFI:.*P:/i.test(key)) return () => {}
    return () => void lists('recent', (now) => [next, ...now.filter((r) => recentKey(r) !== key)].slice(0, most.recent)).then(showRecent).catch(() => {})
  }
  $<HTMLInputElement>('[data-remember]').addEventListener('change', (event) => {
    settings.remember = (event.currentTarget as HTMLInputElement).checked
    keep()
    printing.forget()
    // 끄면 남은 것도 바로 지운다.
    if (!settings.remember) lists('recent', () => []).then(showRecent).catch(() => {})
  })
  $('[data-recent-clear]').addEventListener('click', () => {
    lists('recent', () => []).then(showRecent).catch(() => {})
    $('[data-remember]').focus()
  })
  void lists('recent').then(showRecent).catch(() => {})

  // ───── 엑셀 파일 ─────

  let sheets: Sheet[] = []
  let sheetTurn = 0
  const sheetSelect = $<HTMLSelectElement>('[data-sheet]')
  const sheetSay = (text: string, tone = '') => {
    const el = $('[data-sheet-status]')
    el.hidden = !text
    el.textContent = text
    el.dataset.tone = tone
  }
  const useSheet = (i: number) => {
    if (bulk === 'contacts' ? contacts.value : list.value) remember()
    edited = null
    ;(bulk === 'contacts' ? contacts : list).value = sheets[i].text
    changed()
  }
  async function openSheet(file: File) {
    const now = ++sheetTurn
    mode = 'many'
    if (bulk === 'numbers') bulk = 'list'
    changed()
    sheetSay(copy.bulk.opening)
    try {
      const got = await readSheets(file)
      if (now !== sheetTurn) return
      if (!got.length) return sheetSay(copy.bulk.openEmpty, 'bad')
      sheets = got
      sheetSelect.replaceChildren(...got.map((sheet, i) => new Option(sheet.name, String(i))))
      sheetSay(copy.bulk.opened(file.name))
      useSheet(0)
    } catch (error) {
      console.warn(error)
      if (now === sheetTurn) sheetSay(copy.bulk.openError, 'bad')
    }
  }
  const sheetInput = $<HTMLInputElement>('[data-sheet-file]')
  $('[data-sheet-open]').addEventListener('click', () => sheetInput.click())
  sheetInput.addEventListener('change', () => {
    const file = sheetInput.files?.[0]
    sheetInput.value = ''
    if (file) void openSheet(file)
  })
  sheetSelect.addEventListener('change', () => useSheet(Number(sheetSelect.value)))

  // ───── 읽기 ─────

  const reading = startRead(root, copy, {
    open: (url) => host.open(url),
    use(parsed: Parsed) {
      mode = 'one'
      kind = parsed.kind
      Object.assign(fields[kind], parsed.fields)
      problemText.hidden = true
      putInputs()
      changed()
      root.scrollIntoView({ block: 'nearest' })
      $<HTMLInputElement>(`input[name="kind"][value="${kind}"]`).focus()
    },
    list(hits: Hit[]) {
      // 지금 목록이 있으면 그 뒤에 붙인다. [되돌리기]로 물릴 수 있다.
      const was = list.value.trim() ? (edited?.bulk === 'list' && edited.text === list.value ? edited.all : parseRows(list.value, make).all) : []
      remember()
      const bars = new Set(hits.map((h) => h.bar))
      const only = [...bars][0]
      if (!was.length) make = bars.size === 1 && barTypes.includes(only as BarType) ? (only as BarType) : 'qr'
      const all: Entry[] = [...was, ...hits.map((h) => ({ name: '', value: h.text }))]
      mode = 'many'
      bulk = 'list'
      sheets = []
      sheetSay('')
      list.value = listText(all, copy.contact, copy.bulk.titles)
      edited = { bulk, text: list.value, all }
      changed()
      root.scrollIntoView({ block: 'nearest' })
      $<HTMLInputElement>('input[name="mode"][value="many"]').focus()
    },
    save: (name, blob) => host.save(name, blob),
    ...(host.screen ? { screen: () => host.screen!() } : {}),
  })
  document.addEventListener('paste', (event) => {
    if (mode !== 'read' || document.querySelector('dialog[open]')) return
    const files = [...(event.clipboardData?.files ?? [])].filter((f) => f.type.startsWith('image/') || f.type === 'application/pdf')
    if (!files.length) return
    event.preventDefault()
    // 캡처한 그림은 이름이 모두 image.png로 온다.
    void reading.read(files.map((f): ReadFile => ({ name: f.name && f.name !== 'image.png' ? f.name : copy.read.pasted, blob: f })))
  })

  // 끌어다 놓은 파일: 읽기 화면이면 읽고, 엑셀이면 목록으로 열고, 나머지 그림은 로고로(목록에서 여러 개면 줄마다) 쓴다.
  root.addEventListener('dragover', (event) => {
    if (event.dataTransfer?.types.includes('Files')) event.preventDefault()
  })
  root.addEventListener('drop', (event) => {
    if (!event.dataTransfer?.types.includes('Files')) return
    event.preventDefault()
    const files = [...event.dataTransfer.files]
    const [file] = files
    if (!file || document.querySelector('dialog[open]')) return
    if (mode === 'read') void reading.read(files.map((f) => ({ name: f.name, blob: f })))
    else if (sheetFile.test(file.name)) void openSheet(file)
    else if (/\.json$/i.test(file.name)) void takeDesigns(file)
    else if (mode === 'many' && files.length > 1) void setLogos(files)
    else void setLogo(file)
  })

  // ───── 저장·복사·인쇄 ─────

  const work = document.createElement('canvas')
  async function fileOf(item: Item, format: Format): Promise<Blob> {
    if (format === 'svg') return new Blob([toSvg(item.drawn)], { type: 'image/svg+xml' })
    drawCanvas(work, item.drawn, settings.size, format === 'jpg')
    const blob = await new Promise<Blob | null>((resolve) => work.toBlob(resolve, format === 'jpg' ? 'image/jpeg' : 'image/png', 0.95))
    if (!blob) throw new Error('toBlob')
    return blob
  }
  const say = (text: string, tone = '') => {
    report.textContent = text
    report.dataset.tone = tone
  }
  async function run(task: () => Promise<void>, failed: string, own = false) {
    if (busy || (!own && (!ready || !items.length))) return
    busy = true
    say('')
    updateButtons()
    try {
      await task()
    } catch (error) {
      console.error(error)
      // 앱은 까닭을 글로 돌려준다(디스크 가득 참, 쓰기 금지 등).
      say(typeof error === 'string' ? `${failed} ${error}` : failed, 'bad')
    } finally {
      busy = false
      updateButtons()
    }
  }
  const save = () => {
    const now = [...items]
    const { format } = settings
    const one = mode === 'one'
    const remember = recentNow()
    return run(async () => {
      if (one) {
        const where = await host.save(`${now[0].name}.${format}`, await fileOf(now[0], format))
        if (where) {
          say(copy.saved(where))
          remember()
        }
        return
      }
      const where = await host.saveMany(
        now.map((item) => `${item.name}.${format}`),
        (i) => fileOf(now[i], format),
        (done) => say(copy.saving(done, now.length)),
      )
      say(where ? copy.saved(where) : '')
      if (where) remember()
    }, copy.saveError)
  }
  /** 명단과 QR 그림을 엑셀 파일 하나로 */
  const excel = () => {
    const now = [...showRows]
    const { titles } = copy.bulk
    const cards = bulk === 'contacts'
    const keys = contactKeys.filter((k) => k === 'name' || now.some(({ row }) => row.card?.[k]))
    const colored = now.some(({ row }) => row.color)
    const isQr = makeNow() === 'qr'
    const remember = recentNow()
    return run(async () => {
      const pictures: { png: Blob; w: number; h: number }[] = []
      const at: number[] = []
      for (const [i, { item }] of now.entries()) {
        if (!item) continue
        if (i % 10 === 0) {
          say(copy.saving(i, now.length))
          await pause()
        }
        const { width, height } = item.drawn
        drawCanvas(work, item.drawn, isBars(item.qr) ? width * 3 : 360, true)
        const png = await new Promise<Blob | null>((resolve) => work.toBlob(resolve, 'image/png'))
        if (!png) throw new Error('toBlob')
        const w = isBars(item.qr) ? 190 : 110
        pictures.push({ png, w, h: (w * height) / width })
        at.push(i)
      }
      const byRow = new Map(at.map((i, n) => [i, pictures[n]]))
      const blob = await makeXlsx({
        name: copy.bulk.excelName,
        header: [...(cards ? keys.map((k) => copy.contact[k]) : titles.slice(0, 2)), ...(colored ? [titles[2]] : [])],
        rows: now.map(({ row }) => [...(cards ? keys.map((k) => row.card?.[k] ?? '') : [row.name, row.value]), ...(colored ? [row.color ?? ''] : [])]),
        pictures: { header: isQr ? titles[3] : titles[4], items: now.map((_, i) => byRow.get(i) ?? null) },
      })
      const where = await host.save(`${copy.bulk.excelName}.xlsx`, blob)
      say(where ? copy.saved(where) : '')
      if (where) remember()
    }, copy.saveError)
  }
  excelButton.addEventListener('click', () => void excel())
  const canCopy = typeof ClipboardItem !== 'undefined' && Boolean(navigator.clipboard?.write)
  const copyImage = () => {
    const item = items[0]
    const remember = recentNow()
    return run(async () => {
      // Safari는 누른 바로 그때 write를 불러야 하므로 만들기를 약속(Promise)으로 넘긴다.
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': fileOf(item, 'png') })])
      say(copy.copied)
      remember()
    }, copy.copyError)
  }
  const printing = startPrint(root, copy, measure, { remember: () => settings.remember, save: (name, blob) => host.save(name, blob) })
  const print = () => {
    if (ready && items.length && !busy) printing.open(
      items.map((item) => ({ name: item.label, drawn: item.drawn, size: item.qr.size, bars: isBars(item.qr) })), mode === 'one', recentNow(),
      mode === 'one' && kind === 'wifi' && fields.wifi.security !== 'nopass' ? fields.wifi.password : '',
    )
  }
  saveButton.addEventListener('click', () => void save())
  copyButton.addEventListener('click', () => void copyImage())
  printButton.addEventListener('click', print)

  /** 값(fields·numbers)을 입력 칸에 적는다. */
  function putInputs() {
    for (const input of $$<HTMLInputElement>('[data-field]')) {
      const [group, name] = input.dataset.field!.split('.')
      const value = name ? (fields[group as Kind] as Record<string, unknown>)[name] : caption
      if (input.type === 'checkbox') input.checked = Boolean(value)
      else input.value = String(value)
    }
    for (const el of $$<HTMLInputElement>('[data-number]')) el.value = String(numbers[el.dataset.number as keyof Numbers])
  }

  sync()
  render()
  root.hidden = false

  return {
    save,
    print,
    /** 입력한 내용(앱에서 언어를 바꿔 다시 열 때 넘긴다) */
    state: () => ({ mode, kind, bulk, caption, fields, numbers, edits: [...edits], list: list.value, contacts: contacts.value, logo: lookNow().logo, make, logos: saveLogos() }),
    restore(s: Record<string, any>) {
      ;({ mode, kind, bulk, caption, numbers } = s as any)
      for (const k of kinds) Object.assign(fields[k], s.fields[k])
      edits = new Map(s.edits)
      list.value = s.list
      contacts.value = s.contacts
      make = s.make ?? 'qr'
      putInputs()
      void loadLogos(s.logos).then((got) => (logos = got)).then(() => useLook({ style: settings.style, logoScale: settings.logoScale, logo: s.logo })).then(() => showLogos())
    },
    /** 소개 화면 찍기·시험용: 내용을 넣은 상태로 만든다. */
    fill(next: {
      mode?: 'one' | 'many' | 'read'; kind?: Kind; bulk?: BulkKind; fields?: Partial<Fields>; caption?: string; style?: Partial<Style>
      list?: string; numbers?: Partial<Numbers>; make?: Make; logo?: Blob; read?: ReadFile[]
    }) {
      saving = false
      if (next.mode) mode = next.mode
      if (next.kind && kinds.includes(next.kind)) kind = next.kind
      if (next.bulk) bulk = next.bulk
      if (next.make) make = next.make
      Object.assign(fields, next.fields)
      Object.assign(numbers, next.numbers)
      if (next.caption !== undefined) caption = next.caption
      Object.assign(settings.style, next.style)
      if (next.list !== undefined) (bulk === 'contacts' ? contacts : list).value = next.list
      putInputs()
      sync()
      render()
      if (next.read) return reading.read(next.read)
      return next.logo ? setLogo(next.logo) : Promise.resolve()
    },
  }
}
