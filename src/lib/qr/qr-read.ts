// 읽기: 그림·PDF·카메라·화면에서 QR코드와 바코드를 모두 찾아 담긴 내용을 보여 준다. 그림은 기기 밖으로 나가지 않는다.
import type { QrCopy } from './qr-copy.ts'
import { parsePayload, type Fields, type Parsed } from './qr-core.ts'
import type { OpenPdf } from './qr-pdf-open.ts'
import { scan, type Found } from './qr-scan.ts'
import { makeXlsx } from './qr-xlsx.ts'

export type Hit = Found & { source: string }

/** 사진이 아주 크면 긴 쪽을 줄여 읽는다. */
const largest = 3000

async function toCanvas(file: Blob, whole = false): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const w = image.naturalWidth || 1000
    const h = image.naturalHeight || 1000
    const fit = whole ? 1 : Math.min(1, largest / Math.max(w, h))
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

export async function findCodes(source: HTMLCanvasElement): Promise<Found[]> {
  const read = async (canvas: HTMLCanvasElement, scale = 1, border = 0): Promise<Found[]> => {
    const got = await scan(canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height))
    return got.map((f) => ({ ...f, corners: f.corners.map((p) => ({ x: (p.x - border) / scale, y: (p.y - border) / scale })) }))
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

/** 읽은 것 → 만들기 화면의 종류와 칸 */
export const parsedOf = (f: Found): Parsed =>
  !f.bar ? parsePayload(f.text) : f.bar === 'other' ? { kind: 'text', fields: { text: f.text } } : { kind: 'barcode', fields: { text: f.text, type: f.bar } }
const barNames = { code128: ' · Code 128', code39: ' · Code 39', ean13: ' · EAN-13', other: '' }

export type ReadActions = {
  open(url: string): void
  use(parsed: Parsed): void
  /** 읽은 것을 여러 개 만들기 목록에 넣는다. */
  list(hits: Hit[]): void
  save(name: string, blob: Blob): Promise<string | null>
  /** 화면에서 고른 곳의 그림(앱에서만). 그만두면 null */
  screen?(): Promise<Blob | null>
}
/** whole: 줄이지 않고 읽는다. 모니터가 여러 대면 화면 그림이 아주 커서, 줄이면 작은 QR을 놓친다. */
export type ReadFile = { name: string; blob: Blob; whole?: boolean }

export function startRead(root: HTMLElement, copy: QrCopy, act: ReadActions) {
  const $ = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
  const input = $<HTMLInputElement>('[data-read-file]')
  const status = $('[data-read-status]')
  const note = $('[data-read-note]')
  const view = $<HTMLCanvasElement>('[data-read-view]')
  const results = $('[data-read-results]')
  const drop = $('[data-read-drop]')
  const stopButton = $('[data-read-stop]')
  const video = $<HTMLVideoElement>('[data-video]')
  const cameras = $<HTMLSelectElement>('[data-camera]')
  const pictures = $<HTMLSelectElement>('[data-source]')
  const t = copy.read
  /** 새로 읽기 시작하면 앞의 읽기를 그만둔다. */
  let turn = 0
  let hits: Hit[] = []
  let stream: MediaStream | null = null
  /** 읽은 그림. 여러 쪽이어도 가볍도록 JPG로 둔다. */
  let shown: { name: string; blob: Blob | null }[] = []

  const say = (text: string, tone = '') => {
    if (status.textContent !== text) status.textContent = text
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
  const titleOf = (f: Found, parsed = parsedOf(f)) => copy.kinds[parsed.kind === 'text' && f.bar ? 'barcode' : parsed.kind] + (f.bar ? barNames[f.bar] : '')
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

  function card(hit: Hit, index: number, named: boolean) {
    const parsed = parsedOf(hit)
    const li = document.createElement('li')
    const head = document.createElement('h3')
    head.textContent = `${hits.length > 1 ? `${index + 1}. ` : ''}${titleOf(hit, parsed)}`
    if (named) {
      const from = document.createElement('small')
      from.textContent = ` ${hit.source}`
      head.append(from)
    }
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
    else body.textContent = hit.text
    const buttons = document.createElement('div')
    buttons.className = 'q-read-buttons'
    if (/^https?:\/\//i.test(hit.text)) buttons.append(button(t.open, () => act.open(hit.text)))
    const copied = button(t.copy, async () => {
      try {
        await navigator.clipboard.writeText(hit.text)
        copied.textContent = t.copied
      } catch {
        copied.textContent = t.copyFailed
      }
      setTimeout(() => (copied.textContent = t.copy), 1800)
    })
    buttons.append(copied, button(t.use, () => {
      stop()
      act.use(parsed)
    }))
    li.append(head, body, buttons)
    return li
  }
  function showHits() {
    const named = new Set(hits.map((h) => h.source)).size > 1
    // 번호와 출처를 다는 방식이 바뀌면 모두, 아니면 새로 읽은 것만 그린다.
    const style = `${hits.length > 1}|${named}`
    if (results.dataset.style !== style || results.children.length > hits.length) results.replaceChildren()
    results.dataset.style = style
    results.append(...hits.slice(results.children.length).map((h, i) => card(h, results.children.length + i, named)))
    $('[data-read-all]').hidden = !hits.length
  }
  function reset() {
    turn++
    release()
    hits = []
    shown = []
    showHits()
    pictures.replaceChildren()
    $('[data-source-box]').hidden = $('[data-read-box]').hidden = view.hidden = note.hidden = true
    stopButton.hidden = true
    return turn
  }

  /** 읽은 자리에 테두리와 번호를 그린다. */
  function marked(source: HTMLCanvasElement, found: Found[], from: number): HTMLCanvasElement {
    const out = document.createElement('canvas')
    const fit = Math.min(1, 900 / Math.max(source.width, source.height))
    out.width = Math.max(1, Math.round(source.width * fit))
    out.height = Math.max(1, Math.round(source.height * fit))
    const c = out.getContext('2d')!
    c.imageSmoothingQuality = 'high'
    c.drawImage(source, 0, 0, out.width, out.height)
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
      if (from + found.length < 2) return
      const x = corners.reduce((sum, p) => sum + p.x, 0) / 4 * fit
      const y = corners.reduce((sum, p) => sum + p.y, 0) / 4 * fit
      const words = String(from + i + 1)
      c.beginPath()
      c.arc(x, y, words.length > 2 ? 19 : 15, 0, 7)
      c.fillStyle = '#16a34a'
      c.fill()
      c.fillStyle = '#fff'
      c.font = '700 16px sans-serif'
      c.textAlign = 'center'
      c.fillText(words, x, y + 5.5)
    })
    return out
  }
  function show(picture: HTMLCanvasElement | ImageBitmap) {
    view.width = picture.width
    view.height = picture.height
    view.getContext('2d')!.drawImage(picture, 0, 0)
    view.hidden = $('[data-read-box]').hidden = false
  }
  async function showPicture(i: number) {
    const now = turn
    const image = await createImageBitmap(shown[i].blob!)
    if (now !== turn || Number(pictures.value) !== i) return
    show(image)
  }
  pictures.addEventListener('change', () => void showPicture(Number(pictures.value)).catch(() => {}))

  async function read(files: ReadFile[]) {
    if (!files.length) return
    const now = reset()
    say(t.working, 'busy')
    const locked: string[] = []
    const broken: string[] = []
    let looked = 0
    /** 그림 하나를 읽어 결과에 더한다. */
    const look = async (canvas: HTMLCanvasElement, name: string) => {
      const found = inOrder(await findCodes(canvas))
      if (now !== turn) return
      looked++
      // 처음 읽은 그림을 보이고, 뒤의 그림은 고르면 보인다. 찾은 것이 없는 그림은 하나뿐일 때만 보인다.
      if (!found.length && (shown.length || files.length > 1 || looked > 1)) return
      const from = hits.length
      hits.push(...found.map((f) => ({ ...f, source: name })))
      if (!found.length) return show(marked(canvas, found, from))
      const picture = marked(canvas, found, from)
      if (!shown.length) show(picture)
      const blob = await new Promise<Blob | null>((resolve) => picture.toBlob(resolve, 'image/jpeg', 0.88))
      if (now !== turn) return
      shown.push({ name, blob })
      pictures.append(new Option(`${name} (${found.length})`, String(shown.length - 1)))
      $('[data-source-box]').hidden = shown.length < 2
      showHits()
    }
    try {
      for (const [i, file] of files.entries()) {
        if (files.length > 1) {
          say(t.progress(i + 1, files.length), 'busy')
          stopButton.hidden = false
        }
        if (file.blob.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
          let book: OpenPdf
          try {
            const { openPdf } = await import('./qr-pdf-open.ts')
            book = await openPdf(file.blob)
          } catch (error) {
            if (now !== turn) return
            if (error === 'locked') locked.push(file.name)
            else if (error instanceof TypeError) throw error // 읽기 기능을 받아 오지 못함
            else broken.push(file.name)
            continue
          }
          try {
            for (let n = 1; n <= book.pages; n++) {
              if (now !== turn) return
              if (book.pages > 1) {
                say(t.progress(n, book.pages), 'busy')
                stopButton.hidden = false
              }
              let canvas: HTMLCanvasElement
              try {
                canvas = await book.page(n)
              } catch (error) {
                console.warn(error)
                broken.push(t.page(file.name, n))
                continue
              }
              if (now !== turn) return
              await look(canvas, book.pages > 1 ? t.page(file.name, n) : file.name)
            }
          } finally {
            book.close()
          }
        } else {
          let canvas: HTMLCanvasElement
          try {
            canvas = await toCanvas(file.blob, file.whole)
          } catch {
            broken.push(file.name)
            continue
          }
          if (now !== turn) return
          await look(canvas, file.name)
        }
        if (now !== turn) return
      }
    } catch (error) {
      console.error(error)
      if (now !== turn) return
      stopButton.hidden = true
      return say(t.failed, 'bad')
    }
    if (now !== turn) return
    stopButton.hidden = true
    const problems = [...(locked.length ? [t.locked(locked.join(', '))] : []), ...(broken.length && (files.length > 1 || looked) ? [t.badFiles(broken.join(', '))] : [])]
    note.hidden = !problems.length
    note.textContent = problems.join('\n')
    if (hits.length) say(t.found(hits.length), 'ok')
    else if (looked) say(t.none, 'bad')
    else say(locked.length ? '' : t.badImage, locked.length ? '' : 'bad')
  }

  // ───── 카메라 ─────

  const canCamera = Boolean(navigator.mediaDevices?.getUserMedia)
  $('[data-read-camera]').hidden = !canCamera
  function release() {
    for (const track of stream?.getTracks() ?? []) track.stop()
    stream = null
    video.srcObject = null
    video.hidden = $('[data-camera-box]').hidden = true
  }
  /** 카메라나 여러 쪽 읽기를 그만둔다. 읽은 것은 남긴다. */
  function stop() {
    if (stopButton.hidden && !stream) return
    turn++
    release()
    stopButton.hidden = true
    if (!shown.length) $('[data-read-box]').hidden = true
    say(hits.length ? t.found(hits.length) : '', hits.length ? 'ok' : '')
  }
  async function camera(id = '') {
    const before = id ? hits : []
    const now = reset()
    hits = before
    showHits()
    say(t.working, 'busy')
    const size = { width: { ideal: 1280 }, height: { ideal: 720 } }
    // 허용을 묻는 창이 떠 있는 동안은 무엇을 기다리는지 알린다.
    navigator.permissions?.query({ name: 'camera' as PermissionName })
      .then((p) => p.state === 'prompt' && now === turn && !stream && status.dataset.tone === 'busy' && say(t.cameraAsk, 'busy'))
      .catch(() => {})
    let got: MediaStream
    try {
      got = await navigator.mediaDevices.getUserMedia({ audio: false, video: id ? { deviceId: { exact: id }, ...size } : { facingMode: { ideal: 'environment' }, ...size } })
    } catch (error) {
      if (now !== turn) return
      const name = (error as Error)?.name
      return say(name === 'NotAllowedError' || name === 'SecurityError' ? t.cameraDenied : name === 'NotFoundError' || name === 'OverconstrainedError' ? t.cameraNone : t.cameraBusy, 'bad')
    }
    if (now !== turn) {
      for (const track of got.getTracks()) track.stop()
      return
    }
    stream = got
    // 카메라를 뽑으면 스스로 끝난다.
    got.getVideoTracks()[0]?.addEventListener('ended', () => now === turn && stop())
    video.srcObject = got
    video.hidden = $('[data-read-box]').hidden = stopButton.hidden = false
    await video.play().catch(() => {})
    const all = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter((d) => d.kind === 'videoinput')
    if (now !== turn) return
    const using = got.getVideoTracks()[0]?.getSettings().deviceId ?? id
    cameras.replaceChildren(...all.map((d, i) => new Option(d.label || `${t.cameraPick} ${i + 1}`, d.deviceId, false, d.deviceId === using)))
    $('[data-camera-box]').hidden = all.length < 2
    say(hits.length ? t.more(hits.length) : t.aim, 'busy')

    const work = document.createElement('canvas')
    const c = work.getContext('2d', { willReadFrequently: true })!
    const known = new Set(hits.map((h) => `${h.bar}|${h.text}`))
    let last = new Set<string>()
    while (now === turn) {
      if (video.videoWidth) {
        const fit = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight))
        work.width = Math.round(video.videoWidth * fit)
        work.height = Math.round(video.videoHeight * fit)
        c.drawImage(video, 0, 0, work.width, work.height)
        let found: Found[]
        try {
          found = await scan(c.getImageData(0, 0, work.width, work.height), true)
        } catch (error) {
          console.error(error)
          if (now !== turn) return
          stop()
          return say(t.failed, 'bad')
        }
        if (now !== turn) return
        const keys = new Set(found.map((f) => `${f.bar}|${f.text}`))
        // 흔들린 막대는 다른 글자로 읽히기도 하므로 바코드는 두 번 이어서 같을 때만 받는다.
        const fresh = found.filter((f) => !known.has(`${f.bar}|${f.text}`) && (!f.bar || last.has(`${f.bar}|${f.text}`)))
        last = keys
        for (const f of fresh) {
          const key = `${f.bar}|${f.text}`
          if (known.has(key)) continue
          known.add(key)
          hits.push({ ...f, source: t.cameraName })
        }
        if (fresh.length) {
          showHits()
          results.lastElementChild?.scrollIntoView({ block: 'nearest' })
          say(t.more(hits.length), 'ok')
          video.dataset.hit = ''
          setTimeout(() => delete video.dataset.hit, 350)
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 110))
    }
  }
  $('[data-read-camera]').addEventListener('click', () => void camera())
  cameras.addEventListener('change', () => void camera(cameras.value))
  stopButton.addEventListener('click', () => {
    stop()
    $('[data-read-pick]').focus()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && stream) stop()
  })
  window.addEventListener('pagehide', release)

  // ───── 화면 ─────

  $('[data-read-screen]').hidden = !act.screen
  $('[data-read-screen]').addEventListener('click', async () => {
    try {
      const blob = await act.screen!()
      if (blob) await read([{ name: t.screenName, blob, whole: true }])
    } catch (error) {
      console.error(error)
      reset()
      say(t.screenError, 'bad')
    }
  })

  // ───── 읽은 것 모두 ─────

  $('[data-read-list]').addEventListener('click', () => {
    stop()
    act.list(hits)
  })
  let saving = false
  $('[data-read-excel]').addEventListener('click', async () => {
    if (saving || !hits.length) return
    saving = true
    try {
      const rows = hits.map((h, i) => [String(i + 1), titleOf(h), h.text, h.source])
      const where = await act.save(`${t.excelName}.xlsx`, await makeXlsx({ name: t.excelName, header: t.titles, rows }))
      if (where) {
        note.hidden = false
        note.textContent = copy.saved(where)
      }
    } catch (error) {
      console.error(error)
      note.hidden = false
      note.textContent = typeof error === 'string' ? `${copy.saveError} ${error}` : copy.saveError
    } finally {
      saving = false
    }
  })

  const filesOf = (list: Iterable<File>): ReadFile[] => [...list].map((f) => ({ name: f.name, blob: f }))
  $('[data-read-pick]').addEventListener('click', () => input.click())
  input.addEventListener('change', () => {
    const files = filesOf(input.files ?? [])
    input.value = ''
    void read(files)
  })
  root.addEventListener('dragenter', () => (drop.dataset.over = ''))
  root.addEventListener('dragleave', (event) => {
    if (!root.contains(event.relatedTarget as Node)) delete drop.dataset.over
  })
  root.addEventListener('drop', () => delete drop.dataset.over)
  return {
    read,
    /** 다른 화면으로 가면 카메라를 끈다. */
    leave: () => stream && stop(),
  }
}
