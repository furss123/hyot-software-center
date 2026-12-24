// 인쇄 디자인 20가지. 용지 바탕·자리 그림·표 색을 정한다. 자리 놓기와 글자 크기는 print.ts가 맡는다.
// 길이는 모두 mm. 데스크톱 앱과 웹판(홈페이지/src/lib/seats-designs.ts)이 같은 파일이다.

export const designGroups = {
  clean: ['table', 'desk', 'minimal', 'pastel', 'poster'],
  modern: ['swiss', 'pop', 'aurora', 'subway', 'night'],
  classroom: ['chalk', 'notebook', 'wood', 'postit', 'badge'],
  fun: ['animal', 'wanted', 'game', 'plane', 'chat'],
} as const
export type DesignGroup = keyof typeof designGroups
export type PrintDesign = (typeof designGroups)[DesignGroup][number]
export const printDesigns = Object.values(designGroups).flat() as PrintDesign[]

/** 재미 디자인에 들어가는 짧은 말 */
export type DesignWords = {
  wanted: string
  reward: string
  prizes: string[]
  jobs: string[]
  chats: string[]
  /** 칠판·교탁 옆에 붙는 말 */
  fronts: Partial<Record<PrintDesign, string>>
}

export type Cell = {
  w: number
  h: number
  /** 자리마다 다른 그림을 고를 때 쓰는 차례 */
  i: number
  row: number
  col: number
  desk: number
  no: string
  empty: boolean
  teacher: boolean
}

export type Spec = {
  /** 용지 여백 [위, 오른쪽, 아래, 왼쪽] */
  pad: [number, number, number, number]
  title: number
  front: number
  /** 칠판·교탁 너비(배치도 너비에 대한 비율). seat이면 자리 하나만큼 */
  frontW: number | 'seat'
  frontGap: number
  deskGap: number
  rowGap: number
  /** 한 책상 안에서 자리 사이를 띄우는 길이 */
  split: number
  maxSeat: number
  /** 이름 크기의 한도(글자 칸 높이에 대한 비율) */
  font: number
  /** 글꼴 폭(기본 글꼴에 대한 비율) */
  narrow?: number
  /** 번호를 이름 앞에 한 줄로 / 따로 적은 칸에 / 그림 안에 */
  no: 'inline' | 'corner' | 'art'
  /** 이름에 대한 번호의 크기 */
  noScale: number
  /** 글자 칸 바깥 여백(자리에 대한 비율) [위, 오른쪽, 아래, 왼쪽] */
  inset?: [number, number, number, number]
  left?: boolean
  /** 바탕까지 칠해 잉크를 많이 쓰는 디자인 */
  ink?: boolean
  page?: (w: number, h: number) => string
  room?: (r: { w: number; h: number; rows: number; seatH: number; rowGap: number }) => string
  frontArt?: (w: number, h: number) => string
  art?: (cell: Cell, words: DesignWords) => string
}

const n = (value: number) => String(Math.round(value * 100) / 100)
const svg = (w: number, h: number, body: string, cls = 'ps-art') => `<svg class="${cls}" viewBox="0 0 ${n(w)} ${n(h)}" aria-hidden="true">${body}</svg>`
const rect = (x: number, y: number, w: number, h: number, r: number, attrs: string) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" ${attrs}/>`
const circle = (x: number, y: number, r: number, attrs: string) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" ${attrs}/>`
const path = (d: string, attrs: string) => `<path d="${d}" ${attrs}/>`
const pick = <T,>(list: readonly T[], i: number) => list[((i % list.length) + list.length) % list.length]
const text = (x: number, y: number, size: number, body: string, attrs: string) =>
  `<text x="${n(x)}" y="${n(y)}" font-size="${n(size)}" ${attrs}>${body.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`

/** 늘 같은 모양이 나오는 난수(미리 보기와 인쇄가 달라지지 않게) */
function random(seed: number) {
  let s = (seed * 7919 + 104729) % 2147483647
  return () => (s = (s * 48271) % 2147483647) / 2147483647
}

/** 손으로 그은 네모 */
function sketch(w: number, h: number, seed: number, wobble = 0.5) {
  const r = random(seed + 1)
  const j = () => (r() - 0.5) * 2 * wobble
  const line = (x1: number, y1: number, x2: number, y2: number) =>
    `M${n(x1 + j())} ${n(y1 + j())}Q${n((x1 + x2) / 2 + j())} ${n((y1 + y2) / 2 + j() * 1.4)} ${n(x2 + j())} ${n(y2 + j())}`
  return line(0, 0, w, 0) + line(w, 0, w, h) + line(w, h, 0, h) + line(0, h, 0, 0)
}

const paper: Spec['pad'] = [10, 10, 10, 10]
const base = { pad: paper, title: 13, front: 9, frontW: 0.32, frontGap: 6, deskGap: 6, rowGap: 4.5, split: 0, maxSeat: 34, font: 0.42, no: 'inline', noScale: 0.8 } satisfies Spec

const lineColors = ['#0052a4', '#00a84d', '#ef7c1c', '#00a5de', '#996cac', '#cd7c2f', '#747f00', '#e6186c']
const popColors = ['#ffd43b', '#ff8fab', '#6ee7f2', '#b8f26b', '#c4a7ff', '#ffab5e']
const noteColors = ['#fff08a', '#ffc2d4', '#bfe8ff', '#c9f2b2', '#ffd7a3']

type Animal = { fur: string; dark: string; ears: 'cat' | 'round' | 'rabbit' | 'frog' | 'chick' | 'pig' | 'none'; face: string }
const animals: Animal[] = [
  { fur: '#ffc987', dark: '#6b3f16', ears: 'cat', face: 'cat' },
  { fur: '#d9b08c', dark: '#5a3a22', ears: 'round', face: 'bear' },
  { fur: '#ffe0ea', dark: '#8a4660', ears: 'rabbit', face: 'rabbit' },
  { fur: '#b9e59a', dark: '#2f6420', ears: 'frog', face: 'frog' },
  { fur: '#ffe873', dark: '#7a5600', ears: 'chick', face: 'chick' },
  { fur: '#ffc4c8', dark: '#97434e', ears: 'pig', face: 'pig' },
  { fur: '#f6f6f6', dark: '#26262b', ears: 'round', face: 'panda' },
  { fur: '#cfd8e6', dark: '#3d4b63', ears: 'cat', face: 'cat' },
]

function animalArt({ w, h, row, col, empty }: Cell) {
  if (empty) return svg(w, h, rect(0.4, h * 0.2, w - 0.8, h * 0.78, h * 0.26, 'fill="none" stroke="#cfcfd4" stroke-width=".4" stroke-dasharray="1.6 1.2"'))
  const a = pick(animals, col * 3 + row * 5)
  const top = h * 0.2
  const bodyH = h * 0.78
  const u = Math.min(w, h * 1.3) / 10
  const cx = w / 2
  const stroke = `stroke="${a.dark}" stroke-width=".55" stroke-linejoin="round" stroke-linecap="round"`
  const fill = `fill="${a.fur}" ${stroke}`
  const earFill = a.face === 'panda' ? `fill="${a.dark}" ${stroke}` : fill
  let ears = ''
  for (const side of [-1, 1]) {
    const x = cx + side * w * 0.3
    if (a.ears === 'cat')
      ears += path(`M${n(x - 1.5 * u)} ${n(top + 1.6 * u)}L${n(x + side * 0.7 * u)} ${n(top - h * 0.17)}L${n(x + 1.5 * u)} ${n(top + 1.6 * u)}Z`, earFill)
    else if (a.ears === 'round') ears += circle(x, top + 0.2 * u, 1.35 * u, earFill)
    else if (a.ears === 'frog') ears += circle(x * 0.7 + cx * 0.3, top + 0.35 * u, 1.35 * u, fill)
    else if (a.ears === 'pig')
      ears += path(`M${n(x - 1.2 * u)} ${n(top + 1.2 * u)}Q${n(x + side * 0.4 * u)} ${n(top - h * 0.24)} ${n(x + side * 1.5 * u)} ${n(top + 0.8 * u)}Z`, earFill)
    else if (a.ears === 'rabbit')
      ears +=
        `<g transform="rotate(${side * 10} ${n(cx + side * 1.6 * u)} ${n(top)})">` +
        `<ellipse cx="${n(cx + side * 1.6 * u)}" cy="${n(top)}" rx="${n(0.95 * u)}" ry="${n(h * 0.19)}" ${fill}/>` +
        `<ellipse cx="${n(cx + side * 1.6 * u)}" cy="${n(top)}" rx="${n(0.42 * u)}" ry="${n(h * 0.12)}" fill="#ff9dbb"/></g>`
  }
  if (a.ears === 'chick') ears = path(`M${n(cx)} ${n(top + 0.3)}q${n(-1.4 * u)} ${n(-1.2 * u)} ${n(-0.7 * u)} ${n(-1.7 * u)}q${n(0.7 * u)} ${n(0.1 * u)} ${n(0.7 * u)} ${n(1.7 * u)}q${n(0.2 * u)} ${n(-1.7 * u)} ${n(1.1 * u)} ${n(-1.5 * u)}q${n(0.3 * u)} ${n(0.8 * u)} ${n(-1.1 * u)} ${n(1.5 * u)}`, fill)
  const eyeY = a.ears === 'frog' ? top + 0.35 * u : top + bodyH * 0.21
  const eyeX = a.ears === 'frog' ? w * 0.21 : 1.75 * u
  let face = ''
  for (const side of [-1, 1]) {
    if (a.face === 'panda') face += `<ellipse cx="${n(cx + side * eyeX)}" cy="${n(eyeY + 0.1 * u)}" rx="${n(0.85 * u)}" ry="${n(0.72 * u)}" fill="${a.dark}"/>`
    face += circle(cx + side * eyeX, eyeY, 0.42 * u, `fill="${a.face === 'panda' ? '#fff' : a.dark}"`)
    if (a.face !== 'panda') face += circle(cx + side * eyeX + 0.14 * u, eyeY - 0.14 * u, 0.14 * u, 'fill="#fff"')
    if (a.face !== 'frog') face += `<ellipse cx="${n(cx + side * 3 * u)}" cy="${n(eyeY + 0.75 * u)}" rx="${n(0.6 * u)}" ry="${n(0.34 * u)}" fill="#ff8f8f" opacity=".55"/>`
    if (a.face === 'cat')
      face += path(`M${n(cx + side * 3.8 * u)} ${n(eyeY + 0.3 * u)}l${n(side * 1.3 * u)} ${n(-0.25 * u)}M${n(cx + side * 3.8 * u)} ${n(eyeY + 0.85 * u)}l${n(side * 1.3 * u)} ${n(0.15 * u)}`, `fill="none" ${stroke}`)
  }
  const my = eyeY + 0.6 * u
  const mouth = `fill="none" ${stroke}`
  if (a.face === 'pig')
    face += `<ellipse cx="${n(cx)}" cy="${n(my)}" rx="${n(0.95 * u)}" ry="${n(0.62 * u)}" fill="#ff9da6" ${stroke}/>` + circle(cx - 0.32 * u, my, 0.15 * u, `fill="${a.dark}"`) + circle(cx + 0.32 * u, my, 0.15 * u, `fill="${a.dark}"`)
  else if (a.face === 'chick') face += path(`M${n(cx - 0.75 * u)} ${n(my - 0.1 * u)}L${n(cx)} ${n(my - 0.5 * u)}L${n(cx + 0.75 * u)} ${n(my - 0.1 * u)}L${n(cx)} ${n(my + 0.5 * u)}Z`, `fill="#ff9a3c" ${stroke}`)
  else if (a.face === 'frog') face += path(`M${n(cx - 1.9 * u)} ${n(top + bodyH * 0.24)}Q${n(cx)} ${n(top + bodyH * 0.24 + 1.5 * u)} ${n(cx + 1.9 * u)} ${n(top + bodyH * 0.24)}`, mouth)
  else
    face +=
      `<ellipse cx="${n(cx)}" cy="${n(my - 0.15 * u)}" rx="${n(0.36 * u)}" ry="${n(0.25 * u)}" fill="${a.dark}"/>` +
      path(`M${n(cx - 0.8 * u)} ${n(my + 0.3 * u)}q${n(0.4 * u)} ${n(0.45 * u)} ${n(0.8 * u)} 0q${n(0.4 * u)} ${n(0.45 * u)} ${n(0.8 * u)} 0`, mouth)
  return svg(w, h, ears + rect(0.4, top, w - 0.8, bodyH, h * 0.26, fill) + face)
}

const cloud = (x: number, y: number, s: number) =>
  `<g fill="#fff" opacity=".85">${circle(x, y, 5 * s, '')}${circle(x + 6 * s, y - 2.6 * s, 6.4 * s, '')}${circle(x + 13 * s, y, 5 * s, '')}${rect(x - 4 * s, y - 0.5 * s, 21 * s, 5.4 * s, 2.7 * s, '')}</g>`

export const specs: Record<PrintDesign, Spec> = {
  /* ───── 깔끔 ───── */
  table: { ...base, title: 12, front: 12, frontW: 'seat', frontGap: 5, deskGap: 3, rowGap: 0, font: 0.36, noScale: 1, maxSeat: 34 },
  desk: { ...base },
  minimal: { ...base, title: 16, front: 6, frontW: 1, frontGap: 5, deskGap: 9, rowGap: 3, split: 4, font: 0.46, noScale: 0.62 },
  pastel: { ...base, split: 1.2 },
  poster: { ...base, title: 15, front: 9, frontW: 1, frontGap: 4, deskGap: 4, rowGap: 3, font: 0.62, no: 'corner', noScale: 0, inset: [0.2, 0.02, 0.02, 0.02], maxSeat: 40 },

  /* ───── 세련 ───── */
  swiss: { ...base, title: 21, front: 8, frontW: 1, frontGap: 5, deskGap: 7, rowGap: 3.5, split: 3, font: 0.66, no: 'corner', noScale: 0, inset: [0.32, 0, 0.02, 0], left: true },
  pop: {
    ...base, title: 16, front: 11, frontW: 0.36, frontGap: 6, deskGap: 6, rowGap: 5, split: 3, font: 0.46, narrow: 0.92, ink: true,
    page: (w, h) => {
      let dots = ''
      for (let y = 4; y < h; y += 7) for (let x = (Math.round(y / 7) % 2) * 3.5 + 3; x < w; x += 7) dots += circle(x, y, 0.45, '')
      return `<g fill="#e9c98f">${dots}</g>`
    },
  },
  aurora: { ...base, title: 14, split: 1.6, ink: true },
  subway: {
    ...base, title: 14, front: 9, deskGap: 8, rowGap: 14, split: 4, maxSeat: 19, font: 0.5, no: 'corner', noScale: 0, inset: [0.06, 0.09, 0.06, 0.31],
    room: ({ w, rows, seatH, rowGap }) =>
      Array.from({ length: rows }, (_, row) => {
        const y = row * (seatH + rowGap) + seatH / 2
        const next = y + seatH + rowGap
        const turn = row < rows - 1 ? (row % 2 ? path(`M0 ${n(y)}H-2.6V${n(next)}H0`, '') : path(`M${n(w)} ${n(y)}H${n(w + 2.6)}V${n(next)}H${n(w)}`, '')) : ''
        return `<g fill="none" stroke-width="2.6" stroke-linejoin="round" stroke="${pick(lineColors, row)}">${path(`M0 ${n(y)}H${n(w)}`, '')}</g><g fill="none" stroke-width="1.5" stroke-linejoin="round" stroke="#c9ccd3">${turn}</g>`
      }).join(''),
  },
  night: { ...base, title: 14, split: 2, ink: true },

  /* ───── 교실 ───── */
  chalk: {
    ...base, pad: [15, 16, 15, 16], title: 13, front: 9, frontGap: 5, rowGap: 4, font: 0.52, narrow: 0.94, ink: true,
    page: (w, h) => {
      const r = random(5)
      let dust = ''
      for (let i = 0; i < 26; i++) {
        const x = 20 + r() * (w - 70)
        const y = 14 + r() * (h - 30)
        dust += path(`M${n(x)} ${n(y)}q${n(12 + r() * 16)} ${n((r() - 0.5) * 10)} ${n(30 + r() * 24)} ${n((r() - 0.5) * 6)}`, `stroke-width="${n(3 + r() * 6)}"`)
      }
      return (
        rect(0, 0, w, h, 0, 'fill="#b98550"') +
        rect(1.2, 1.2, w - 2.4, h - 2.4, 1.5, 'fill="none" stroke="#9a6936" stroke-width=".7"') +
        rect(7, 7, w - 14, h - 14, 1.2, 'fill="#2c5a49" stroke="#7d5328" stroke-width="1"') +
        `<g fill="none" stroke="#fff" stroke-linecap="round" opacity=".028">${dust}</g>` +
        rect(w * 0.62, h - 8.4, 24, 2.6, 0.8, 'fill="#f4f1ea"') + rect(w * 0.62 + 27, h - 8, 11, 1.9, 0.9, 'fill="#ffd66b"') + rect(w * 0.62 + 40, h - 8, 8, 1.9, 0.9, 'fill="#ff9db0"')
      )
    },
    frontArt: (w, h) => svg(w, h, path(sketch(w, h, 77), 'fill="none" stroke="#ffe08a" stroke-width=".6" stroke-linecap="round"')),
    art: ({ w, h, i, empty }) =>
      svg(w, h, path(sketch(w, h, i), `fill="none" stroke="#fff" stroke-width=".55" stroke-linecap="round" opacity="${empty ? 0.35 : 0.9}"`) + path(sketch(w, h, i + 300, 0.7), 'fill="none" stroke="#fff" stroke-width=".3" stroke-linecap="round" opacity=".35"')),
  },
  notebook: {
    ...base, pad: [10, 11, 9, 25], title: 14, front: 9, split: 2.4, font: 0.52, narrow: 0.94,
    page: (w, h) => {
      let out = rect(0, 0, w, h, 0, 'fill="#fffdf6"')
      for (let y = 17; y < h; y += 7.4) out += path(`M0 ${n(y)}H${n(w)}`, 'stroke="#c3dbee" stroke-width=".28"')
      out += path(`M20 0V${n(h)}M20.9 0V${n(h)}`, 'stroke="#f1a3a3" stroke-width=".3"')
      for (let y = 11; y < h; y += 13.4)
        out += circle(9, y, 2.1, 'fill="#dcdcdc" stroke="#bdbdbd" stroke-width=".3"') + path(`M-1 ${n(y - 1.2)}C3 ${n(y - 4.2)} 9.4 ${n(y - 3.6)} 9 ${n(y)}`, 'fill="none" stroke="#8d939c" stroke-width="1.1" stroke-linecap="round"')
      return out
    },
    frontArt: (w, h) => svg(w, h, path(sketch(w, h, 21), 'fill="#fff" stroke="#24408e" stroke-width=".55" stroke-linecap="round"')),
    art: ({ w, h, i, desk, empty }) => {
      const r = random(i + 40)
      const color = pick(['#fff06b', '#ffb8d2', '#b9f0c0', '#b8e3ff', '#ffd59b'], desk)
      const y = h * 0.56
      const marker = empty ? '' : path(`M${n(w * 0.12)} ${n(y + r())}Q${n(w / 2)} ${n(y - 1 + r() * 2)} ${n(w * 0.88)} ${n(y + r() - 0.5)}`, `fill="none" stroke="${color}" stroke-width="${n(h * 0.36)}" stroke-linecap="round" opacity=".85"`)
      return svg(w, h, rect(0, 0, w, h, 0, 'fill="#fffdf6"') + marker + path(sketch(w, h, i, 0.6), `fill="none" stroke="#24408e" stroke-width=".5" stroke-linecap="round" opacity="${empty ? 0.4 : 1}"`))
    },
  },
  wood: {
    ...base, title: 13, front: 10, frontGap: 6, deskGap: 7, rowGap: 6, font: 0.46, narrow: 0.92, ink: true, inset: [0.02, 0.03, 0.02, 0.03],
    page: (w, h) => {
      let out = rect(0, 0, w, h, 0, 'fill="#f6efe2"')
      for (let y = 0; y < h; y += 10.5) {
        out += path(`M0 ${n(y)}H${n(w)}`, 'stroke="#e6d9c2" stroke-width=".35"')
        for (let x = (Math.round(y / 10.5) % 3) * 22; x < w; x += 66) out += path(`M${n(x)} ${n(y)}v10.5`, 'stroke="#e6d9c2" stroke-width=".35"')
      }
      return out
    },
    art: ({ w, h, i, empty, teacher }) => {
      const r = random(i + 9)
      const back = teacher ? -2.6 : h - 2.2
      let grain = ''
      for (let k = 1; k < 5; k++) grain += path(`M1.5 ${n((h * k) / 5 + r())}q${n(w * 0.25)} ${n(r() * 2 - 1)} ${n(w * 0.5)} 0t${n(w * 0.5 - 3)} 0`, '')
      const things = [
        `<g transform="rotate(-24 ${n(w - 5)} 4)">${rect(w - 8.6, 3.2, 6, 1.15, 0.2, 'fill="#ffcf33"')}${path(`M${n(w - 8.6)} 3.2l-1.5 .57l1.5 .57Z`, 'fill="#4a3a2a"')}${rect(w - 2.6, 3.2, 1, 1.15, 0.2, 'fill="#ff8fa0"')}</g>`,
        rect(w - 6, 1.8, 4, 2.4, 0.5, 'fill="#fff"') + rect(w - 6, 1.8, 2.4, 2.4, 0.5, 'fill="#4b8df0"'),
        `<g transform="rotate(8 4 4)">${rect(1.8, 1.7, 5.4, 3.9, 0.4, 'fill="#e8604c"')}${rect(2.6, 2.5, 3.8, 0.9, 0.2, 'fill="#fff"')}</g>`,
        circle(w - 3.8, 3.7, 1.9, 'fill="#fff"') + circle(w - 3.8, 3.7, 1.25, 'fill="#8a5a33"'),
        '', '', '',
      ]
      return svg(
        w, h,
        rect(w * 0.27, back, w * 0.46, 4.8, 1.6, 'fill="#5f86b3" stroke="#41658f" stroke-width=".4"') +
          rect(0.5, 0.8, w - 1, h - 0.6, 1.5, 'fill="#b98249"') +
          rect(0.5, 0, w - 1, h - 1, 1.5, 'fill="#eec48d" stroke="#c08a50" stroke-width=".4"') +
          `<g fill="none" stroke="#dcab6f" stroke-width=".3">${grain}</g>` + (empty ? '' : pick(things, Math.floor(r() * 70))),
      )
    },
  },
  postit: {
    ...base, title: 14, front: 10, frontGap: 6, deskGap: 7, rowGap: 5.5, split: 3.4, font: 0.52, narrow: 0.94, ink: true, inset: [0.12, 0.04, 0.04, 0.04],
    page: (w, h) => {
      const r = random(3)
      let out = rect(0, 0, w, h, 0, 'fill="#d8ae78"')
      for (let i = 0; i < 520; i++) out += circle(r() * w, r() * h, 0.25 + r() * 0.75, `fill="${r() < 0.5 ? '#c4955c' : '#e6c393'}"`)
      return out + rect(1.5, 1.5, w - 3, h - 3, 1, 'fill="none" stroke="#8d6135" stroke-width="3"')
    },
    art: ({ w, h, i, empty }) => {
      const r = random(i + 17)
      const color = empty ? '#efe6d3' : pick(noteColors, Math.floor(r() * 50))
      const pin = pick(['#e5484d', '#2f7be0', '#22a06b', '#f0a500'], Math.floor(r() * 40))
      return `<div class="ps-art" style="transform:rotate(${n((r() - 0.5) * 4)}deg)">${svg(
        w, h,
        path(`M.7 1H${n(w + 0.5)}V${n(h + 0.9)}H.7Z`, 'fill="#8a6234" opacity=".35"') +
          path(`M0 0H${n(w)}V${n(h - 4)}L${n(w - 4)} ${n(h)}H0Z`, `fill="${color}"`) + path(`M${n(w)} ${n(h - 4)}H${n(w - 4)}V${n(h)}Z`, 'fill="#000" opacity=".13"') +
          (empty ? '' : circle(w / 2 + 0.35, 1.9, 1.35, 'fill="#000" opacity=".2"') + circle(w / 2, 1.4, 1.35, `fill="${pin}"`) + circle(w / 2 - 0.4, 1, 0.4, 'fill="#fff" opacity=".8"')),
      )}</div>`
    },
  },
  badge: {
    ...base, title: 14, deskGap: 7, rowGap: 5, split: 3, font: 0.56, narrow: 0.92, no: 'art', noScale: 0, inset: [0.36, 0.04, 0.06, 0.04],
    art: ({ w, h, desk, no, empty }) => {
      const color = empty ? '#d3d6dc' : pick(['#2f6fed', '#f2683c', '#1f9d6b', '#8a56d8', '#e0a100', '#e0457b'], desk)
      const band = h * 0.34
      return svg(
        w, h,
        rect(0.2, 0.2, w - 0.4, h - 0.4, 2.4, `fill="#fff" stroke="${color}" stroke-width=".5"`) +
          path(`M.2 ${n(band)}V2.6A2.4 2.4 0 0 1 2.6 .2H${n(w - 2.6)}A2.4 2.4 0 0 1 ${n(w - 0.2)} 2.6V${n(band)}Z`, `fill="${color}"`) +
          rect(w / 2 - 2.6, 1.2, 5.2, 1.3, 0.65, 'fill="#fff"') +
          (no ? text(w / 2, band - 1.2, Math.min(band * 0.52, 5), no, 'fill="#fff" text-anchor="middle" font-weight="800"') : ''),
      )
    },
  },

  /* ───── 재미 ───── */
  animal: { ...base, title: 13, frontGap: 5, deskGap: 6, rowGap: 2.5, split: 2.6, maxSeat: 38, font: 0.68, narrow: 0.92, inset: [0.56, 0.05, 0.06, 0.05], art: animalArt },
  wanted: {
    ...base, title: 14, front: 10, frontGap: 5, deskGap: 6, rowGap: 4, split: 3, maxSeat: 38, font: 0.8, narrow: 0.9, no: 'art', noScale: 0, inset: [0.34, 0.05, 0.25, 0.05], ink: true,
    page: (w, h) => {
      const r = random(8)
      let out = rect(0, 0, w, h, 0, 'fill="#8a5a35"')
      for (let y = 0; y < h; y += 21) {
        out += path(`M0 ${y}H${w}`, 'stroke="#5e3a1e" stroke-width=".8"')
        for (let k = 0; k < 5; k++) out += path(`M0 ${n(y + 3 + k * 4)}q${n(w * 0.25)} ${n(r() * 4 - 2)} ${n(w * 0.5)} 0t${n(w * 0.5)} 0`, 'fill="none" stroke="#764a29" stroke-width=".4"')
      }
      return out
    },
    art: ({ w, h, i, no, empty }, words) => {
      const r = random(i + 60)
      const edge = [0, 1, 2, 3, 4, 5, 6].map((k) => `L${n((w * k) / 6)} ${n(r() * 0.8)}`).join('') + [0, 1, 2, 3, 4, 5, 6].map((k) => `L${n(w - (w * k) / 6)} ${n(h - r() * 0.8)}`).join('')
      const ink = 'fill="#4a2c14" text-anchor="middle"'
      return svg(
        w, h,
        path(`M0 0${edge}Z`, `fill="${empty ? '#cdb58a' : '#f3dfb3'}" stroke="#c7a468" stroke-width=".5"`) +
          (empty
            ? ''
            : rect(1.3, 1.6, w - 2.6, h - 3.2, 0, 'fill="none" stroke="#4a2c14" stroke-width=".3"') +
              text(w / 2, h * 0.285, Math.min(h * 0.17, (w * 0.8) / (words.wanted.length * (/[a-z]/i.test(words.wanted) ? 0.62 : 0.92) + (no ? 0.4 + no.length * 0.6 : 0))), `${words.wanted}${no ? ` ${no}` : ''}`, `${ink} font-family="'Black Han Sans'"`) +
              text(w / 2, h * 0.88, Math.min(h * 0.12, w * 0.088), `${words.reward} ${pick(words.prizes, i * 7 + 3)}`, `${ink} font-weight="800"`)),
      )
    },
  },
  game: {
    ...base, title: 14, front: 10, frontGap: 5, deskGap: 6, rowGap: 4, split: 2.6, maxSeat: 38, font: 0.86, narrow: 0.92, no: 'art', noScale: 0, inset: [0.3, 0.06, 0.32, 0.06], ink: true,
    page: (w, h) => {
      const r = random(12)
      let out = rect(0, 0, w, h, 0, 'fill="#14142b"')
      for (let i = 0; i < 90; i++) {
        const s = r() < 0.2 ? 1.1 : 0.55
        out += rect(r() * w, r() * h * 0.9, s, s, 0, `fill="${pick(['#fff', '#8fd3ff', '#ffe27a'], i)}" opacity="${n(0.25 + r() * 0.5)}"`)
      }
      for (let x = 0; x < w; x += 6) out += rect(x, h - 5 + (Math.round(x / 6) % 2), 6, 6, 0, 'fill="#2f9e58"')
      return out
    },
    art: ({ w, h, i, no, empty }, words) => {
      const r = random(i + 90)
      const box = rect(0.4, 0.4, w - 0.8, h - 0.8, 1, 'fill="#23235a" stroke="#fff" stroke-width=".8"') + rect(1.5, 1.5, w - 3, h - 3, 0.5, 'fill="none" stroke="#7d7dc9" stroke-width=".3"')
      if (empty) return svg(w, h, `<g opacity=".4">${box}</g>`)
      const size = Math.min(h * 0.13, w * 0.1)
      const x = w * 0.09
      const full = w * 0.82
      const bar = (y: number, color: string, share: number) => rect(x, y, full, h * 0.065, 0.3, 'fill="#0c0c24"') + rect(x, y, full * share, h * 0.065, 0.3, `fill="${color}"`)
      return svg(
        w, h,
        box + text(x, h * 0.245, size, no ? `Lv.${no}` : 'Lv.?', 'fill="#ffe27a" font-weight="800"') + text(w - x, h * 0.245, size, pick(words.jobs, i * 5 + 1), 'fill="#b8c4ff" font-weight="700" text-anchor="end"') +
          bar(h * 0.72, '#ff5d6c', 0.45 + r() * 0.55) + bar(h * 0.82, '#4aa8ff', 0.3 + r() * 0.7),
      )
    },
  },
  plane: {
    ...base, pad: [9, 10, 9, 10], title: 13, front: 11, frontW: 0.5, frontGap: 5, deskGap: 11, rowGap: 4, split: 2, font: 0.44, narrow: 0.92, ink: true, inset: [0.2, 0.12, 0.05, 0.12],
    page: (w, h) => rect(0, 0, w, h, 0, 'fill="#aee0fb"') + cloud(20, 30, 1.2) + cloud(w - 40, 60, 1.5) + cloud(70, h - 16, 1.4) + cloud(w - 90, h - 8, 1) + cloud(120, 14, 0.9),
    room: ({ w, h }) =>
      path(`M-5 -4H${n(w + 5)}V${n(h + 4)}H-5Z`, 'fill="#fff" stroke="#c9d6e2" stroke-width=".6"') +
      Array.from({ length: Math.floor((h + 2) / 9) }, (_, k) => rect(-4.1, k * 9 + 1, 2.2, 4.6, 1.1, 'fill="#8fc7ec"') + rect(w + 1.9, k * 9 + 1, 2.2, 4.6, 1.1, 'fill="#8fc7ec"')).join(''),
    art: ({ w, h, desk, empty }) => {
      const [seat, dark] = empty ? ['#dde3ea', '#c3ccd6'] : pick([['#3a6fc4', '#28528f'], ['#3a6fc4', '#28528f'], ['#3a6fc4', '#28528f']], desk)
      return svg(
        w, h,
        rect(w * 0.27, 0, w * 0.46, h * 0.3, h * 0.1, `fill="${dark}"`) + rect(w * 0.06, h * 0.13, w * 0.88, h * 0.87, h * 0.16, `fill="${seat}"`) +
          rect(0, h * 0.34, w * 0.075, h * 0.56, w * 0.035, `fill="${dark}"`) + rect(w * 0.925, h * 0.34, w * 0.075, h * 0.56, w * 0.035, `fill="${dark}"`) +
          (empty ? '' : rect(w * 0.1, h * 0.27, w * 0.8, h * 0.62, h * 0.1, 'fill="#fff"')),
      )
    },
  },
  chat: {
    ...base, title: 14, front: 10, frontW: 0.5, frontGap: 5, deskGap: 7, rowGap: 3.5, split: 3, maxSeat: 38, font: 0.66, narrow: 1, ink: true, inset: [0.33, 0.05, 0.1, 0.05],
    page: (w, h) => rect(0, 0, w, h, 0, 'fill="#b9cfe2"'),
    art: ({ w, h, i, col, empty }, words) => {
      if (empty) return svg(w, h, rect(0.3, h * 0.3, w - 0.6, h * 0.62, 3, 'fill="none" stroke="#8fa9bf" stroke-width=".4" stroke-dasharray="1.6 1.2"'))
      const mine = (i + col) % 3 === 0
      const tail = mine ? `M${n(w - 4)} ${n(h * 0.9)}l3.6 2.2l-1 -4.6Z` : `M4 ${n(h * 0.9)}l-3.6 2.2l1 -4.6Z`
      const fill = `fill="${mine ? '#ffe44d' : '#fff'}"`
      return svg(
        w, h,
        text(mine ? w - 1.4 : 1.4, h * 0.24, Math.min(h * 0.145, w * 0.098), pick(words.chats, i * 5 + 2), `fill="#3f5265" font-weight="650" text-anchor="${mine ? 'end' : 'start'}"`) + path(tail, fill) + rect(0.3, h * 0.3, w - 0.6, h * 0.62, Math.min(4, h * 0.18), fill),
      )
    },
  },
}

export const DESIGN_CSS = `
.pt-table{--rl:#222;--rh:#ededf0}
.pt-table .ps-table{outline:.14mm solid #222}
.pt-table .ps-seat+.ps-seat{box-shadow:inset .25mm 0 #222}
.pt-table .ps-in{font-weight:600}
.pt-table .ps-no{color:inherit}
.pt-table .ps-front{background:#3a3a3e;color:#fff;font-size:6mm;font-weight:600;letter-spacing:0;text-indent:0}

.pt-desk{--rl:#c9c9d1;--rh:#2c3038;--rhi:#fff;--rr:1.6mm}
.pt-desk .ps-front{border-radius:1.6mm;background:#2c3038;color:#fff}
.pt-desk .ps-table{border:.25mm solid #c6c6ce;border-bottom:1mm solid #bdbdc7;border-radius:2.4mm;background:#fff}
.pt-desk .ps-seat+.ps-seat{box-shadow:inset .25mm 0 #d5d5db}

.pt-minimal{--rl:transparent;--rb:#fff;--ralt:#fafafa;--rh:#fff;--rhi:#9a9aa5;color:#1b1b20}
.pt-minimal .ps-name{font-size:9mm;font-weight:300}
.pt-minimal .ps-front{border-top:.2mm solid #1b1b20;font-size:3.1mm;font-weight:500;color:#77777f;height:auto!important;padding-top:1.6mm}
.pt-minimal[data-view=teacher] .ps-front{border-top:0;border-bottom:.2mm solid #1b1b20;padding:0 0 1.6mm}
.pt-minimal .ps-seat{border-bottom:.2mm solid #cfcfd6}
.pt-minimal .ps-in{font-weight:500}
.pt-minimal .ps-no{color:#e2543b;font-weight:600}
.pt-minimal .ps-roster{border-left:.2mm solid #d9d9df;padding-left:4mm}

.pt-pastel{--rl:#fff;--rb:#f4f4f7;--ralt:#eaeaf0;--rh:#4b4b57;--rhi:#fff;--rr:2.4mm}
.pt-pastel .ps-front{border-radius:5mm;background:#4b4b57;color:#fff}
.pt-pastel .ps-seat{border-radius:2.8mm;background:var(--tint)}
.pt-pastel [data-desk='0']{--tint:#d3e6fb}
.pt-pastel [data-desk='1']{--tint:#fde7bd}
.pt-pastel [data-desk='2']{--tint:#d0eed6}
.pt-pastel [data-desk='3']{--tint:#f9d6da}
.pt-pastel [data-desk='4']{--tint:#e2dbf8}
.pt-pastel [data-desk='5']{--tint:#cdecec}
.pt-pastel .ps-off,.pt-pastel .ps-empty{background:#f1f1f3}

.pt-poster{--rl:#111;--rh:#111;--rhi:#fff;--rw:900}
.pt-poster .ps-name{font-size:9.4mm;font-weight:900}
.pt-poster .ps-front{background:#111;color:#fff;font-size:4.4mm}
.pt-poster .ps-table{border:.7mm solid #111}
.pt-poster .ps-seat+.ps-seat{box-shadow:inset .35mm 0 #111}
.pt-poster .ps-in{font-weight:900}
.pt-poster .ps-no{top:0;left:0;min-width:1.8em;padding:.2em .35em;background:#111;color:#fff;font-weight:800;text-align:center}

.pt-swiss{--rl:#111;--rh:#e4002b;--rhi:#fff;--rcol:transparent}
.pt-swiss .ps-name{font-size:14mm;font-weight:900;letter-spacing:-.06em;line-height:1}
.pt-swiss .ps-date{color:#e4002b;font-size:4.4mm;font-weight:800;padding-top:0}
.pt-swiss .ps-front{justify-content:flex-start;padding-left:3mm;background:#e4002b;color:#fff;font-size:4.2mm;font-weight:800;letter-spacing:.02em;text-indent:0}
.pt-swiss .ps-seat{border-top:.9mm solid #111}
.pt-swiss .ps-in{font-weight:800;letter-spacing:-.05em}
.pt-swiss .ps-no{top:.32em;left:0;color:#e4002b;font-weight:900}

.pt-pop{--rl:#111;--rb:#fff;--rh:#111;--rhi:#ffd43b;--ro:.7mm solid #111;background:#fff3d6;font-family:Jua,'Wanted Sans Variable',sans-serif;font-weight:400}
.pt-pop .ps-name{align-self:flex-start;padding:1.6mm 4mm 1.2mm;border:.7mm solid #111;background:#ff6b4a;color:#fff;box-shadow:1.2mm 1.2mm 0 #111;font-size:7.2mm;font-weight:400;transform:rotate(-1.2deg)}
.pt-pop .ps-date{color:#111}
.pt-pop .ps-front{border:.7mm solid #111;background:#111;color:#ffd43b;font-size:5mm;font-weight:400}
.pt-pop .ps-seat{border:.7mm solid #111;background:var(--tint);box-shadow:1.2mm 1.2mm 0 #111}
.pt-pop .ps-no{color:inherit}
${popColors.map((c, i) => `.pt-pop [data-tint='${i}']{--tint:${c}}`).join('')}
.pt-pop .ps-off,.pt-pop .ps-empty{background:#fff}

.pt-aurora{--rl:rgb(255 255 255 / .75);--rb:rgb(255 255 255 / .62);--rh:rgb(52 36 110 / .82);--rhi:#fff;--rr:2.6mm;color:#241a4d;
background:radial-gradient(circle at 8% 8%,#ffb3a7 0,transparent 46%),radial-gradient(circle at 92% 4%,#a9c4ff 0,transparent 50%),radial-gradient(circle at 76% 100%,#ffc7ec 0,transparent 48%),radial-gradient(circle at 18% 100%,#b5f0e4 0,transparent 48%),#d9c8ff}
.pt-aurora .ps-date{color:#4a3d85}
.pt-aurora .ps-front{border-radius:5mm;background:rgb(52 36 110 / .82);color:#fff}
.pt-aurora .ps-seat{border:.3mm solid #fff;border-radius:3mm;background:rgb(255 255 255 / .66)}
.pt-aurora .ps-no{color:#7a5be0}
.pt-aurora .ps-empty{background:rgb(255 255 255 / .28)}

.pt-subway{--rl:#d9dce2;--rh:#1d2433;--rhi:#fff;--rr:1.6mm;color:#1d2433}
.pt-subway .ps-front{border-radius:1.4mm;background:#1d2433;color:#fff}
.pt-subway .ps-in{font-weight:750}
.pt-subway .ps-seat{border-radius:99mm;border:.75mm solid var(--line-c);background:#fff}
.pt-subway .ps-no{top:50%;left:1.2mm;transform:translateY(-50%);display:grid;place-items:center;width:2.1em;height:2.1em;border-radius:50%;background:var(--line-c);color:#fff;font-weight:800}
${lineColors.map((c, i) => `.pt-subway [data-line='${i}']{--line-c:${c}}`).join('')}
.pt-subway .ps-empty{border-color:#c9ccd3}

.pt-night{--rl:#2b3245;--rb:#171c29;--rh:#232a3b;--rhi:#8fe8d4;--ri:#eef1f8;--rr:2mm;background:#0d111b;color:#eef1f8;--x:#5a6480}
.pt-night .ps-date{color:#8b95ad}
.pt-night .ps-front{border-radius:2mm;border:.3mm solid #8fe8d4;color:#8fe8d4}
.pt-night .ps-seat{border-radius:2.2mm;background:#1a2030;border-top:.7mm solid var(--tint)}
.pt-night .ps-no{color:var(--tint)}
.pt-night [data-desk='0']{--tint:#8fe8d4}
.pt-night [data-desk='1']{--tint:#ffb86b}
.pt-night [data-desk='2']{--tint:#b69bff}
.pt-night [data-desk='3']{--tint:#ff8fb1}
.pt-night [data-desk='4']{--tint:#7cc4ff}
.pt-night [data-desk='5']{--tint:#e8e06b}
.pt-night .ps-off,.pt-night .ps-empty{background:#121724;border-top-color:#2b3245}

.pt-chalk,.pt-notebook,.pt-postit{font-family:Gaegu,'Wanted Sans Variable',sans-serif;font-weight:700;letter-spacing:-.01em}
.pt-chalk{--rl:rgb(255 255 255 / .55);--rb:transparent;--rh:transparent;--rhi:#ffe08a;--ri:#fff;--rs:1.18;--x:#ffb3c1;color:#fff}
.pt-chalk .ps-name,.pt-notebook .ps-name,.pt-postit .ps-name{font-size:9mm;font-weight:700;letter-spacing:-.02em}
.pt-chalk .ps-date{color:#d6e6de;font-size:5mm}
.pt-chalk .ps-front{color:#ffe08a;font-size:6mm}
.pt-chalk .ps-no{color:#ffe08a}

.pt-notebook{--rl:#8ea3cf;--rb:#fffdf6;--rh:#fff06b;--rhi:#24408e;--ri:#24304f;--rs:1.18;--x:#e5484d;color:#24304f}
.pt-notebook .ps-date{color:#5d6b8f;font-size:5mm}
.pt-notebook .ps-front{color:#24408e;font-size:6mm}
.pt-notebook .ps-no{color:#24408e}
.pt-notebook .ps-name{text-decoration:underline wavy #e5484d .4mm;text-underline-offset:1.4mm;padding-bottom:2.4mm}

.pt-wood,.pt-badge,.pt-animal,.pt-plane{font-family:Jua,'Wanted Sans Variable',sans-serif;font-weight:400;letter-spacing:-.02em}
.pt-wood .ps-name,.pt-badge .ps-name,.pt-animal .ps-name,.pt-plane .ps-name{font-size:7.6mm;font-weight:400}
.pt-wood{--rl:#d3b083;--rb:#fffaf0;--rh:#2f5b4b;--rhi:#fff;--rr:1.2mm;color:#4a2f16}
.pt-wood .ps-date{color:#8a6a43}
.pt-wood .ps-front{border:1.1mm solid #b98249;border-radius:1mm;background:#2f5b4b;color:#fff;font-size:4.6mm}
.pt-wood[data-view=teacher] .ps-front{border:0;border-bottom:1.4mm solid #6d4420;background:#97622f}
.pt-wood .ps-no{color:#96602c}

.pt-postit{--rl:#d9cfb8;--rb:#fffef8;--rh:#e5484d;--rhi:#fff;--rs:1.18;color:#33291c}
.pt-postit .ps-name{padding:.6mm 5mm 0;background:#fffef8;box-shadow:.5mm .7mm 0 rgb(90 60 25 / .4);transform:rotate(-.8deg)}
.pt-postit .ps-head{align-items:center;padding-bottom:3mm}
.pt-postit .ps-date{color:#4d3517;font-size:5mm;padding:0}
.pt-postit .ps-front{background:#2f5b4b;color:#fff;font-size:6mm;box-shadow:.6mm .8mm 0 rgb(90 60 25 / .4)}
.pt-postit .ps-no{color:#a0522d}

.pt-badge{--rl:#cfd5e0;--rh:#2f6fed;--rhi:#fff;--rr:2mm;color:#1d2433}
.pt-badge .ps-front{border-radius:2mm;background:#1d2433;color:#fff;font-size:4.4mm}

.pt-animal{--rl:#eadfc9;--rb:#fffdf8;--ralt:#fff6e2;--rh:#ffb74d;--rhi:#4b2e05;--rr:3mm;color:#33261a}
.pt-animal .ps-front{border-radius:5mm;background:#33261a;color:#ffe9b8;font-size:4.6mm}
.pt-animal .ps-no{color:#7d5a34}

.pt-wanted{--rl:#c7a468;--rb:#f3dfb3;--rh:#4a2c14;--rhi:#f3dfb3;--ri:#3a2210;color:#3a2210}
.pt-wanted .ps-name{color:#f8e6bd;font-family:'Black Han Sans','Wanted Sans Variable',sans-serif;font-size:9mm;font-weight:400;letter-spacing:-.01em}
.pt-wanted .ps-date{color:#ecd4a0}
.pt-wanted .ps-front{border:.7mm solid #f3dfb3;background:#3a2210;color:#f8e6bd;font-size:4.4mm;letter-spacing:.06em;text-indent:0}
.pt-wanted .ps-in{font-family:'Black Han Sans','Wanted Sans Variable',sans-serif;font-weight:400;letter-spacing:0}
.pt-wanted .ps-off{background:#a87a50;--x:#5e3a1e}

.pt-game{--rl:#4b4b96;--rb:#23235a;--rh:#fff;--rhi:#23235a;--ri:#fff;--ro:.7mm solid #fff;--x:#ff5d6c;color:#fff}
.pt-game .ps-name{color:#ffe27a;font-family:Jua,'Wanted Sans Variable',sans-serif;font-weight:400;font-size:7.8mm}
.pt-game .ps-date{color:#b8c4ff}
.pt-game .ps-front{border:.7mm solid #fff;border-radius:1mm;background:#7a1f3d;color:#fff;font-size:4.4mm;letter-spacing:.06em;text-indent:0}
.pt-game .ps-in{font-family:Jua,'Wanted Sans Variable',sans-serif;font-weight:400}

.pt-plane{--rl:#c9dcea;--rb:#fff;--rh:#28528f;--rhi:#fff;--rr:2mm;color:#16325c}
.pt-plane .ps-front{border-radius:14mm 14mm 0 0;background:#28528f;color:#fff;font-size:4.4mm;letter-spacing:.08em;text-indent:0}
.pt-plane[data-view=teacher] .ps-front{border-radius:0 0 14mm 14mm}
.pt-plane .ps-date{color:#28528f}
.pt-plane .ps-no{color:#3a6fc4}
.pt-plane .ps-chart{padding:0 6mm}

.pt-chat{--rl:#d5e0ea;--rb:#fff;--rh:#3f5265;--rhi:#fff;--rr:2.4mm;color:#1e2730}
.pt-chat .ps-date{color:#3f5265}
.pt-chat .ps-front{border-radius:3mm;background:rgb(63 82 101 / .9);color:#fff;font-size:4.2mm;letter-spacing:0;text-indent:0}
.pt-chat .ps-no{color:#c08600}
`
