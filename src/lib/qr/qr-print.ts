// 인쇄 창: A4를 똑같이 나누거나 라벨지 칸에 맞춘다. QR은 SVG로 넣어 크게 뽑아도 선명하다.
import type { QrCopy } from './qr-copy.ts'
import { captionFont, fitLines, toSvg, type Layout, type Measure } from './qr-draw.ts'

export type PrintItem = { name: string; drawn: Layout; size: number }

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
/** 칸 하나가 이보다 작으면 못 읽는 휴대폰이 있다(mm). */
const least = 0.4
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
  const side = has && sheet.w / sheet.h >= 1.45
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

export function startPrint(root: HTMLElement, copy: QrCopy, measure: Measure) {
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
  const paper = $('[data-paper]')
  const info = $('[data-print-info]')
  const custom = (name: Box) => $<HTMLInputElement>(`[data-box="${name}"]`)
  const shift = (name: 'dx' | 'dy') => $<HTMLInputElement>(`[data-shift="${name}"]`)
  let items: PrintItem[] = []
  let single = true

  // 라벨지 치수와 위치 맞추기는 프린터마다 한 번만 맞추면 되도록 기억한다(내용은 기억하지 않는다).
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}')
    if (typeof saved.per === 'string' && [...per.options].some((o) => o.value === saved.per)) per.value = saved.per
    if (typeof saved.lines === 'boolean') lines.checked = saved.lines
    for (const name of boxes) if (Number.isFinite(saved.box?.[name])) custom(name).value = String(saved.box[name])
    for (const name of ['dx', 'dy'] as const) if (Number.isFinite(saved[name])) shift(name).value = String(saved[name])
  } catch {}
  const number = (el: HTMLInputElement) => (el.value.trim() ? Number(el.value) : NaN)
  const keep = () => {
    try {
      const box = Object.fromEntries(boxes.map((name) => [name, number(custom(name))]))
      localStorage.setItem(key, JSON.stringify({ per: per.value, lines: lines.checked, box, dx: number(shift('dx')) || 0, dy: number(shift('dy')) || 0 }))
    } catch {}
  }

  /** 제목과 안내 글의 {이름}에는 그 QR의 이름을 넣는다. */
  const named = (el: { value: string }, item: PrintItem) => el.value.replace(/\{\s*(?:이름|name)\s*\}/gi, () => item.name)
  const isLabel = () => !(per.value in tables)
  /** 지금 고른 종이. 직접 넣은 치수가 A4를 벗어나면 null */
  function sheetNow(): Sheet | null {
    if (!isLabel()) return sheetOf(Number(per.value))
    const s = per.value === 'custom' ? (Object.fromEntries(boxes.map((name) => [name, number(custom(name))])) as Sheet) : labels[per.value]
    const good =
      boxes.every((name) => Number.isFinite(s[name]) && s[name] >= 0) && Number.isInteger(s.cols) && Number.isInteger(s.rows) &&
      s.cols >= 1 && s.rows >= 1 && s.cols <= 20 && s.rows <= 40 && s.w >= 8 && s.h >= 8 &&
      s.left + s.cols * s.w + (s.cols - 1) * s.gx <= 210.5 && s.top + s.rows * s.h + (s.rows - 1) * s.gy <= 297.5
    if (!good) return null
    const move = (name: 'dx' | 'dy') => Math.min(20, Math.max(-20, number(shift(name)) || 0))
    return { ...s, left: s.left + move('dx'), top: s.top + move('dy') }
  }
  const clamp = (el: HTMLInputElement, most: number) => Math.min(most, Math.max(1, Math.round(Number(el.value)) || 1))
  const count = () => clamp(copies, 600)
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
    $('[data-custom-box]').hidden = per.value !== 'custom'
    const s = sheetNow()
    go.disabled = !s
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
      return { width, module: width / item.size }
    })
    const thin = sizes.some((z) => z.module < least)
    info.textContent = [
      `${p.pages(Math.ceil(list.length / n))} · ${p.size(Math.round(Math.min(...sizes.map((z) => z.width))))}`,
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

  for (const el of [per, lines]) el.addEventListener('change', () => (preview(), keep()))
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
    open(next: PrintItem[], one: boolean, done: () => void) {
      if (document.querySelector('dialog[open]')) return
      items = next
      single = one
      printed = done
      $('[data-copies-box]').hidden = !one
      $('[data-name-hint]').hidden = one
      preview()
      dialog.showModal()
      go.focus()
    },
  }
}
