// 인쇄 창: A4 한 장에 몇 개씩, 하나일 때는 몇 장이나. QR은 SVG로 넣어 크게 뽑아도 선명하다.
import type { QrCopy } from './qr-copy.ts'
import { toSvg, type Layout } from './qr-draw.ts'

export type PrintItem = { drawn: Layout; size: number }

const page = { w: 190, h: 276 } // A4에서 바깥 여백 10mm를 뺀 자리(mm)
const pad = 4
const tables: Record<number, [number, number]> = { 1: [1, 1], 2: [1, 2], 4: [2, 2], 6: [2, 3], 9: [3, 3], 12: [3, 4], 20: [4, 5], 30: [5, 6] }
/** 칸 하나가 이보다 작으면 못 읽는 휴대폰이 있다(mm). */
const least = 0.4

/** 이 표에서 QR 무늬(여백 제외) 한 변의 길이(mm) */
export function printedSize(item: PrintItem, per: number): number {
  const [cols, rows] = tables[per]
  const l = item.drawn
  const width = Math.min(page.w / cols - 2 * pad, ((page.h / rows - 2 * pad) * l.width) / l.height)
  return (width * item.size) / l.width
}

export function startPrint(root: HTMLElement, copy: QrCopy) {
  const $ = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
  const dialog = $<HTMLDialogElement>('[data-print-dialog]')
  const per = $<HTMLSelectElement>('[data-per]')
  const copies = $<HTMLInputElement>('[data-copies]')
  const lines = $<HTMLInputElement>('[data-lines]')
  const paper = $('[data-paper]')
  const info = $('[data-print-info]')
  let items: PrintItem[] = []
  let single = true

  const number = () => Math.min(600, Math.max(1, Math.round(Number(copies.value)) || 1))
  const all = () => (single ? Array<PrintItem>(number()).fill(items[0]) : items)

  function sheet(part: PrintItem[], drawn: Map<PrintItem, string>) {
    const [cols, rows] = tables[Number(per.value)]
    const el = document.createElement('div')
    el.className = 'qp-sheet'
    el.style.setProperty('--cols', String(cols))
    el.style.setProperty('--rows', String(rows))
    if (lines.checked && cols * rows > 1) el.dataset.lines = ''
    part.forEach((item, i) => {
      const cell = document.createElement('div')
      if (i % cols < cols - 1) cell.dataset.right = ''
      if (i < cols * (rows - 1)) cell.dataset.bottom = ''
      if (!drawn.has(item)) drawn.set(item, toSvg(item.drawn))
      cell.innerHTML = drawn.get(item)!
      el.append(cell)
    })
    return el
  }

  function preview() {
    const n = Number(per.value)
    const list = all()
    paper.replaceChildren(sheet(list.slice(0, n), new Map()))
    const small = Math.min(...items.map((item) => printedSize(item, n)))
    const thin = items.some((item) => printedSize(item, n) / item.size < least)
    info.textContent = `${copy.printing.pages(Math.ceil(list.length / n))} · ${copy.printing.size(Math.round(small))}${thin ? `\n${copy.printing.tooSmall}` : ''}`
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

  function go() {
    clear()
    const n = Number(per.value)
    const list = all()
    const drawn = new Map<PrintItem, string>()
    out = document.createElement('div')
    out.className = 'qr-print'
    const style = document.createElement('style')
    style.textContent = '@page{size:A4 portrait;margin:0}'
    out.append(style)
    for (let i = 0; i < list.length; i += n) out.append(sheet(list.slice(i, i + n), drawn))
    document.body.append(out)
    document.documentElement.classList.add('qr-printing')
    dialog.close()
    // 로고 그림이 자리 잡은 다음에 인쇄 창을 연다.
    requestAnimationFrame(() => setTimeout(() => window.print(), 50))
  }

  per.addEventListener('change', preview)
  copies.addEventListener('input', preview)
  copies.addEventListener('change', () => (copies.value = String(number())))
  lines.addEventListener('change', preview)
  $('[data-fill]').addEventListener('click', () => {
    copies.value = per.value
    preview()
  })
  $('[data-print-close]').addEventListener('click', () => dialog.close())
  $('[data-print-go]').addEventListener('click', go)
  let down = false
  dialog.addEventListener('pointerdown', (event) => (down = event.target === dialog))
  dialog.addEventListener('click', (event) => {
    if (down && event.target === dialog) dialog.close()
  })

  return {
    open(next: PrintItem[], one: boolean) {
      if (document.querySelector('dialog[open]')) return
      items = next
      single = one
      $('[data-copies-box]').hidden = !one
      preview()
      dialog.showModal()
      $<HTMLButtonElement>('[data-print-go]').focus()
    },
  }
}
