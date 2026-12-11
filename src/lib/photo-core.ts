// 사진 용량 줄이기의 설정, 저장 형식, 파일 이름 규칙.
// 화면(photo-page.ts)과 변환 워커(photo.worker.ts)가 함께 쓰며, 브라우저 기능 없이 계산만 한다.
// 데스크톱 앱(PhotoResizer/src/photo-core.ts)과 같은 파일.

export const formats = ['jpg', 'jpeg', 'png', 'webp', 'bmp', 'gif', 'tiff', 'avif'] as const
export type Format = (typeof formats)[number]
export type FormatChoice = Format | 'original'

export const mimeTypes: Record<Format, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  bmp: 'image/bmp',
  gif: 'image/gif',
  tiff: 'image/tiff',
  avif: 'image/avif',
}

/** 화질을 낮춰 용량을 줄일 수 있는 형식. 나머지는 픽셀 수를 줄여 맞춘다. */
export const lossy = (format: Format) => format === 'jpg' || format === 'jpeg' || format === 'webp' || format === 'avif'

/** 투명한 부분을 그대로 담을 수 있는 형식. 나머지는 흰 배경을 깐다. */
export const keepsAlpha = (format: Format) => format === 'png' || format === 'webp' || format === 'avif'

export const shapes = ['free', '3x4', 'passport', '1x1'] as const
export type Shape = (typeof shapes)[number]

/** 모양별 가로/세로 비율. free는 사진의 원래 비율. */
export const shapeRatio: Record<Shape, number | null> = {
  free: null,
  '3x4': 3 / 4,
  passport: 3.5 / 4.5,
  '1x1': 1,
}

export const targets = ['200', '100', '500', '1000', 'custom', 'none'] as const
export type TargetChoice = (typeof targets)[number]

export type Naming = 'original' | 'number' | 'list'
export type ListFormat = 'id' | 'id-name' | 'name'

export type Settings = {
  target: TargetChoice
  customKb: number
  format: FormatChoice
  shape: Shape
  maxWidth: number | null
  maxHeight: number | null
  naming: Naming
  start: string
  prefix: string
  listFormat: ListFormat
}

export const defaultSettings = (): Settings => ({
  target: '200',
  customKb: 300,
  format: 'jpg',
  shape: 'free',
  maxWidth: null,
  maxHeight: null,
  naming: 'original',
  start: '1',
  prefix: '',
  listFormat: 'id',
})

/** 목표 용량(바이트). 1KB를 1000바이트로 셈해 1024바이트로 세는 곳(Windows 탐색기, 업로드 화면)에서도 넘지 않는다. */
export function targetBytes(settings: Settings): number | null {
  if (settings.target === 'none') return null
  const kb = settings.target === 'custom' ? settings.customKb : Number(settings.target)
  return Number.isFinite(kb) && kb > 0 ? Math.round(kb * 1000) : null
}

/** 목표 용량 표시(“200KB”, “1MB”) */
export function targetLabel(settings: Settings): string {
  const bytes = targetBytes(settings)
  if (!bytes) return ''
  const kb = bytes / 1000
  return kb >= 1000 && kb % 1000 === 0 ? `${kb / 1000}MB` : `${kb}KB`
}

const extensionOf = (name: string) => name.match(/\.([^.]+)$/)?.[1].toLowerCase() ?? ''

export const stemOf = (name: string) => name.replace(/\.[^.]+$/, '') || name

/** 원래 형식 그대로 저장할 때 쓸 형식. 다시 만들 수 없는 형식(HEIC 등)은 JPG로 바꾼다. */
export function originalFormat(name: string, type: string, supported: ReadonlySet<Format>): Format {
  const ext = extensionOf(name)
  if (ext === 'jpeg' || ext === 'jpe') return 'jpeg'
  if (ext === 'tif' || ext === 'tiff') return 'tiff'
  const byExt = formats.find((format) => format === ext)
  const byType = formats.find((format) => mimeTypes[format] === type && format !== 'jpeg')
  const format = byExt ?? byType ?? 'jpg'
  return supported.has(format) ? format : 'jpg'
}

export const extensionFor = (format: Format) => (format === 'tiff' ? 'tif' : format)

// Windows에서 파일 이름에 쓸 수 없는 글자와 이름
const reserved = /^(con|prn|aux|nul|com\d|lpt\d)$/i

export function safeName(name: string, fallback = 'photo'): string {
  const clean = name
    .normalize('NFC')
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/, '')
    .slice(0, 120)
  if (!clean) return fallback
  return reserved.test(clean) ? clean + '_' : clean
}

/** 같은 이름이 겹치면 뒤에 (2), (3)을 붙인다. Windows처럼 대소문자는 같은 이름으로 본다. */
export function uniqueNames(names: string[]): string[] {
  const taken = new Set<string>()
  return names.map((name) => {
    const dot = name.lastIndexOf('.')
    const stem = dot > 0 ? name.slice(0, dot) : name
    const ext = dot > 0 ? name.slice(dot) : ''
    let candidate = name
    for (let n = 2; taken.has(candidate.toLowerCase()); n++) candidate = `${stem} (${n})${ext}`
    taken.add(candidate.toLowerCase())
    return candidate
  })
}

const collator = new Intl.Collator('ko', { numeric: true, sensitivity: 'base' })

/** “2번”이 “10번”보다 앞에 오도록 숫자를 숫자로 비교해 정렬한다. */
export const compareNames = (a: string, b: string) => collator.compare(a, b)

/** 번호 매기기: 시작 번호의 자릿수(앞의 0 포함)를 지킨다. 숫자가 아니면 1부터. */
export function numbered(start: string, index: number): string {
  const digits = start.trim().replace(/\D/g, '')
  const first = digits ? Number(digits) : 1
  const width = digits.length
  return String(first + index).padStart(width, '0')
}

export type Entry = { id: string; name: string; label: string }

const isId = (cell: string) => /^\d[\d-]*$/.test(cell)

/**
 * 붙여 넣은 명렬표를 한 줄에 한 명씩 읽는다. 엑셀에서 복사한 칸(탭), 쉼표, 띄어쓰기로 나눈다.
 * 숫자 칸은 학번, 나머지 칸은 이름으로 본다.
 */
export function parseList(text: string): Entry[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.normalize('NFC').trim())
    .filter(Boolean)
    .map((line) => {
      const cells = line
        .split(line.includes('\t') ? /\t/ : line.includes(',') ? /,/ : /\s+/)
        .map((cell) => cell.trim())
        .filter(Boolean)
      const ids = cells.filter(isId)
      const names = cells.filter((cell) => !isId(cell))
      const id = ids.join('-')
      const name = names.join(' ')
      return { id, name, label: [id, name].filter(Boolean).join(' ') }
    })
    .filter((entry) => entry.label)
}

/** 명렬표 한 줄로 만든 파일 이름(확장자 빼고) */
export function entryName(entry: Entry, format: ListFormat): string {
  if (format === 'id') return entry.id || entry.name
  if (format === 'name') return entry.name || entry.id
  return [entry.id, entry.name].filter(Boolean).join('_')
}

const squash = (text: string) => text.normalize('NFC').toLowerCase().replace(/[\s_\-.,()[\]{}]+/g, '')

/**
 * 파일 이름에 들어 있는 학생 이름이나 학번으로 사진과 명렬표를 짝짓는다.
 * 짝을 못 찾거나 둘 이상이 맞으면 null. 이름이 하나도 맞지 않으면 순서대로 짝짓는다.
 */
export function matchEntries(fileNames: string[], entries: Entry[]): { matches: (number | null)[]; byOrder: boolean } {
  const scored = fileNames.map((fileName) => {
    const stem = stemOf(fileName).normalize('NFC')
    const key = squash(stem)
    let best: number | null = null
    let bestScore = 0
    let tie = false
    entries.forEach((entry, index) => {
      const name = squash(entry.name)
      let score = 0
      if (name.length >= 2 && key.includes(name)) score += 10 + name.length
      if (entry.id && new RegExp(`(^|\\D)${entry.id.replace(/-/g, '\\D?')}(\\D|$)`).test(stem)) score += 5
      if (score > bestScore) {
        bestScore = score
        best = index
        tie = false
      } else if (score > 0 && score === bestScore) {
        tie = true
      }
    })
    return tie ? null : best
  })
  if (scored.some((match) => match !== null)) return { matches: scored, byOrder: false }
  return {
    matches: fileNames.map((_, index) => (index < entries.length ? index : null)),
    byOrder: entries.length > 0,
  }
}
