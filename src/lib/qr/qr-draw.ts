// QR코드 그리기. 칸 배열 → 도형(Layout) 하나를 만들고, 캔버스(PNG·JPG·미리보기)와 SVG가 같은 도형을 쓴다.
// 단위는 모두 QR 한 칸.
import type { Bars } from './qr-bars.ts'
import { isBars, type Code } from './qr-core.ts'

export const moduleShapes = ['square', 'round', 'dot'] as const
export type ModuleShape = (typeof moduleShapes)[number]
export const eyeShapes = ['square', 'round', 'circle'] as const
export type EyeShape = (typeof eyeShapes)[number]
export const gradients = ['diagonal', 'down', 'right', 'center'] as const
export type Gradient = (typeof gradients)[number]
export const frames = ['none', 'line', 'band', 'bubble'] as const
export type Frame = (typeof frames)[number]

export type Style = {
  dark: string
  /** 그라데이션의 끝 색. 없으면 한 가지 색 */
  dark2: string | null
  gradient: Gradient
  /** 모서리 눈 색. 없으면 무늬와 같다. */
  eye: string | null
  light: string
  transparent: boolean
  shape: ModuleShape
  eyeShape: EyeShape
  /** 바깥 여백(칸). 표준은 4 */
  margin: number
  frame: Frame
  /** 띠·말풍선에 넣을 글 */
  frameText: string
  /** 테두리 색. 없으면 dark와 같다. */
  frameColor: string | null
}
export const defaultStyle: Style = {
  dark: '#111111', dark2: null, gradient: 'diagonal', eye: null, light: '#ffffff', transparent: false,
  shape: 'square', eyeShape: 'square', margin: 4, frame: 'none', frameText: '', frameColor: null,
}
/** 저장해 둔 모양을 읽는다. 모르는 값은 기본값으로 둔다. */
export function cleanStyle(raw: unknown): Style {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const hex = (v: unknown) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : null)
  const one = <T,>(list: readonly T[], v: unknown, or: T) => (list.includes(v as T) ? (v as T) : or)
  const d = defaultStyle
  return {
    dark: hex(s.dark) ?? d.dark, dark2: hex(s.dark2), gradient: one(gradients, s.gradient, d.gradient), eye: hex(s.eye),
    light: hex(s.light) ?? d.light, transparent: s.transparent === true,
    shape: one(moduleShapes, s.shape, d.shape), eyeShape: one(eyeShapes, s.eyeShape, d.eyeShape), margin: one([2, 4, 6], s.margin, d.margin),
    frame: one(frames, s.frame, d.frame), frameText: typeof s.frameText === 'string' ? s.frameText.slice(0, 30) : '', frameColor: hex(s.frameColor),
  }
}

/** 바로 고르는 모양 */
export const samples = {
  plain: {},
  navy: { dark: '#1b2a5c', shape: 'round', eyeShape: 'round' },
  sea: { dark: '#1d4ed8', dark2: '#0f766e', shape: 'round', eyeShape: 'round' },
  forest: { dark: '#14532d', dark2: '#4d7c0f', gradient: 'down', shape: 'dot', eyeShape: 'round' },
  sunset: { dark: '#b91c1c', dark2: '#7e22ce', shape: 'round', eyeShape: 'circle' },
  plum: { dark: '#6b21a8', dark2: '#be185d', gradient: 'center', shape: 'dot', eyeShape: 'circle' },
  coffee: { dark: '#4a2c1a', light: '#fbf3e4', eyeShape: 'round' },
  band: { frame: 'band' },
  bubble: { dark: '#134e4a', shape: 'round', eyeShape: 'round', frame: 'bubble' },
} as const satisfies Record<string, Partial<Style>>
export type Sample = keyof typeof samples
export type Logo = { image: CanvasImageSource; url: string; width: number; height: number; scale: number }

export type Layout = {
  width: number
  height: number
  style: Style
  /** 무늬(여백 안쪽)의 왼쪽 위 */
  x: number
  y: number
  size: number
  modules: string
  eyes: string
  logo: { x: number; y: number; w: number; h: number; source: Logo } | null
  caption: { size: number; x: number; lines: { text: string; y: number }[] } | null
  frame: { path: string; color: string; text: { value: string; size: number; x: number; y: number; color: string } | null } | null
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

/** 모서리가 둥근 긴 네모(시계 방향, hole이면 반대로) */
function panel(x: number, y: number, w: number, h: number, r: number, hole = false): string {
  const a = `a${n3(r)} ${n3(r)} 0 0 ${hole ? 0 : 1} `
  const [k, j, q] = [n3(w - 2 * r), n3(h - 2 * r), n3(r)]
  return hole
    ? `M${n3(x + r)} ${n3(y)}${a}-${q} ${q}v${j}${a}${q} ${q}h${k}${a}${q} -${q}v-${j}${a}-${q} -${q}Z`
    : `M${n3(x + r)} ${n3(y)}h${k}${a}${q} ${q}v${j}${a}-${q} ${q}h-${k}${a}-${q} -${q}v-${j}${a}${q} -${q}Z`
}

/** 테두리: 안쪽(w×h)이 놓일 자리와 바깥 크기, 도형 */
function frameOf(style: Style, w: number, h: number, measure: Measure) {
  if (style.frame === 'none') return { t: 0, width: w, height: h, frame: null }
  const color = style.frameColor ?? style.dark
  const value = style.frameText.replace(/\s+/g, ' ').trim()
  const bar = w * 0.19
  const words = (y: number) =>
    value ? { value, size: Math.min(bar * 0.52, (w * 0.84) / measure(value)), x: 0, y, color: luminance(color) > 0.4 ? '#111111' : '#ffffff' } : null
  // 글자의 기준선은 띠 한가운데보다 글자 크기의 0.35배 아래
  const put = (t: ReturnType<typeof words>, x: number) => t && { ...t, x, y: t.y + t.size * 0.35 }
  if (style.frame === 'bubble') {
    const side = Math.max(1, w * 0.04)
    const tip = w * 0.05
    const top = h + tip
    const path = `${panel(side, top, w - 2 * side, bar, bar * 0.28)}M${n3(w / 2 - tip * 1.1)} ${n3(top + 0.05)}L${n3(w / 2)} ${n3(h)}L${n3(w / 2 + tip * 1.1)} ${n3(top + 0.05)}Z`
    return { t: 0, width: w, height: top + bar + side, frame: { path, color, text: put(words(top + bar / 2), w / 2) } }
  }
  const t = 1
  const foot = style.frame === 'band' && value ? bar : t
  const width = w + 2 * t
  const height = t + h + foot
  const r = w * 0.07
  const path = panel(0, 0, width, height, r) + panel(t, t, w, h, Math.max(0.5, r - t), true)
  return { t, width, height, frame: { path, color, text: foot > t ? put(words(t + h + (foot - t * 0.4) / 2), width / 2) : null } }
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

/** 너비 안에 글을 나눠 담는다. 큰 글자부터 줄여 보고(가능하면 낱말을 끊지 않게), 가장 작게 해도 넘치면 …으로 줄인다. */
export function fitLines(text: string, width: number, most: number, large: number, small: number, measure: Measure): { size: number; lines: string[] } | null {
  const paragraphs = text.split('\n').map((p) => p.replace(/\s+/g, ' ').trim())
  while (paragraphs.length && !paragraphs[0]) paragraphs.shift()
  while (paragraphs.length && !paragraphs[paragraphs.length - 1]) paragraphs.pop()
  if (!paragraphs.length) return null
  const wrap = (limit: number) =>
    paragraphs.flatMap((p) => {
      const lines: string[] = []
      let line = ''
      for (const word of p.split(' ')) {
        const next = line ? `${line} ${word}` : word
        if (measure(next) <= limit) {
          line = next
          continue
        }
        if (line) lines.push(line)
        line = ''
        // 한 줄보다 긴 낱말은 글자에서 자른다.
        for (const ch of word) {
          if (line && measure(line + ch) > limit) {
            lines.push(line)
            line = ''
          }
          line += ch
        }
      }
      return [...lines, line]
    })
  // 낱말을 끊지 않고 들어가는 크기가 있으면 그것을, 없으면 글자에서 끊는다.
  const longest = Math.max(...paragraphs.flatMap((p) => p.split(' ')).map(measure))
  for (let size = longest * small <= width ? Math.min(large, width / longest) : large; ; size = Math.max(small, size * 0.92)) {
    const lines = wrap(width / size)
    if (lines.length <= most && lines.every((l) => measure(l) <= width / size)) return { size, lines }
    if (size > small) continue
    const kept = lines.slice(0, most)
    if (lines.length > most) kept[most - 1] = `${[...kept[most - 1]].slice(0, -1).join('').trim()}…`
    return { size, lines: kept }
  }
}

// ───────────────────────── 도형 하나로 ─────────────────────────

/** 막대 바코드: 양옆에 10칸을 비우고 아래에 담긴 글자를 적는다. 색 말고 다른 꾸미기는 쓰지 않는다. */
function barLayout(bars: Bars, own: Style, caption: string, measure: Measure): Layout {
  const style: Style = { ...own, dark2: null, eye: null, shape: 'square', frame: 'none' }
  const quiet = 10
  const width = bars.size + 2 * quiet
  const tall = Math.round(Math.min(70, Math.max(26, width * 0.3)))
  const top = 5
  const name = caption.replace(/\s+/g, ' ').trim()
  const room = width * 0.92
  const lines = [bars.text.trim(), ...(name && name !== bars.text ? [name] : [])]
  const size = Math.min(tall * 0.24, ...lines.map((l) => Math.max(tall * 0.13, room / measure(l))))
  const fit = (line: string) => {
    let chars = [...line]
    if (measure(line) * size <= room + 0.01) return line
    while (chars.length > 1 && measure(`${chars.join('')}…`) * size > room) chars = chars.slice(0, -1)
    return `${chars.join('').trim()}…`
  }
  const base = top + tall + size * 0.25
  return {
    width, height: base + size * 1.32 * lines.length + 3, style, frame: null, x: quiet, y: top, size: bars.size, eyes: '', logo: null,
    modules: bars.runs.map(([x, w]) => `M${x} 0h${w}v${tall}h${-w}Z`).join(''),
    caption: { size, x: width / 2, lines: lines.map((text, i) => ({ text: fit(text), y: base + size * (1.32 * i + 1) })) },
  }
}

export function layout(qr: Code, style: Style, logo: Logo | null, caption: string, measure: Measure): Layout {
  if (isBars(qr)) return barLayout(qr, style, caption, measure)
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
  const f = frameOf(style, width, height, measure)
  if (placed) [placed.x, placed.y] = [placed.x + f.t, placed.y + f.t]
  return {
    width: f.width,
    height: f.height,
    style,
    frame: f.frame,
    x: f.t + m,
    y: f.t + m,
    size,
    modules,
    eyes,
    logo: placed,
    caption: words && {
      size: words.size,
      x: f.width / 2,
      lines: words.lines.map((text, i) => ({ text, y: f.t + base + words.size * (1.32 * i + 1) })),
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

/** 그라데이션의 두 점(무늬 자리 기준). center는 가운데에서 바깥으로 */
const span = (g: Gradient, size: number) =>
  g === 'right' ? [0, 0, size, 0] : g === 'down' ? [0, 0, 0, size] : [0, 0, size, size]

function ink(c: CanvasRenderingContext2D, { style: s, size }: Layout): string | CanvasGradient {
  if (!s.dark2) return s.dark
  const half = size / 2
  const [x1, y1, x2, y2] = span(s.gradient, size)
  const g = s.gradient === 'center' ? c.createRadialGradient(half, half, 0, half, half, size * 0.7) : c.createLinearGradient(x1, y1, x2, y2)
  g.addColorStop(0, s.dark)
  g.addColorStop(1, s.dark2)
  return g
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
  if (l.frame) {
    c.fillStyle = l.frame.color
    c.fill(new Path2D(l.frame.path))
  }
  c.save()
  c.translate(l.x, l.y)
  const color = ink(c, l)
  c.fillStyle = color
  c.fill(new Path2D(l.modules))
  c.fillStyle = l.style.eye ?? color
  c.fill(new Path2D(l.eyes))
  c.restore()
  if (l.logo) {
    c.imageSmoothingQuality = 'high'
    c.drawImage(l.logo.source.image, l.logo.x, l.logo.y, l.logo.w, l.logo.h)
  }
  // 아주 작은 글자 크기(칸 단위)는 브라우저가 최소 크기로 바꿀 수 있어 px 단위로 되돌려 그린다.
  c.setTransform(1, 0, 0, 1, p.offset, p.offset)
  c.textAlign = 'center'
  const write = (text: string, size: number, x: number, y: number, color: string) => {
    c.fillStyle = color
    c.font = `600 ${size * p.scale}px ${captionFont}`
    c.fillText(text, x * p.scale, y * p.scale)
  }
  if (l.caption) for (const line of l.caption.lines) write(line.text, l.caption.size, l.caption.x, line.y, l.style.dark)
  const label = l.frame?.text
  if (label) write(label.value, label.size, label.x, label.y, label.color)
}

export function canvasMeasure(): Measure {
  const c = document.createElement('canvas').getContext('2d')!
  c.font = `600 100px ${captionFont}`
  return (text) => c.measureText(text).width / 100
}

// ───────────────────────── SVG ─────────────────────────

const xml = (s: string) =>
  s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')

/** id는 한 문서에 여러 개를 넣을 때 그라데이션 이름이 겹치지 않게 한다. */
export function toSvg(l: Layout, target = 1000, id = 'g'): string {
  const { style: s } = l
  const crisp = s.shape === 'square' ? ' shape-rendering="crispEdges"' : ''
  const height = n3((target * l.height) / l.width)
  const fill = s.dark2 ? `url(#${id})` : xml(s.dark)
  const half = n3(l.size / 2)
  const [x1, y1, x2, y2] = span(s.gradient, l.size)
  const stops = s.dark2 ? `<stop stop-color="${xml(s.dark)}"/><stop offset="1" stop-color="${xml(s.dark2)}"/>` : ''
  const defs = !s.dark2
    ? ''
    : s.gradient === 'center'
      ? `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${half}" cy="${half}" r="${n3(l.size * 0.7)}">${stops}</radialGradient></defs>`
      : `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops}</linearGradient></defs>`
  const words = (text: string, size: number, x: number, y: number, color: string) =>
    `<text x="${n3(x)}" y="${n3(y)}" font-size="${n3(size)}" fill="${xml(color)}">${xml(text)}</text>`
  const label = l.frame?.text
  const lines = [
    ...(l.caption?.lines.map((line) => words(line.text, l.caption!.size, l.caption!.x, line.y, s.dark)) ?? []),
    ...(label ? [words(label.value, label.size, label.x, label.y, label.color)] : []),
  ]
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l.width} ${n3(l.height)}" width="${target}" height="${height}">` +
    (s.transparent ? '' : `<rect width="100%" height="100%" fill="${xml(s.light)}"/>`) +
    defs +
    (l.frame ? `<path fill="${xml(l.frame.color)}" d="${l.frame.path}"/>` : '') +
    `<g transform="translate(${l.x} ${l.y})"><path fill="${fill}"${crisp} d="${l.modules}"/><path fill="${s.eye ? xml(s.eye) : fill}" d="${l.eyes}"/></g>` +
    (l.logo ? `<image x="${n3(l.logo.x)}" y="${n3(l.logo.y)}" width="${n3(l.logo.w)}" height="${n3(l.logo.h)}" href="${xml(l.logo.source.url)}"/>` : '') +
    (lines.length ? `<g font-family="${xml(captionFont)}" font-weight="600" text-anchor="middle">${lines.join('')}</g>` : '') +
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
export type ColorProblem = 'inverted' | 'faint' | 'red'
/** 칸이 배경보다 밝거나, 밝기 차이가 작으면 못 읽는 휴대폰이 있다. */
export function colorProblem(s: Style): ColorProblem | null {
  const light = s.transparent ? '#ffffff' : s.light
  const inks = [s.dark, s.dark2 ?? s.dark, s.eye ?? s.dark]
  if (inks.some((c) => luminance(c) > luminance(light))) return 'inverted'
  return inks.some((c) => contrast(c, light) < 3) ? 'faint' : null
}
/** 바코드 스캐너는 빨간빛을 쓰므로 붉은 막대는 바탕처럼 보인다. */
export function barColorProblem(s: Style): ColorProblem | null {
  const plain = colorProblem({ ...s, dark2: null, eye: null })
  return plain ?? (parseInt(s.dark.slice(1, 3), 16) > 120 ? 'red' : null)
}
