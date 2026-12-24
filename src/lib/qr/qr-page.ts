// QR코드 만들기 화면 동작 (웹·앱 공통). 저장하는 방법만 QrHost로 받는다.
import { checkQr, type Check } from './qr-check.ts'
import type { QrCopy } from './qr-copy.ts'
import {
  defaultName, fileName, kinds, levels, makeQr, parseRows, payload, uniqueNames,
  type Fields, type Kind, type Level, type Payload, type Problem, type Qr, type Rows,
} from './qr-core.ts'
import {
  canvasMeasure, colorProblem, drawCanvas, eyeShapes, layout, moduleShapes, toSvg,
  type EyeShape, type Layout, type Logo, type ModuleShape, type Style,
} from './qr-draw.ts'
import { sizes } from './qr-markup.ts'
import { startPrint } from './qr-print.ts'

export type QrHost = {
  /** 파일 하나 저장. 저장한 곳(이름)을 돌려주고, 취소하면 null */
  save(name: string, blob: Blob): Promise<string | null>
  /** 여러 파일 저장. make(i)는 차례로 부른다. */
  saveMany(names: string[], make: (i: number) => Promise<Blob>, progress: (done: number) => void): Promise<string | null>
}
type Format = 'png' | 'jpg' | 'svg'
type Item = { name: string; caption: string; qr: Qr; drawn: Layout }
type Settings = { style: Style; logoScale: number; level: Level; format: Format; size: number; names: boolean }

const settingsKey = 'qr-settings'
const defaultStyle: Style = { dark: '#111111', eye: null, light: '#ffffff', transparent: false, shape: 'square', eyeShape: 'square', margin: 4 }
const logoScales = [0.18, 0.22, 0.26]

function loadSettings(): Settings {
  const out: Settings = { style: { ...defaultStyle }, logoScale: 0.22, level: 'auto', format: 'png', size: 1200, names: true }
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey) ?? '{}')
    const s = saved.style ?? {}
    const hex = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)
    if (hex(s.dark)) out.style.dark = s.dark
    if (hex(s.light)) out.style.light = s.light
    if (hex(s.eye)) out.style.eye = s.eye
    out.style.transparent = s.transparent === true
    if (moduleShapes.includes(s.shape)) out.style.shape = s.shape
    if (eyeShapes.includes(s.eyeShape)) out.style.eyeShape = s.eyeShape
    if ([2, 4, 6].includes(s.margin)) out.style.margin = s.margin
    if (logoScales.includes(saved.logoScale)) out.logoScale = saved.logoScale
    if (levels.includes(saved.level)) out.level = saved.level
    if (['png', 'jpg', 'svg'].includes(saved.format)) out.format = saved.format
    if (sizes.includes(saved.size)) out.size = saved.size
    out.names = saved.names !== false
  } catch {}
  return out
}

/** 그림 파일 → 로고. 너무 크면 600px로 줄여 SVG에도 가볍게 들어가게 한다. */
async function readLogo(file: Blob): Promise<Omit<Logo, 'scale'>> {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    // 크기가 적혀 있지 않은 SVG는 0으로 나오는 브라우저가 있다.
    const w = image.naturalWidth || 600
    const h = image.naturalHeight || 600
    const fit = Math.min(1, 600 / Math.max(w, h))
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
  const problemText = $('[data-problem]')
  const saveButton = $<HTMLButtonElement>('[data-save]')
  const copyButton = $<HTMLButtonElement>('[data-copy]')
  const printButton = $<HTMLButtonElement>('[data-print]')
  const logoFile = $<HTMLInputElement>('[data-logo-file]')
  const measure = canvasMeasure()

  const settings = loadSettings()
  let logo: Omit<Logo, 'scale'> | null = null
  let mode: 'one' | 'many' = 'one'
  let kind: Kind = 'link'
  let caption = ''
  const fields: Fields = {
    link: { url: '' },
    text: { text: '' },
    wifi: { ssid: '', password: '', security: 'WPA', hidden: false },
    contact: { name: '', mobile: '', work: '', email: '', org: '', title: '', url: '', address: '' },
    phone: { number: '', action: 'call', message: '' },
    email: { address: '', subject: '', body: '' },
  }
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
  let cache = new Map<string, Qr | Problem>()
  const qrOf = (text: string) => {
    const key = `${settings.level}|${logo ? 1 : 0}|${text}`
    let got = cache.get(key)
    if (!got) {
      if (cache.size > 1000) cache = new Map()
      cache.set(key, (got = makeQr(text, settings.level, Boolean(logo))))
    }
    return got
  }
  const draw = (qr: Qr, words: string) => layout(qr, { ...settings.style }, logo && { ...logo, scale: settings.logoScale }, words, measure)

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
    saveButton.disabled = copyButton.disabled = printButton.disabled = !can
  }
  const colorNote = () => {
    const problem = colorProblem(settings.style)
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
    const qr = made.text ? qrOf(made.text) : undefined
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
    const item: Item = { name: defaultName(kind, fields[kind]), caption, qr, drawn: draw(qr, caption) }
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

  async function renderMany() {
    const now = ++turn
    const parsed: Rows = parseRows(list.value)
    const count = parsed.rows.length
    const empty = $('[data-empty]')
    empty.hidden = count > 0
    $('[data-empty-text]').textContent = copy.bulk.empty
    grid.hidden = !count
    items = []
    ready = false
    updateButtons()
    if (!count) {
      grid.replaceChildren()
      setStatus('')
      setNotes([])
      $('[data-count]').textContent = ''
      return
    }
    setStatus('busy', copy.checking)
    const cards = parsed.rows.map((row, i) => {
      const li = document.createElement('li')
      const view = document.createElement('canvas')
      view.setAttribute('aria-hidden', 'true')
      const name = document.createElement('b')
      name.textContent = row.name || String(i + 1)
      const text = document.createElement('small')
      text.textContent = row.text || row.value
      text.title = row.text || row.value
      li.append(view, name, text)
      return { li, view, text }
    })
    // 다시 그리는 동안 목록이 줄어들어 화면이 튀지 않도록 한 번에 바꾼다.
    const top = grid.scrollTop
    const built: { item: Item; li: HTMLElement }[] = []
    const digits = String(count).length
    let bad = 0
    let last = performance.now()
    for (const [i, row] of parsed.rows.entries()) {
      const { li, view, text } = cards[i]
      const qr = row.problem ?? qrOf(row.text)
      if (typeof qr === 'string') {
        bad++
        li.dataset.state = 'error'
        text.textContent = copy.problems[qr]
        view.remove()
      } else {
        const words = settings.names ? row.name : ''
        const item = { name: fileName(row.name, `QR ${String(i + 1).padStart(Math.max(2, digits), '0')}`), caption: words, qr, drawn: draw(qr, words) }
        drawCanvas(view, item.drawn, 220, false, 1)
        built.push({ item, li })
      }
      if (performance.now() - last > 30) {
        await pause()
        if (now !== turn) return
        last = performance.now()
      }
    }
    grid.replaceChildren(...cards.map((c) => c.li))
    grid.scrollTop = top
    const names = uniqueNames(built.map((b) => b.item.name))
    built.forEach((b, i) => (b.item.name = names[i]))
    items = built.map((b) => b.item)
    ready = true
    $('[data-count]').textContent = copy.bulk.count(items.length)
    setNotes([colorNote(), bad > 0 && copy.bulk.bad(bad), parsed.cut > 0 && copy.bulk.cut(parsed.cut)], parsed.header && copy.bulk.header)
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
      }
      await pause()
    }
    if (now !== turn) return
    if (!built.length) setStatus('')
    else if (unread) setStatus('bad', copy.bulk.unread(unread))
    else setStatus('ok', copy.bulk.checked(built.length))
  }
  /** 저장이 끝날 때까지 읽기 확인을 쉰다. */
  const idle = async () => {
    while (busy) await new Promise((resolve) => setTimeout(resolve, 100))
  }

  const render = () => {
    report.textContent = ''
    delete report.dataset.tone
    if (mode === 'one') renderOne()
    else void renderMany()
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

  // ───── 입력 ─────

  const sync = () => {
    for (const el of $$('[data-one]')) el.hidden = mode !== 'one'
    for (const el of $$('[data-many]')) el.hidden = mode !== 'many'
    for (const el of $$('[data-kind]')) el.hidden = el.dataset.kind !== kind
    $('[data-wifi-password]').hidden = fields.wifi.security === 'nopass'
    $('[data-sms]').hidden = fields.phone.action !== 'sms'
    $('[data-count]').hidden = grid.hidden = mode !== 'many'
    copyButton.hidden = mode !== 'one' || !canCopy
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
    for (const b of $$<HTMLButtonElement>('[data-preset]')) b.setAttribute('aria-pressed', String(b.dataset.preset === s.dark))
    const pick = (name: string, value: string) => $$<HTMLInputElement>(`input[name="${name}"]`).forEach((r) => (r.checked = r.value === value))
    pick('mode', mode)
    pick('kind', kind)
    pick('action', fields.phone.action)
    pick('shape', s.shape)
    pick('eyeShape', s.eyeShape)
    pick('margin', String(s.margin))
    pick('logoSize', String(settings.logoScale))
    $<HTMLSelectElement>('[data-level]').value = settings.level
    $<HTMLSelectElement>('[data-level]').disabled = Boolean(logo)
    $('[data-level-logo]').hidden = !logo
    $<HTMLInputElement>('[data-names]').checked = settings.names
    $<HTMLSelectElement>('[data-format]').value = settings.format
    $<HTMLSelectElement>('[data-size]').value = String(settings.size)
    $('[data-size-box]').hidden = settings.format === 'svg'
    const image = $<HTMLImageElement>('[data-logo-image]')
    image.hidden = !logo
    if (logo) image.src = logo.url
    else image.removeAttribute('src')
    $('[data-logo-remove]').hidden = $('[data-logo-size]').hidden = !logo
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
  list.addEventListener('input', () => later(250))
  for (const radio of $$<HTMLInputElement>('input[type="radio"]')) {
    radio.addEventListener('change', () => {
      if (!radio.checked) return
      const v = radio.value
      switch (radio.name) {
        case 'mode': mode = v as 'one'; break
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
      changed()
    })
  const on = <T extends HTMLInputElement | HTMLSelectElement>(selector: string, type: string, run: (el: T) => void, ms = 0) =>
    $<T>(selector).addEventListener(type, (event) => {
      run(event.currentTarget as T)
      changed(ms)
    })
  on<HTMLInputElement>('[data-dark]', 'input', (el) => (settings.style.dark = el.value), 60)
  on<HTMLInputElement>('[data-light]', 'input', (el) => (settings.style.light = el.value), 60)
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
  // 그림 파일을 끌어다 놓으면 로고로 쓴다.
  root.addEventListener('dragover', (event) => {
    if (event.dataTransfer?.types.includes('Files')) event.preventDefault()
  })
  root.addEventListener('drop', (event) => {
    if (!event.dataTransfer?.types.includes('Files')) return
    event.preventDefault()
    const file = event.dataTransfer.files[0]
    if (file) void setLogo(file)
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
  async function run(task: () => Promise<void>, failed: string) {
    if (busy || !ready || !items.length) return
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
    return run(async () => {
      if (mode === 'one') {
        const where = await host.save(`${now[0].name}.${format}`, await fileOf(now[0], format))
        if (where) say(copy.saved(where))
        return
      }
      const where = await host.saveMany(
        now.map((item) => `${item.name}.${format}`),
        (i) => fileOf(now[i], format),
        (done) => say(copy.saving(done, now.length)),
      )
      say(where ? copy.saved(where) : '')
    }, copy.saveError)
  }
  const canCopy = typeof ClipboardItem !== 'undefined' && Boolean(navigator.clipboard?.write)
  const copyImage = () => {
    const item = items[0]
    return run(async () => {
      // Safari는 누른 바로 그때 write를 불러야 하므로 만들기를 약속(Promise)으로 넘긴다.
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': fileOf(item, 'png') })])
      say(copy.copied)
    }, copy.copyError)
  }
  const printing = startPrint(root, copy)
  const print = () => {
    if (ready && items.length && !busy) printing.open(items.map((item) => ({ drawn: item.drawn, size: item.qr.size })), mode === 'one')
  }
  saveButton.addEventListener('click', () => void save())
  copyButton.addEventListener('click', () => void copyImage())
  printButton.addEventListener('click', print)

  sync()
  render()
  root.hidden = false

  return {
    save,
    print,
    /** 소개 화면 찍기·시험용: 내용을 넣은 상태로 만든다. */
    fill(next: { mode?: 'one' | 'many'; kind?: Kind; fields?: Partial<Fields>; caption?: string; style?: Partial<Style>; list?: string; logo?: Blob }) {
      saving = false
      if (next.mode) mode = next.mode
      if (next.kind && kinds.includes(next.kind)) kind = next.kind
      Object.assign(fields, next.fields)
      if (next.caption !== undefined) caption = next.caption
      Object.assign(settings.style, next.style)
      if (next.list !== undefined) list.value = next.list
      for (const input of $$<HTMLInputElement>('[data-field]')) {
        const [group, name] = input.dataset.field!.split('.')
        const value = name ? (fields[group as Kind] as Record<string, unknown>)[name] : caption
        if (input.type === 'checkbox') input.checked = Boolean(value)
        else input.value = String(value)
      }
      sync()
      render()
      return next.logo ? setLogo(next.logo) : Promise.resolve()
    },
  }
}
