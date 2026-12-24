// QR코드 읽기: 그림·캡처·사진에서 QR을 모두 찾아 담긴 내용을 보여 준다(zxing-cpp). 그림은 기기 밖으로 나가지 않는다.
import wasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url'
import type { QrCopy } from './qr-copy.ts'
import { parsePayload, type Fields, type Parsed } from './qr-core.ts'

type Point = { x: number; y: number }
export type Found = { text: string; corners: Point[] }

/** 사진이 아주 크면 긴 쪽을 줄여 읽는다. */
const largest = 3000

async function toCanvas(file: Blob): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const w = image.naturalWidth || 1000
    const h = image.naturalHeight || 1000
    const fit = Math.min(1, largest / Math.max(w, h))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(w * fit))
    canvas.height = Math.max(1, Math.round(h * fit))
    const c = canvas.getContext('2d', { willReadFrequently: true })!
    // 배경이 투명한 그림은 흰 종이에 놓인 것으로 본다.
    c.fillStyle = '#fff'
    c.fillRect(0, 0, canvas.width, canvas.height)
    c.imageSmoothingQuality = 'high'
    c.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas
  } finally {
    URL.revokeObjectURL(url)
  }
}

let ready = false
export async function findCodes(source: HTMLCanvasElement): Promise<Found[]> {
  const { prepareZXingModule, readBarcodes } = await import('zxing-wasm/reader')
  if (!ready) {
    prepareZXingModule({ overrides: { locateFile: (path: string, prefix: string) => (path.endsWith('.wasm') ? wasmUrl : prefix + path) } })
    ready = true
  }
  const read = async (canvas: HTMLCanvasElement, scale = 1, border = 0): Promise<Found[]> => {
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
    const got = await readBarcodes(data, { formats: ['QRCode', 'MicroQRCode', 'RMQRCode'], tryHarder: true, tryRotate: true, tryInvert: true, tryDownscale: true, maxNumberOfSymbols: 60 })
    return got.filter((r) => r.isValid && r.text).map((r) => ({
      text: r.text,
      corners: [r.position.topLeft, r.position.topRight, r.position.bottomRight, r.position.bottomLeft].map((p) => ({ x: (p.x - border) / scale, y: (p.y - border) / scale })),
    }))
  }
  const found = await read(source)
  if (found.length) return found
  // 바짝 잘라 여백이 없거나 아주 작은 그림: 흰 여백을 두르고 키워서 한 번 더
  const scale = Math.max(source.width, source.height) < 700 ? 3 : 1
  const border = Math.round(Math.max(source.width, source.height) * scale * 0.08) + 12
  const again = document.createElement('canvas')
  again.width = source.width * scale + 2 * border
  again.height = source.height * scale + 2 * border
  const c = again.getContext('2d', { willReadFrequently: true })!
  c.fillStyle = '#fff'
  c.fillRect(0, 0, again.width, again.height)
  c.imageSmoothingEnabled = scale === 1
  c.drawImage(source, border, border, source.width * scale, source.height * scale)
  return read(again, scale, border)
}

/** 가운데 높이가 비슷한 것끼리 한 줄로 묶어 왼쪽부터(기울어져 있어도 보이는 순서대로) */
export function inOrder(found: Found[]): Found[] {
  const all = found.map((f) => {
    const ys = f.corners.map((p) => p.y)
    return { f, x: f.corners.reduce((sum, p) => sum + p.x, 0) / 4, y: ys.reduce((a, b) => a + b, 0) / 4, h: Math.max(...ys) - Math.min(...ys) }
  }).sort((a, b) => a.y - b.y)
  const lines: (typeof all)[] = []
  for (const one of all) {
    const line = lines[lines.length - 1]
    if (line && one.y - line[0].y < line[0].h / 2) line.push(one)
    else lines.push([one])
  }
  return lines.flatMap((line) => line.sort((a, b) => a.x - b.x).map(({ f }) => f))
}

export type ReadActions = { open(url: string): void; use(parsed: Parsed): void }

export function startRead(root: HTMLElement, copy: QrCopy, act: ReadActions) {
  const $ = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
  const input = $<HTMLInputElement>('[data-read-file]')
  const status = $('[data-read-status]')
  const view = $<HTMLCanvasElement>('[data-read-view]')
  const results = $('[data-read-results]')
  const drop = $('[data-read-drop]')
  const t = copy.read
  let turn = 0

  const say = (text: string, tone = '') => {
    status.textContent = text
    status.dataset.tone = tone
  }
  const button = (label: string, run: () => void, cls = 'btn btn-sm') => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = cls
    b.textContent = label
    b.addEventListener('click', run)
    return b
  }
  /** 와이파이·연락처·일정처럼 항목으로 나뉘는 것은 항목 이름을 붙여 보여 준다. */
  function details(parsed: Parsed): [string, string][] {
    const { kind, fields } = parsed
    if (kind === 'wifi') return [[copy.wifi.ssid, fields.ssid], [copy.wifi.password, fields.security === 'nopass' ? copy.wifi.open : fields.password]]
    if (kind === 'contact') return Object.entries(fields).filter(([, v]) => v).map(([k, v]) => [copy.contact[k as keyof Fields['contact']], v])
    if (kind === 'phone') return [[copy.phone.number, fields.number], ...(fields.message ? [[copy.phone.text, fields.message] as [string, string]] : [])]
    if (kind === 'email') return ([[copy.email.to, fields.address], [copy.email.about, fields.subject], [copy.email.text, fields.body]] as [string, string][]).filter(([, v]) => v)
    if (kind === 'event')
      return ([
        [copy.event.title, fields.title], [copy.event.from, `${fields.date} ${fields.time}`.trim()],
        [copy.event.to, `${fields.endDate} ${fields.endTime}`.trim()], [copy.event.place, fields.place], [copy.event.text, fields.note],
      ] as [string, string][]).filter(([, v]) => v)
    return []
  }

  function card(found: Found, index: number, all: number) {
    const parsed = parsePayload(found.text)
    const li = document.createElement('li')
    const head = document.createElement('h3')
    head.textContent = `${all > 1 ? `${index + 1}. ` : ''}${copy.kinds[parsed.kind]}`
    const rows = details(parsed)
    const body = document.createElement(rows.length ? 'dl' : 'p')
    if (rows.length)
      for (const [label, value] of rows) {
        const dt = document.createElement('dt')
        dt.textContent = label
        const dd = document.createElement('dd')
        dd.textContent = value
        body.append(dt, dd)
      }
    else body.textContent = found.text
    const buttons = document.createElement('div')
    buttons.className = 'q-read-buttons'
    if (/^https?:\/\//i.test(found.text)) buttons.append(button(t.open, () => act.open(found.text)))
    const copied = button(t.copy, async () => {
      try {
        await navigator.clipboard.writeText(found.text)
        copied.textContent = t.copied
      } catch {
        copied.textContent = t.copyFailed
      }
      setTimeout(() => (copied.textContent = t.copy), 1800)
    })
    buttons.append(copied, button(t.use, () => act.use(parsed)))
    li.append(head, body, buttons)
    return li
  }

  async function read(file: Blob) {
    const now = ++turn
    results.replaceChildren()
    view.hidden = true
    say(t.working, 'busy')
    let source: HTMLCanvasElement
    try {
      source = await toCanvas(file)
    } catch {
      if (now === turn) say(t.badImage, 'bad')
      return
    }
    let found: Found[]
    try {
      found = await findCodes(source)
    } catch (error) {
      console.error(error)
      if (now === turn) say(t.failed, 'bad')
      return
    }
    if (now !== turn) return
    // 위에서 아래로, 왼쪽에서 오른쪽으로 번호를 매긴다.
    found = inOrder(found)
    const fit = Math.min(1, 900 / Math.max(source.width, source.height))
    view.width = Math.max(1, Math.round(source.width * fit))
    view.height = Math.max(1, Math.round(source.height * fit))
    const c = view.getContext('2d')!
    c.imageSmoothingQuality = 'high'
    c.drawImage(source, 0, 0, view.width, view.height)
    c.lineJoin = 'round'
    found.forEach(({ corners }, i) => {
      c.beginPath()
      for (const p of corners) c.lineTo(p.x * fit, p.y * fit)
      c.closePath()
      c.lineWidth = 7
      c.strokeStyle = '#fff'
      c.stroke()
      c.lineWidth = 3.5
      c.strokeStyle = '#16a34a'
      c.stroke()
      if (found.length < 2) return
      const x = corners.reduce((sum, p) => sum + p.x, 0) / 4 * fit
      const y = corners.reduce((sum, p) => sum + p.y, 0) / 4 * fit
      c.beginPath()
      c.arc(x, y, 15, 0, 7)
      c.fillStyle = '#16a34a'
      c.fill()
      c.fillStyle = '#fff'
      c.font = '700 16px sans-serif'
      c.textAlign = 'center'
      c.fillText(String(i + 1), x, y + 5.5)
    })
    view.hidden = false
    results.replaceChildren(...found.map((f, i) => card(f, i, found.length)))
    if (found.length) say(t.found(found.length), 'ok')
    else say(t.none, 'bad')
  }

  $('[data-read-pick]').addEventListener('click', () => input.click())
  input.addEventListener('change', () => {
    const file = input.files?.[0]
    input.value = ''
    if (file) void read(file)
  })
  root.addEventListener('dragenter', () => (drop.dataset.over = ''))
  root.addEventListener('dragleave', (event) => {
    if (!root.contains(event.relatedTarget as Node)) delete drop.dataset.over
  })
  root.addEventListener('drop', () => delete drop.dataset.over)
  return { read }
}
