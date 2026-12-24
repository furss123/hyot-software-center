// QR코드 그리기. 칸 배열 → 도형(Layout) 하나를 만들고, 캔버스(PNG·JPG·미리보기)와 SVG가 같은 도형을 쓴다.
// 단위는 모두 QR 한 칸.
import type { Qr } from './qr-core.ts'

export const moduleShapes = ['square', 'round', 'dot'] as const
export type ModuleShape = (typeof moduleShapes)[number]
export const eyeShapes = ['square', 'round', 'circle'] as const
export type EyeShape = (typeof eyeShapes)[number]

export type Style = {
  dark: string
  /** 모서리 눈 색. 없으면 dark와 같다. */
  eye: string | null
  light: string
  transparent: boolean
  shape: ModuleShape
  eyeShape: EyeShape
  /** 바깥 여백(칸). 표준은 4 */
  margin: number
}
export type Logo = { image: CanvasImageSource; url: string; width: number; height: number; scale: number }

export type Layout = {
  width: number
  height: number
  style: Style
  modules: string
  eyes: string
  logo: { x: number; y: number; w: number; h: number; source: Logo } | null
  caption: { size: number; x: number; lines: { text: string; y: number }[] } | null
}

export const captionFont = "'Malgun Gothic', 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif"
/** 글자 크기 1일 때의 너비 */
export type Measure = (text: string) => number

// ───────────────────────── 칸 ─────────────────────────

const steps = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const
const n3 = (v: number) => String(Math.round(v * 1000) / 1000)

/**
 * 이어진 칸의 바깥선을 따라 도형 하나로 만든다(칸 사이에 실금이 생기지 않는다).
 * outer·inner는 튀어나온 모서리와 들어간 모서리를 둥글리는 반지름.
 */
export function outline(on: (x: number, y: number) => boolean, size: number, outer: number, inner: number): string {
  // 채운 칸을 오른쪽에 두고 도는 변. 열쇠는 시작점과 방향(0 → 1 ↓ 2 ← 3 ↑)
  const row = size + 1
  const edges = new Set<number>()
  const key = (x: number, y: number, d: number) => (y * row + x) * 4 + d
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      if (!on(x, y)) continue
      if (!y || !on(x, y - 1)) edges.add(key(x, y, 0))
      if (x === size - 1 || !on(x + 1, y)) edges.add(key(x + 1, y, 1))
      if (y === size - 1 || !on(x, y + 1)) edges.add(key(x + 1, y + 1, 2))
      if (!x || !on(x - 1, y)) edges.add(key(x, y + 1, 3))
    }
  let path = ''
  for (const start of edges) {
    const corners: { x: number; y: number; from: number; to: number }[] = []
    let x = (start >> 2) % row
    let y = Math.floor((start >> 2) / row)
    let d = start & 3
    // Set을 도는 중에 지워도 된다(지운 변은 다시 나오지 않는다).
    while (edges.delete(key(x, y, d))) {
      x += steps[d][0]
      y += steps[d][1]
      // 대각선으로만 닿은 칸은 따로 돈다: 오른쪽으로 꺾기를 먼저 본다.
      const next = [(d + 1) % 4, d, (d + 3) % 4].find((t) => edges.has(key(x, y, t))) ?? (start & 3)
      if (next !== d) corners.push({ x, y, from: d, to: next })
      d = next
    }
    corners.forEach((c, i) => {
      const convex = (c.from + 1) % 4 === c.to
      const r = convex ? outer : inner
      const at = i ? 'L' : 'M'
      if (!r) {
        path += `${at}${c.x} ${c.y}`
        return
      }
      const [fx, fy] = steps[c.from]
      const [tx, ty] = steps[c.to]
      path += `${at}${n3(c.x - fx * r)} ${n3(c.y - fy * r)}A${r} ${r} 0 0 ${convex ? 1 : 0} ${n3(c.x + tx * r)} ${n3(c.y + ty * r)}`
    })
    path += 'Z'
  }
  return path
}

function dots(on: (x: number, y: number) => boolean, size: number, r = 0.5): string {
  let path = ''
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++)
      if (on(x, y)) path += circle(x + 0.5, y + 0.5, r)
  return path
}

const circle = (cx: number, cy: number, r: number, hole = false) =>
  `M${n3(cx - r)} ${n3(cy)}a${r} ${r} 0 1 ${hole ? 0 : 1} ${2 * r} 0a${r} ${r} 0 1 ${hole ? 0 : 1} ${-2 * r} 0Z`

/** 모서리가 둥근 네모. hole이면 반대로 돌아 구멍이 된다. */
function box(x: number, y: number, s: number, r: number, hole = false): string {
  if (!r) return hole ? `M${x} ${y}v${s}h${s}v${-s}Z` : `M${x} ${y}h${s}v${s}h${-s}Z`
  const k = n3(s - 2 * r)
  return hole
    ? `M${n3(x + r)} ${y}a${r} ${r} 0 0 0 ${-r} ${r}v${k}a${r} ${r} 0 0 0 ${r} ${r}h${k}a${r} ${r} 0 0 0 ${r} ${-r}v-${k}a${r} ${r} 0 0 0 ${-r} ${-r}Z`
    : `M${n3(x + r)} ${y}h${k}a${r} ${r} 0 0 1 ${r} ${r}v${k}a${r} ${r} 0 0 1 ${-r} ${r}h-${k}a${r} ${r} 0 0 1 ${-r} ${-r}v-${k}a${r} ${r} 0 0 1 ${r} ${-r}Z`
}

function eye(x: number, y: number, shape: EyeShape): string {
  // 완전한 원이면 기준점이 어긋나게 잡히는 판독기가 있어 아주 둥근 네모로 그린다.
  if (shape === 'circle') return box(x, y, 7, 2.9) + box(x + 1, y + 1, 5, 2, true) + circle(x + 3.5, y + 3.5, 1.5)
  const [a, b, c] = shape === 'round' ? [2, 1.2, 0.9] : [0, 0, 0]
  return box(x, y, 7, a) + box(x + 1, y + 1, 5, b, true) + box(x + 2, y + 2, 3, c)
}

// ───────────────────────── 로고 자리 ─────────────────────────

/** 가운데에 비울 칸(가로·세로 모두 홀수). 로고 비율에 맞추되 너무 길쭉하면 2:1까지만. */
export function logoHole(size: number, scale: number, ratio: number) {
  const a = Math.min(2, Math.max(0.5, ratio))
  const odd = (v: number) => Math.min(size - 18, Math.max(3, 2 * Math.round((v - 1) / 2) + 1))
  return { w: odd(size * scale * Math.sqrt(a)), h: odd((size * scale) / Math.sqrt(a)) }
}

// ───────────────────────── 아래 글자 ─────────────────────────

/** 한 줄에 들어가면 한 줄, 길면 글자를 줄이고, 그래도 길면 두 줄, 더 길면 …으로 줄인다. */
export function captionLines(text: string, width: number, measure: Measure): { size: number; lines: string[] } | null {
  const line = text.replace(/\s+/g, ' ').trim()
  if (!line) return null
  const room = width * 0.92
  const large = width * 0.1
  const small = width * 0.065
  const fit = room / measure(line)
  if (fit >= small) return { size: Math.min(large, fit), lines: [line] }
  const limit = room / small
  const cut = (chars: string[]) => {
    let lo = 1
    let hi = chars.length
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if (measure(chars.slice(0, mid).join('')) <= limit) lo = mid
      else hi = mid - 1
    }
    return lo
  }
  const chars = [...line]
  let at = cut(chars)
  const space = chars.lastIndexOf(' ', at)
  if (space > at * 0.5) at = space
  const first = chars.slice(0, at).join('').trim()
  let second = chars.slice(at).join('').trim()
  if (measure(second) > limit) {
    let rest = [...second]
    while (rest.length > 1 && measure(`${rest.join('')}…`) > limit) rest = rest.slice(0, -1)
    second = `${rest.join('').trim()}…`
  }
  return { size: small, lines: [first, second] }
}

// ───────────────────────── 도형 하나로 ─────────────────────────

export function layout(qr: Qr, style: Style, logo: Logo | null, caption: string, measure: Measure): Layout {
  const { size, on } = qr
  const m = style.margin
  const width = size + 2 * m
  const hole = logo && logoHole(size, logo.scale, logo.width / logo.height)
  const left = hole ? (size - hole.w) / 2 : 0
  const top = hole ? (size - hole.h) / 2 : 0
  const inEye = (x: number, y: number) => (x < 7 && (y < 7 || y >= size - 7)) || (x >= size - 7 && y < 7)
  const inHole = (x: number, y: number) => hole !== null && x >= left && x < left + hole.w && y >= top && y < top + hole.h
  const draw = (x: number, y: number) => on[y][x] && !inEye(x, y) && !inHole(x, y)
  const modules =
    style.shape === 'dot'
      ? dots((x, y) => draw(x, y) && !qr.align(x, y), size) + outline((x, y) => draw(x, y) && qr.align(x, y), size, 0.5, 0.2)
      : style.shape === 'round' ? outline(draw, size, 0.5, 0.2) : outline(draw, size, 0, 0)
  const eyes = eye(0, 0, style.eyeShape) + eye(size - 7, 0, style.eyeShape) + eye(0, size - 7, style.eyeShape)

  let placed: Layout['logo'] = null
  if (logo && hole) {
    const fit = Math.min((hole.w - 1) / logo.width, (hole.h - 1) / logo.height)
    const w = logo.width * fit
    const h = logo.height * fit
    placed = { x: m + (size - w) / 2, y: m + (size - h) / 2, w, h, source: logo }
  }

  const words = captionLines(caption, width, measure)
  // 여백이 넓으면 글자를 QR 가까이 당긴다.
  const gap = Math.max(1.2, Math.min(m, 2.2))
  const base = m + size + gap
  const height = words ? base + words.size * 1.32 * words.lines.length + Math.max(1, width * 0.035) : width
  return {
    width,
    height,
    style,
    modules,
    eyes,
    logo: placed,
    caption: words && {
      size: words.size,
      x: width / 2,
      lines: words.lines.map((text, i) => ({ text, y: base + words.size * (1.32 * i + 1) })),
    },
  }
}

// ───────────────────────── 캔버스 ─────────────────────────

/** target px에 맞춘 한 칸 크기와 전체 크기. 칸을 정수 px로 맞추고 남는 px은 여백으로 돌려 칸 경계가 번지지 않는다. */
export function pixels(l: Pick<Layout, 'width' | 'height'>, target: number, least = 3) {
  const scale = Math.max(least, Math.floor(target / l.width))
  const width = Math.max(target, scale * l.width)
  const extra = width - scale * l.width
  const offset = Math.floor(extra / 2)
  return { scale, width, height: Math.ceil(l.height * scale) + extra, offset }
}

export function drawCanvas(canvas: HTMLCanvasElement, l: Layout, target: number, solid = false, least = 3): void {
  const p = pixels(l, target, least)
  canvas.width = p.width
  canvas.height = p.height
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  if (!l.style.transparent || solid) {
    c.fillStyle = l.style.transparent ? '#ffffff' : l.style.light
    c.fillRect(0, 0, p.width, p.height)
  }
  c.translate(p.offset, p.offset)
  c.scale(p.scale, p.scale)
  c.save()
  c.translate(l.style.margin, l.style.margin)
  c.fillStyle = l.style.dark
  c.fill(new Path2D(l.modules))
  c.fillStyle = l.style.eye ?? l.style.dark
  c.fill(new Path2D(l.eyes))
  c.restore()
  if (l.logo) {
    c.imageSmoothingQuality = 'high'
    c.drawImage(l.logo.source.image, l.logo.x, l.logo.y, l.logo.w, l.logo.h)
  }
  if (l.caption) {
    // 아주 작은 글자 크기(칸 단위)는 브라우저가 최소 크기로 바꿀 수 있어 px 단위로 되돌려 그린다.
    c.setTransform(1, 0, 0, 1, p.offset, p.offset)
    c.fillStyle = l.style.dark
    c.font = `600 ${l.caption.size * p.scale}px ${captionFont}`
    c.textAlign = 'center'
    for (const line of l.caption.lines) c.fillText(line.text, l.caption.x * p.scale, line.y * p.scale)
  }
}

export function canvasMeasure(): Measure {
  const c = document.createElement('canvas').getContext('2d')!
  c.font = `600 100px ${captionFont}`
  return (text) => c.measureText(text).width / 100
}

// ───────────────────────── SVG ─────────────────────────

const xml = (s: string) =>
  s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')

export function toSvg(l: Layout, target = 1000): string {
  const { style: s } = l
  const crisp = s.shape === 'square' ? ' shape-rendering="crispEdges"' : ''
  const height = n3((target * l.height) / l.width)
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l.width} ${n3(l.height)}" width="${target}" height="${height}">` +
    (s.transparent ? '' : `<rect width="100%" height="100%" fill="${xml(s.light)}"/>`) +
    `<g transform="translate(${s.margin} ${s.margin})"><path fill="${xml(s.dark)}"${crisp} d="${l.modules}"/><path fill="${xml(s.eye ?? s.dark)}" d="${l.eyes}"/></g>` +
    (l.logo ? `<image x="${n3(l.logo.x)}" y="${n3(l.logo.y)}" width="${n3(l.logo.w)}" height="${n3(l.logo.h)}" href="${xml(l.logo.source.url)}"/>` : '') +
    (l.caption
      ? `<g fill="${xml(s.dark)}" font-family="${xml(captionFont)}" font-weight="600" font-size="${n3(l.caption.size)}" text-anchor="middle">` +
        l.caption.lines.map((line) => `<text x="${n3(l.caption!.x)}" y="${n3(line.y)}">${xml(line.text)}</text>`).join('') +
        '</g>'
      : '') +
    '</svg>'
  )
}

// ───────────────────────── 색 ─────────────────────────

/** #rrggbb → 상대 밝기(WCAG) */
export function luminance(hex: string): number {
  const v = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]
}
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
export type ColorProblem = 'inverted' | 'faint'
/** 칸이 배경보다 밝거나, 밝기 차이가 작으면 못 읽는 휴대폰이 있다. */
export function colorProblem(s: Style): ColorProblem | null {
  const light = s.transparent ? '#ffffff' : s.light
  const inks = [s.dark, s.eye ?? s.dark]
  if (inks.some((c) => luminance(c) > luminance(light))) return 'inverted'
  return inks.some((c) => contrast(c, light) < 3) ? 'faint' : null
}
