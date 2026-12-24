// 인쇄 창: A4를 똑같이 나누거나 라벨지 칸에 맞춘다. QR은 SVG로 넣어 크게 뽑아도 선명하다. 같은 배치를 PDF로도 저장한다.
import type { QrCopy } from './qr-copy.ts'
import { fileName } from './qr-core.ts'
import { captionFont, drawCanvas, fitLines, toSvg, type Layout, type Measure } from './qr-draw.ts'
import { makePdf, pdfImage, type PdfImage, type PdfPage } from './qr-pdf.ts'

/** size는 무늬의 칸 수, bars면 막대 바코드 */
export type PrintItem = { name: string; drawn: Layout; size: number; bars: boolean }

/** 한 장의 칸(mm). left·top은 첫 칸의 왼쪽 위, gx·gy는 칸 사이 */
export type Sheet = { cols: number; rows: number; w: number; h: number; left: number; top: number; gx: number; gy: number }
type Box = keyof Sheet
export const boxes: Box[] = ['cols', 'rows', 'w', 'h', 'left', 'top', 'gx', 'gy']

const tables: Record<number, [number, number]> = { 1: [1, 1], 2: [1, 2], 4: [2, 2], 6: [2, 3], 9: [3, 3], 12: [3, 4], 20: [4, 5], 30: [5, 6] }
const label = (cols: number, rows: number, w: number, h: number, left: number, top: number, gx = 2.5, gy = 0): Sheet => ({ cols, rows, w, h, left, top, gx, gy })
/** 많이 쓰는 A4 라벨지. 폼텍·애니라벨·Avery가 같은 칸을 쓴다(뒤는 폼텍 번호). */
export const labels: Record<string, Sheet> = {
  L65: label(5, 13, 38.1, 21.2, 4.75, 10.7), // 3100
  L60: label(5, 12, 38, 19.2, 6, 23.4, 2, 1.8), // 3101
  L40: label(4, 10, 47, 26.9, 7.2, 14), // 3102
  L27: label(3, 9, 62.7, 30.1, 8.3, 11), // 3104
  L24: label(3, 8, 64, 33.9, 6.5, 12.9), // 3106
  L21: label(3, 7, 63.5, 38.1, 7.25, 15.5), // 3105
  L18: label(2, 9, 100, 30, 3.75, 13.5), // 3109
  L16: label(2, 8, 99.1, 33.9, 4.65, 13.5), // 3107
  L14: label(2, 7, 99.1, 38.1, 4.65, 15.15), // 3108
  L12: label(3, 4, 63.5, 70, 7.25, 8), // 3112
  L10: label(2, 5, 88.9, 52, 11.9, 18, 8.5), // 3510
  L8: label(2, 4, 99.1, 67.7, 4.65, 13.1), // 3114
  L8Q: label(2, 4, 69.8, 69.8, 31, 6.4, 8, 2), // 3610
}
/** 칸 하나가 이보다 작으면 못 읽는 휴대폰이 있다(mm). 막대 바코드는 스캐너에 맞춘 값 */
const least = { qr: 0.4, bars: 0.2 }
const mostMine = 20
const key = 'qr-print'

const sheetOf = (per: number): Sheet => {
  const [cols, rows] = tables[per]
  return { cols, rows, w: 190 / cols, h: 276 / rows, left: 10, top: 10, gx: 0, gy: 0 }
}

type Text = { size: number; lines: string[] } | null
export type Cell = { title: Text; text: Text; qr: { w: number; h: number }; side: boolean; gap: number; textWidth: number }

/** 칸 하나에 제목·QR·안내 글 놓기. 라벨처럼 옆으로 긴 칸은 글을 QR 오른쪽에 둔다. */
export function arrange(drawn: Pick<Layout, 'width' | 'height'>, sheet: Pick<Sheet, 'w' | 'h'>, pad: number, title: string, text: string, measure: Measure): Cell {
  const W = sheet.w - 2 * pad
  const H = sheet.h - 2 * pad
  const ratio = drawn.width / drawn.height
  const has = Boolean(title.trim() || text.trim())
  // 옆으로 긴 바코드는 글을 옆에 두면 너무 좁아진다.
  const side = has && sheet.w / sheet.h >= 1.45 && ratio < 1.6
  const gap = Math.max(0.8, Math.min(W, H) * 0.03)
  const fit = (w: number, h: number) => ({ w: Math.min(w, h * ratio), h: Math.min(h, w / ratio) })
  const base = side ? H * 0.2 : Math.min(W * 0.12, H * 0.11)
  const large = Math.min(17, Math.max(2.2, base))
  const qr = side ? fit(W * 0.5, H) : { w: 0, h: 0 }
  const textWidth = side ? W - qr.w - gap * 1.5 : W
  const head = title.trim() ? fitLines(title, textWidth, 2, large, Math.max(1.8, large * 0.5), measure) : null
  const body = text.trim() ? fitLines(text, textWidth, side ? 4 : 5, large * 0.56, Math.max(1.6, large * 0.3), measure) : null
  if (side) return { title: head, text: body, qr, side, gap, textWidth }
  const used = [head, body].reduce((sum, t) => sum + (t ? t.lines.length * t.size * 1.35 + gap : 0), 0)
  return { title: head, text: body, qr: fit(W, Math.max(H * 0.35, H - used)), side, gap, textWidth }
}

export type PrintActions = { /** 제목과 안내 글을 기억해도 되는지 */ remember(): boolean; save(name: string, blob: Blob): Promise<string | null> }

export function startPrint(root: HTMLElement, copy: QrCopy, measure: Measure, act: PrintActions) {
  const $ = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
  const p = copy.printing
  const dialog = $<HTMLDialogElement>('[data-print-dialog]')
  const per = $<HTMLSelectElement>('[data-per]')
  const copies = $<HTMLInputElement>('[data-copies]')
  const first = $<HTMLInputElement>('[data-first]')
  const lines = $<HTMLInputElement>('[data-lines]')
  const title = $<HTMLInputElement>('[data-print-heading]')
  const text = $<HTMLTextAreaElement>('[data-print-text]')
  const go = $<HTMLButtonElement>('[data-print-go]')
  const pdfButton = $<HTMLButtonElement>('[data-print-pdf]')
  const mineGroup = $<HTMLOptGroupElement>('[data-mine]')
  const mineName = $<HTMLInputElement>('[data-mine-name]')
  const paper = $('[data-paper]')
  const info = $('[data-print-info]')
  const custom = (name: Box) => $<HTMLInputElement>(`[data-box="${name}"]`)
  const shift = (name: 'dx' | 'dy') => $<HTMLInputElement>(`[data-shift="${name}"]`)
  let items: PrintItem[] = []
  let single = true
  /** 인쇄하는 내용에 든 비밀번호. 제목이나 안내 글에 그대로 적혀 있으면 기억하지 않는다. */
  let secret = ''
  /** 이름을 붙여 저장한 라벨지 치수 */
  let mine: { name: string; box: Sheet }[] = []
  const showMine = () => {
    mineGroup.replaceChildren(...mine.map((m) => new Option(`${m.name} (${m.box.cols * m.box.rows})`, `my:${m.name}`)))
    mineGroup.hidden = !mine.length
  }

  // 라벨지 치수와 위치 맞추기는 프린터마다 한 번만 맞추면 되도록 기억한다(내용은 기억하지 않는다).
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}')
    if (Array.isArray(saved.mine))
      mine = saved.mine.filter((m: any) => typeof m?.name === 'string' && m.name && boxes.every((name) => Number.isFinite(m.box?.[name]))).slice(0, mostMine)
    showMine()
    if (act.remember()) {
      if (typeof saved.title === 'string') title.value = saved.title.slice(0, 60)
      if (typeof saved.text === 'string') text.value = saved.text.slice(0, 200)
    }
    if (typeof saved.per === 'string' && [...per.options].some((o) => o.value === saved.per)) per.value = saved.per
    if (typeof saved.lines === 'boolean') lines.checked = saved.lines
    for (const name of boxes) if (Number.isFinite(saved.box?.[name])) custom(name).value = String(saved.box[name])
    for (const name of ['dx', 'dy'] as const) if (Number.isFinite(saved[name])) shift(name).value = String(saved[name])
  } catch {}
  const number = (el: HTMLInputElement) => (el.value.trim() ? Number(el.value) : NaN)
  const keep = () => {
    try {
      const box = Object.fromEntries(boxes.map((name) => [name, number(custom(name))]))
      const words = act.remember() && !(secret && `${title.value}\n${text.value}`.includes(secret)) ? { title: title.value, text: text.value } : {}
      localStorage.setItem(key, JSON.stringify({ per: per.value, lines: lines.checked, box, dx: number(shift('dx')) || 0, dy: number(shift('dy')) || 0, mine, ...words }))
    } catch {}
  }

  /** 제목과 안내 글의 {이름}에는 그 QR의 이름을 넣는다. */
  const named = (el: { value: string }, item: PrintItem) => el.value.replace(/\{\s*(?:이름|name)\s*\}/gi, () => item.name)
  const isLabel = () => !(per.value in tables)
  const isCustom = () => per.value === 'custom' || per.value.startsWith('my:')
  /** 지금 고른 종이. 직접 넣은 치수가 A4를 벗어나면 null */
  function sheetNow(): Sheet | null {
    if (!isLabel()) return sheetOf(Number(per.value))
    const s = isCustom() ? (Object.fromEntries(boxes.map((name) => [name, number(custom(name))])) as Sheet) : labels[per.value]
    const good =
      boxes.every((name) => Number.isFinite(s[name]) && s[name] >= 0) && Number.isInteger(s.cols) && Number.isInteger(s.rows) &&
      s.cols >= 1 && s.rows >= 1 && s.cols <= 20 && s.rows <= 40 && s.w >= 8 && s.h >= 8 &&
      s.left + s.cols * s.w + (s.cols - 1) * s.gx <= 210.5 && s.top + s.rows * s.h + (s.rows - 1) * s.gy <= 297.5
    if (!good) return null
    const move = (name: 'dx' | 'dy') => Math.min(20, Math.max(-20, number(shift(name)) || 0))
    return { ...s, left: s.left + move('dx'), top: s.top + move('dy') }
  }
  const clamp = (el: HTMLInputElement, most: number) => Math.min(most, Math.max(1, Math.round(Number(el.value)) || 1))
  const count = () => clamp(copies, Number(copies.max))
  const skipped = (s: Sheet) => (isLabel() ? clamp(first, s.cols * s.rows) - 1 : 0)
  const padOf = (s: Sheet) => (isLabel() ? Math.min(2, Math.min(s.w, s.h) * 0.06) : 4)
  /** 앞의 빈칸은 null */
  const all = (s: Sheet): (PrintItem | null)[] => [
    ...Array<null>(skipped(s)).fill(null),
    ...(single ? Array<PrintItem>(count()).fill(items[0]) : items),
  ]

  const xml = (s: string) => s.replace(/[&<>"]/g, (ch) => `&#${ch.charCodeAt(0)};`)
  const block = (t: Text, cls: string) =>
    t ? `<p class="${cls}" style="font-size:${t.size.toFixed(2)}mm">${t.lines.map((l) => `<span>${xml(l) || '&nbsp;'}</span>`).join('')}</p>` : ''
  let ids = 0
  function sheetElement(part: (PrintItem | null)[], s: Sheet, drawn: Map<PrintItem, string>) {
    const el = document.createElement('div')
    el.className = 'qp-sheet'
    if (isLabel()) el.dataset.label = ''
    const cut = lines.checked && !isLabel() && s.cols * s.rows > 1
    const pad = padOf(s)
    part.forEach((item, i) => {
      const col = i % s.cols
      const row = Math.floor(i / s.cols)
      const cell = document.createElement('div')
      cell.className = 'qp-cell'
      cell.style.cssText = `left:${(s.left + col * (s.w + s.gx)).toFixed(3)}mm;top:${(s.top + row * (s.h + s.gy)).toFixed(3)}mm;width:${s.w.toFixed(3)}mm;height:${s.h.toFixed(3)}mm`
      if (cut && col < s.cols - 1) cell.dataset.right = ''
      if (cut && row < s.rows - 1) cell.dataset.bottom = ''
      if (item) {
        const a = arrange(item.drawn, s, pad, named(title, item), named(text, item), measure)
        // 그라데이션 이름은 그림마다 달라야 하고, 같은 그림을 여러 번 넣을 때는 같아도 된다.
        if (!drawn.has(item)) drawn.set(item, toSvg(item.drawn, 1000, `qp${++ids}`))
        if (a.side) cell.dataset.side = ''
        cell.style.gap = `${a.gap.toFixed(2)}mm`
        const qr = `<div class="qp-qr" style="width:${a.qr.w.toFixed(3)}mm;height:${a.qr.h.toFixed(3)}mm">${drawn.get(item)}</div>`
        const [head, body] = [block(a.title, 'qp-title'), block(a.text, 'qp-text')]
        cell.innerHTML = a.side ? `${qr}<div class="qp-words" style="width:${a.textWidth.toFixed(2)}mm">${head}${body}</div>` : head + qr + body
      }
      el.append(cell)
    })
    return el
  }

  function preview() {
    const label = isLabel()
    $('[data-lines-box]').hidden = label
    $('[data-first-box]').hidden = !label
    $('[data-shift-box]').hidden = !label
    $('[data-custom-box]').hidden = !isCustom()
    $('[data-mine-remove]').hidden = !per.value.startsWith('my:')
    const s = sheetNow()
    go.disabled = pdfButton.disabled = $<HTMLButtonElement>('[data-mine-save]').disabled = !s
    if (!s) {
      paper.replaceChildren()
      info.textContent = p.badSheet
      info.dataset.tone = 'bad'
      return
    }
    first.max = String(s.cols * s.rows)
    const n = s.cols * s.rows
    const list = all(s)
    paper.replaceChildren(sheetElement(list.slice(0, n), s, new Map()))
    const sizes = items.map((item) => {
      const width = (arrange(item.drawn, s, padOf(s), named(title, item), named(text, item), measure).qr.w * item.size) / item.drawn.width
      return { width, thin: width / item.size < (item.bars ? least.bars : least.qr) }
    })
    const thin = sizes.some((z) => z.thin)
    info.textContent = [
      `${p.pages(Math.ceil(list.length / n))} · ${p.size(Math.round(sizes.reduce((min, z) => Math.min(min, z.width), 999)))}`,
      thin && p.tooSmall, label && p.scale,
    ].filter(Boolean).join('\n')
    info.dataset.tone = thin ? 'bad' : ''
  }

  // 인쇄 화면은 body 바로 아래에 두고 인쇄할 때만 보인다.
  let out: HTMLElement | null = null
  const clear = () => {
    out?.remove()
    out = null
    document.documentElement.classList.remove('qr-printing')
  }
  // 휴대폰에서는 인쇄 창이 뜨자마자 afterprint가 오기도 해서, 다음에 화면을 누르거나 글쇠를 칠 때 치운다.
  window.addEventListener('pointerdown', clear, true)
  window.addEventListener('keydown', clear, true)

  let printed = () => {}
  function start() {
    const s = sheetNow()
    if (!s) return
    clear()
    keep()
    const n = s.cols * s.rows
    const list = all(s)
    const drawn = new Map<PrintItem, string>()
    out = document.createElement('div')
    out.className = 'qr-print'
    const style = document.createElement('style')
    style.textContent = '@page{size:A4 portrait;margin:0}'
    out.append(style)
    for (let i = 0; i < list.length; i += n) out.append(sheetElement(list.slice(i, i + n), s, drawn))
    document.body.append(out)
    document.documentElement.classList.add('qr-printing')
    dialog.close()
    printed()
    // 로고 그림이 자리 잡은 다음에 인쇄 창을 연다.
    requestAnimationFrame(() => setTimeout(() => window.print(), 50))
  }

  // ───── PDF ─────

  const dots = 600 / 25.4
  /** 글을 그림으로. 어느 컴퓨터에서 열어도 같은 글꼴로 보인다. */
  async function wordsImage(t: NonNullable<Text>, width: number, align: 'left' | 'center', bold: boolean): Promise<PdfImage> {
    const scale = Math.min(dots, 3200 / width)
    const canvas = document.createElement('canvas')
    const line = t.size * 1.35 * scale
    canvas.width = Math.max(1, Math.round(width * scale))
    canvas.height = Math.max(1, Math.round(line * t.lines.length))
    const c = canvas.getContext('2d')!
    c.fillStyle = '#fff'
    c.fillRect(0, 0, canvas.width, canvas.height)
    c.fillStyle = bold ? '#111' : '#333'
    c.font = `${bold ? 700 : 400} ${t.size * scale}px ${captionFont}`
    c.textAlign = align
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = c.measureText('가')
    t.lines.forEach((words, i) => c.fillText(words, align === 'left' ? 0 : canvas.width / 2, line * (i + 0.5) + (up - down) / 2))
    return pdfImage(canvas)
  }
  let making = 0
  async function toPdf() {
    const s = sheetNow()
    if (!s || !items.length) return
    const now = ++making
    keep()
    pdfButton.disabled = true
    const list = all(s)
    const n = s.cols * s.rows
    const pad = padOf(s)
    const cut = lines.checked && !isLabel() && n > 1
    const canvas = document.createElement('canvas')
    const codes = new Map<PrintItem, PdfImage>()
    const texts = new Map<string, Promise<PdfImage>>()
    const words = (t: Text, width: number, align: 'left' | 'center', bold: boolean) => {
      if (!t) return null
      const id = JSON.stringify([t, width, align, bold])
      if (!texts.has(id)) texts.set(id, wordsImage(t, width, align, bold))
      return texts.get(id)!
    }
    const name = `${items.length === 1 ? `${fileName(items[0].name, 'QR')} ` : ''}${p.pdfName}.pdf`
    const say = (message: string, tone = '') => {
      info.textContent = message
      info.dataset.tone = tone
    }
    try {
      const pages: PdfPage[] = []
      for (const [i, item] of list.entries()) {
        if (i % n === 0) pages.push({ draws: [], lines: [] })
        const page = pages[pages.length - 1]
        const col = (i % n) % s.cols
        const row = Math.floor((i % n) / s.cols)
        const [x, y] = [s.left + col * (s.w + s.gx), s.top + row * (s.h + s.gy)]
        if (cut && col < s.cols - 1) page.lines.push([x + s.w, y, x + s.w, y + s.h])
        if (cut && row < s.rows - 1) page.lines.push([x, y + s.h, x + s.w, y + s.h])
        if (!item) continue
        const a = arrange(item.drawn, s, pad, named(title, item), named(text, item), measure)
        if (!codes.has(item)) {
          say(p.pdfWork(codes.size + 1, items.length))
          const step = Math.max(3, Math.round(Math.min(2400, a.qr.w * dots) / item.drawn.width))
          drawCanvas(canvas, item.drawn, step * item.drawn.width, true, step)
          codes.set(item, await pdfImage(canvas))
          if (now !== making) return
        }
        const image = codes.get(item)!
        // 화면(인쇄)의 가운데 맞춤과 같은 자리
        const tall = (t: Text) => (t ? t.lines.length * t.size * 1.35 : 0)
        const align = a.side ? 'left' : 'center'
        const [head, body] = [await words(a.title, a.textWidth, align, true), await words(a.text, a.textWidth, align, false)]
        if (a.side) {
          const left = x + (s.w - a.qr.w - a.gap - a.textWidth) / 2
          page.draws.push({ image, x: left, y: y + (s.h - a.qr.h) / 2, w: a.qr.w, h: a.qr.h })
          let top = y + (s.h - tall(a.title) - tall(a.text) - (head && body ? 0.8 : 0)) / 2
          for (const [t, im] of [[a.title, head], [a.text, body]] as const) {
            if (!im) continue
            page.draws.push({ image: im, x: left + a.qr.w + a.gap, y: top, w: a.textWidth, h: tall(t) })
            top += tall(t) + 0.8
          }
        } else {
          let top = y + (s.h - tall(a.title) - tall(a.text) - a.qr.h - (head ? a.gap : 0) - (body ? a.gap : 0)) / 2
          if (head) {
            page.draws.push({ image: head, x: x + (s.w - a.textWidth) / 2, y: top, w: a.textWidth, h: tall(a.title) })
            top += tall(a.title) + a.gap
          }
          page.draws.push({ image, x: x + (s.w - a.qr.w) / 2, y: top, w: a.qr.w, h: a.qr.h })
          if (body) page.draws.push({ image: body, x: x + (s.w - a.textWidth) / 2, y: top + a.qr.h + a.gap, w: a.textWidth, h: tall(a.text) })
        }
      }
      const where = await act.save(name, await makePdf(pages))
      if (where) printed()
      if (now !== making) return
      if (where) say(copy.saved(where))
      else preview()
    } catch (error) {
      console.error(error)
      if (now === making) say(typeof error === 'string' ? `${p.pdfError} ${error}` : p.pdfError, 'bad')
    } finally {
      if (now === making) pdfButton.disabled = !sheetNow()
    }
  }
  pdfButton.addEventListener('click', () => void toPdf())

  // ───── 저장한 치수 ─────

  const mineSay = (message = '') => {
    $('[data-mine-message]').textContent = message
    $('[data-mine-message]').hidden = !message
  }
  function saveMine() {
    const name = mineName.value.replace(/\s+/g, ' ').trim() || `${number(custom('w'))}×${number(custom('h'))}mm`
    const box = Object.fromEntries(boxes.map((b) => [b, number(custom(b))])) as Sheet
    const at = mine.findIndex((m) => m.name === name)
    if (at < 0 && mine.length >= mostMine) return mineSay(p.mineFull(mostMine))
    if (at < 0) mine.push({ name, box })
    else mine[at] = { name, box }
    showMine()
    per.value = `my:${name}`
    mineName.value = name
    mineSay()
    preview()
    keep()
  }
  $('[data-mine-save]').addEventListener('click', saveMine)
  mineName.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.isComposing || !sheetNow()) return
    event.preventDefault()
    saveMine()
  })
  $('[data-mine-remove]').addEventListener('click', () => {
    mine = mine.filter((m) => `my:${m.name}` !== per.value)
    showMine()
    per.value = 'custom'
    mineName.value = ''
    mineSay()
    preview()
    keep()
    per.focus()
  })
  /** 고른 '저장한 치수'를 칸에 적는다. */
  const takeMine = () => {
    const picked = mine.find((m) => `my:${m.name}` === per.value)
    mineName.value = picked?.name ?? ''
    mineSay()
    if (picked) for (const b of boxes) custom(b).value = String(picked.box[b])
  }
  takeMine()

  per.addEventListener('change', takeMine)
  for (const el of [per, lines]) el.addEventListener('change', () => (preview(), keep()))
  // 저장한 치수를 고치면 저장하기 전까지는 직접 넣은 치수로 본다.
  for (const b of boxes) custom(b).addEventListener('input', () => per.value.startsWith('my:') && (per.value = 'custom'))
  for (const el of [copies, first, title, text, shift('dx'), shift('dy'), ...boxes.map(custom)]) el.addEventListener('input', preview)
  copies.addEventListener('change', () => (copies.value = String(count())))
  first.addEventListener('change', () => (first.value = String(skipped(sheetNow() ?? sheetOf(1)) + 1)))
  $('[data-fill]').addEventListener('click', () => {
    const s = sheetNow()
    if (s) copies.value = String(s.cols * s.rows - skipped(s))
    preview()
  })
  $('[data-print-close]').addEventListener('click', () => dialog.close())
  go.addEventListener('click', start)
  // 닫힌 창에 남은 그림이 인쇄할 그림과 섞이지 않게 비운다.
  dialog.addEventListener('close', () => {
    making++
    paper.replaceChildren()
    keep()
  })
  let down = false
  dialog.addEventListener('pointerdown', (event) => (down = event.target === dialog))
  dialog.addEventListener('click', (event) => {
    if (down && event.target === dialog) dialog.close()
  })
  dialog.style.setProperty('--qp-font', captionFont)

  return {
    /** 기억하기를 끄면 남은 제목과 안내 글도 바로 지운다. */
    forget: keep,
    open(next: PrintItem[], one: boolean, done: () => void, password = '') {
      if (document.querySelector('dialog[open]')) return
      items = next
      single = one
      secret = password.trim()
      printed = done
      $('[data-copies-box]').hidden = !one
      $('[data-name-hint]').hidden = one
      preview()
      dialog.showModal()
      go.focus()
    },
  }
}
