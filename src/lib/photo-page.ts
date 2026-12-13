// 사진 용량 줄이기 화면. 사진 목록, 설정, 위치 맞추기 창, 저장을 다룬다.
// 무거운 변환은 photo.worker.ts가 맡고, 이 파일은 상태를 화면에 옮기기만 한다.

import { photoCopy } from './photo-copy'
import {
  compareNames,
  defaultSettings,
  extensionFor,
  formats,
  keepsAlpha,
  lossy,
  numbered,
  originalFormat,
  safeName,
  shapeRatio,
  shapes,
  stemOf,
  targetBytes,
  targetLabel,
  targets,
  uniqueNames,
  type Format,
  type FormatChoice,
  type Naming,
  type Settings,
  type Shape,
  type TargetChoice,
} from './photo-core'
import {
  MAX_ZOOM,
  applyRotation,
  clamp,
  cropRect,
  defaultFraming,
  drawFramed,
  rotatedSize,
  type Framing,
  type Rotation,
} from './photo-geometry'
import type { PhotoMessage, PhotoRequest } from './photo.worker'
import { zipFiles } from './zip'

const root = document.querySelector<HTMLElement>('[data-photo]')!
const $ = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
const locale = document.documentElement.lang === 'en' ? 'en' : 'ko'
const copy = photoCopy[locale]

const app = $('[data-app]')
const dropzone = $('[data-dropzone]')
const photosPanel = $('[data-photos]')
const headingActions = $('[data-heading-actions]')
const addMoreButton = $<HTMLButtonElement>('[data-add-more]')
const addFolderButton = $<HTMLButtonElement>('[data-add-folder]')
const gridHint = $('[data-grid-hint]')
const footnote = document.querySelector<HTMLElement>('[data-footnote]')
const fileInput = $<HTMLInputElement>('[data-files]')
const folderInput = $<HTMLInputElement>('[data-folder]')
const chooseButton = $<HTMLButtonElement>('[data-choose]')
const folderButton = $<HTMLButtonElement>('[data-choose-folder]')
const clearButton = $<HTMLButtonElement>('[data-clear]')
const countLabel = $('[data-count]')
const notice = $('[data-notice]')
const grid = $<HTMLUListElement>('[data-grid]')
const cardTemplate = $<HTMLTemplateElement>('[data-card]')
const settingsForm = $<HTMLFieldSetElement>('[data-settings-form]')
const targetSelect = $<HTMLSelectElement>('[data-target-select]')
const formatSelect = $<HTMLSelectElement>('[data-format-select]')
const sizeSummary = $('[data-size-summary]')
const customBox = $('[data-custom]')
const customInput = $<HTMLInputElement>('[data-custom-kb]')
const maxWidthInput = $<HTMLInputElement>('[data-max-width]')
const maxHeightInput = $<HTMLInputElement>('[data-max-height]')
const numberBox = $('[data-naming-number]')
const prefixInput = $<HTMLInputElement>('[data-prefix]')
const startInput = $<HTMLInputElement>('[data-start]')
const runButton = $<HTMLButtonElement>('[data-run]')
const progress = $('[data-progress]')
const progressBar = $('[data-progress-bar]')
const cancelButton = $<HTMLButtonElement>('[data-cancel]')
const report = $('[data-report]')
const saveBox = $('[data-save]')
const zipButton = $<HTMLButtonElement>('[data-save-zip]')
const saveFolderButton = $<HTMLButtonElement>('[data-save-folder]')

// ───────────────────────── 상태 ─────────────────────────

type Status = 'idle' | 'reading' | 'working' | 'fits' | 'over' | 'error'
type Result = { blob: Blob; width: number; height: number; fits: boolean; url?: string }
type Photo = {
  id: number
  file: File
  path: string
  key: string
  /** 워커가 읽는 사진. 아이폰 사진(HEIC)은 미리 JPG로 바꿔 둔다. */
  source: Blob | null
  thumb: ImageBitmap | null
  preview: ImageBitmap | null
  /** 사진의 실제 가로·세로(회전 정보 반영) */
  width: number
  height: number
  framing: Framing
  status: Status
  result: Result | null
  error: 'unreadable' | 'unsupported' | 'failed' | null
  outputName: string
  el: HTMLLIElement
  canvas: HTMLCanvasElement
  thumbButton: HTMLButtonElement
  state: HTMLElement
  newName: HTMLElement
  oldName: HTMLElement
  sizes: HTMLElement
  dims: HTMLElement
  saveOne: HTMLAnchorElement
  rotate: HTMLButtonElement
  remove: HTMLButtonElement
}

const photos: Photo[] = []
let nextId = 1
let busy = false
let saving = false
// 변환하거나 위치를 맞춘 뒤 아직 모두 저장하지 않음. 창을 닫기 전에 물어본다.
let unsaved = false
const needsGuard = () => busy || saving || (unsaved && photos.length > 0)
let job = 0
const supported = new Set<Format>(['jpg', 'jpeg', 'png', 'bmp', 'gif', 'tiff'])
// 직접 입력하는 목표 용량(KB)과 최대 크기(px)의 범위
const KB_RANGE = [5, 100_000] as const
const PX_RANGE = [16, 20_000] as const

const STORAGE_KEY = 'photo-settings'
const settings: Settings = loadSettings()

function loadSettings(): Settings {
  const base = defaultSettings()
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<Settings> | null
    if (!saved || typeof saved !== 'object') return base
    return {
      target: targets.includes(saved.target as TargetChoice) ? (saved.target as TargetChoice) : base.target,
      customKb: Number(saved.customKb) > 0 ? Number(saved.customKb) : base.customKb,
      format: ([...formats, 'original'] as string[]).includes(saved.format as string)
        ? (saved.format as FormatChoice)
        : base.format,
      shape: shapes.includes(saved.shape as Shape) ? (saved.shape as Shape) : base.shape,
      maxWidth: Number(saved.maxWidth) > 0 ? Number(saved.maxWidth) : null,
      maxHeight: Number(saved.maxHeight) > 0 ? Number(saved.maxHeight) : null,
      naming: ['original', 'number'].includes(saved.naming as string) ? (saved.naming as Naming) : base.naming,
      start: typeof saved.start === 'string' ? saved.start.slice(0, 12) : base.start,
      prefix: typeof saved.prefix === 'string' ? saved.prefix.slice(0, 40) : base.prefix,
    }
  } catch {
    return base
  }
}

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {}
}

// ───────────────────────── 표시 도우미 ─────────────────────────

const decimal = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })
const whole = new Intl.NumberFormat(locale)

/** Windows 탐색기처럼 1KB=1024바이트로, KB는 올림해서 보여 준다. */
function size(bytes: number) {
  if (bytes < 1024) return `${whole.format(bytes)} B`
  if (bytes < 1024 * 1024) return `${whole.format(Math.ceil(bytes / 1024))} KB`
  return `${decimal.format(bytes / 1024 / 1024)} MB`
}

// 사진을 넣을 때의 안내(넣은 장수, 뺀 파일, 아이폰 사진 읽기)를 한 줄로 이어 보여 준다.
let noticeText = ''
let noticeError = false
let noticeQuiet = false

function showNotice() {
  const parts = [noticeText]
  if (heicWaiting > 0) parts.push(copy.heicLoading(heicWaiting))
  notice.textContent = parts.filter(Boolean).join(' ')
  notice.toggleAttribute('data-error', noticeError)
  // 넣은 장수만 알리는 안내는 제목 옆 장수와 같으므로 화면 읽기 프로그램에만 들려준다.
  notice.toggleAttribute('data-quiet', noticeQuiet && heicWaiting === 0)
}

function setNotice(message: string, error = false, quiet = false) {
  noticeText = message
  noticeError = error
  noticeQuiet = quiet
  showNotice()
}

function addNotice(message: string) {
  noticeText = [noticeText, message].filter(Boolean).join(' ')
  noticeError = true
  noticeQuiet = false
  showNotice()
}

const ratio = () => shapeRatio[settings.shape]

function outputFormat(photo: Photo): Format {
  return settings.format === 'original'
    ? originalFormat(photo.file.name, photo.file.type, supported)
    : settings.format
}

const readable = (photo: Photo) => photo.error !== 'unreadable'
/** 아직 변환하지 않은 사진. 변환하다 실패한 사진은 저장을 막지 않도록 따로 센다(다시 시도). */
const pending = () => photos.filter((photo) => readable(photo) && !photo.result && photo.status !== 'error')
const failedPhotos = () => photos.filter((photo) => readable(photo) && photo.status === 'error')
const tiffName = /\.tiff?$/i

// ───────────────────────── 워커 묶음 ─────────────────────────

type Task = {
  request: PhotoRequest
  kind: 'thumb' | 'convert'
  resolve: (message: PhotoMessage) => void
  reject: (reason: unknown) => void
}
type Slot = { worker: Worker; task: Task | null }

const poolSize = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 1))
const slots: Slot[] = []
const queue: Task[] = []

function spawn(): Slot {
  const worker = new Worker(new URL('./photo.worker.ts', import.meta.url), { type: 'module' })
  const slot: Slot = { worker, task: null }
  worker.addEventListener('message', (event: MessageEvent<PhotoMessage>) => {
    const task = slot.task
    slot.task = null
    task?.resolve(event.data)
    pump()
  })
  worker.addEventListener('error', (event) => {
    event.preventDefault()
    // 메모리가 모자라 워커가 죽은 경우: 맡은 일은 실패로 돌리고 새 워커를 띄운다.
    const task = slot.task
    slot.task = null
    worker.terminate()
    slots.splice(slots.indexOf(slot), 1)
    task?.resolve({ type: 'error', id: task.request.id, reason: 'failed' })
    pump()
  })
  return slot
}

function pump() {
  while (queue.length) {
    let slot = slots.find((candidate) => !candidate.task)
    if (!slot && slots.length < poolSize) {
      slot = spawn()
      slots.push(slot)
    }
    if (!slot) return
    const task = queue.shift()!
    slot.task = task
    slot.worker.postMessage(task.request)
  }
}

function enqueue(request: PhotoRequest, first = false) {
  return new Promise<PhotoMessage>((resolve, reject) => {
    const task: Task = { request, kind: request.type, resolve, reject }
    if (first) queue.unshift(task)
    else queue.push(task)
    pump()
  })
}

class Cancelled extends Error {}

/** 진행 중인 변환만 멈춘다. 미리보기 만들기는 그대로 둔다. */
function cancelConversions() {
  for (let i = queue.length - 1; i >= 0; i--) {
    if (queue[i].kind === 'convert') queue.splice(i, 1)[0].reject(new Cancelled())
  }
  for (const slot of [...slots]) {
    if (slot.task?.kind !== 'convert') continue
    slot.task.reject(new Cancelled())
    slot.task = null
    slot.worker.terminate()
    slots.splice(slots.indexOf(slot), 1)
  }
  pump()
}

// ───────────────────────── 사진 넣기 ─────────────────────────

const imageExtension = /\.(jpe?g|jfif|jpe|png|webp|gif|bmp|dib|avif|heic|heif|tiff?|ico)$/i
const heicExtension = /\.(heic|heif)$/i
const heicBrands = new Set(['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'mif1', 'msf1'])

const isImage = (file: File) => file.type.startsWith('image/') || imageExtension.test(file.name)

async function isHeic(file: File) {
  if (heicExtension.test(file.name) || /image\/hei[cf]/.test(file.type)) return true
  if (/\.avif$/i.test(file.name) || file.type === 'image/avif') return false
  try {
    const head = new Uint8Array(await file.slice(4, 12).arrayBuffer())
    const text = String.fromCharCode(...head)
    return text.startsWith('ftyp') && heicBrands.has(text.slice(4).trim())
  } catch {
    return false
  }
}

function entryFiles(entry: FileSystemEntry): Promise<File[]> {
  if (entry.isFile) {
    return new Promise((resolve) => (entry as FileSystemFileEntry).file((file) => resolve([file]), () => resolve([])))
  }
  if (!entry.isDirectory) return Promise.resolve([])
  const reader = (entry as FileSystemDirectoryEntry).createReader()
  return new Promise((resolve) => {
    const found: FileSystemEntry[] = []
    const readMore = () =>
      reader.readEntries(
        async (batch) => {
          if (batch.length) {
            found.push(...batch)
            readMore()
          } else {
            const nested = await Promise.all(found.map(entryFiles))
            resolve(nested.flat())
          }
        },
        () => resolve([]),
      )
    readMore()
  })
}

async function droppedFiles(data: DataTransfer): Promise<File[]> {
  const items = Array.from(data.items ?? []).filter((item) => item.kind === 'file')
  const entries = items.map((item) => item.webkitGetAsEntry?.() ?? null)
  if (entries.some((entry) => entry?.isDirectory)) {
    const nested = await Promise.all(
      entries.map((entry, i) => (entry ? entryFiles(entry) : Promise.resolve(items[i].getAsFile() ? [items[i].getAsFile()!] : []))),
    )
    return nested.flat()
  }
  return Array.from(data.files)
}

type CardParts = 'el' | 'canvas' | 'thumbButton' | 'state' | 'newName' | 'oldName' | 'sizes' | 'dims' | 'saveOne' | 'rotate' | 'remove'

function createCard(photo: Omit<Photo, CardParts>): Photo {
  const fragment = cardTemplate.content.cloneNode(true) as DocumentFragment
  const el = fragment.querySelector<HTMLLIElement>('.card')!
  const card: Photo = {
    ...photo,
    el,
    canvas: el.querySelector('canvas')!,
    thumbButton: el.querySelector('[data-adjust]')!,
    state: el.querySelector('[data-state]')!,
    newName: el.querySelector('[data-new-name]')!,
    oldName: el.querySelector('[data-old-name]')!,
    sizes: el.querySelector('[data-sizes]')!,
    dims: el.querySelector('[data-dims]')!,
    saveOne: el.querySelector('[data-save-one]')!,
    rotate: el.querySelector('[data-rotate]')!,
    remove: el.querySelector('[data-remove]')!,
  }
  card.thumbButton.addEventListener('click', () => openFramer(card))
  card.rotate.addEventListener('click', () => {
    card.framing.rotation = ((card.framing.rotation + 90) % 360) as Rotation
    framingChanged(card)
  })
  card.remove.addEventListener('click', () => removePhoto(card))
  return card
}

let heicChain: Promise<unknown> = Promise.resolve()
let heicWaiting = 0

async function addFiles(files: File[]) {
  if (busy || saving) {
    setNotice(copy.busyAdd, true)
    return
  }
  const images = files.filter(isImage)
  const skipped = files.length - images.length
  const known = new Set(photos.map((photo) => photo.key))
  let duplicates = 0
  const added: Photo[] = []
  for (const file of images) {
    const path = file.webkitRelativePath || file.name
    const key = `${path}|${file.size}|${file.lastModified}`
    if (known.has(key)) {
      duplicates++
      continue
    }
    known.add(key)
    const photo = createCard({
      id: nextId++,
      file,
      path,
      key,
      source: null,
      thumb: null,
      preview: null,
      width: 0,
      height: 0,
      framing: defaultFraming(),
      status: 'reading',
      result: null,
      error: null,
      outputName: file.name,
    })
    photos.push(photo)
    added.push(photo)
  }

  const messages: string[] = []
  if (added.length) messages.push(copy.added(added.length))
  if (duplicates) messages.push(copy.duplicate(duplicates))
  if (skipped) messages.push(copy.skipped(skipped))
  setNotice(messages.join(' '), !added.length && (skipped > 0 || duplicates > 0), added.length > 0 && !skipped && !duplicates)
  if (!added.length) return

  photos.sort((a, b) => compareNames(a.file.name, b.file.name) || compareNames(a.path, b.path))
  grid.append(...photos.map((photo) => photo.el))
  refreshNames()
  for (const photo of added) updateCard(photo)
  updateControls()

  for (const photo of added) {
    if (await isHeic(photo.file)) {
      heicWaiting++
      showNotice()
      heicChain = heicChain.then(() => readHeic(photo))
    } else {
      photo.source = photo.file
      loadThumb(photo)
    }
  }
}

async function readHeic(photo: Photo) {
  try {
    if (!photos.includes(photo)) return
    const { heicTo } = await import('heic-to')
    photo.source = await heicTo({ blob: photo.file, type: 'image/jpeg', quality: 0.95 })
    loadThumb(photo)
  } catch {
    photo.error = 'unreadable'
    photo.status = 'error'
    addNotice(copy.heicFailed(photo.file.name))
    refreshNames()
    updateControls()
  } finally {
    heicWaiting--
    showNotice()
  }
}

async function loadThumb(photo: Photo) {
  if (!photo.source) return
  const message = await enqueue({ type: 'thumb', id: photo.id, blob: photo.source, size: 480 })
  if (!photos.includes(photo)) {
    if (message.type === 'thumb') message.bitmap.close()
    return
  }
  if (message.type === 'thumb') {
    photo.thumb = message.bitmap
    photo.width = message.width
    photo.height = message.height
    photo.status = photo.result ? photo.status : 'idle'
    updateCard(photo)
  } else {
    // 읽지 못한 사진은 번호를 받지 않으므로 이름을 다시 매긴다.
    photo.error = 'unreadable'
    photo.status = 'error'
    refreshNames()
  }
  updateControls()
}

function closeBitmaps(photo: Photo) {
  photo.thumb?.close()
  photo.preview?.close()
  photo.thumb = null
  photo.preview = null
}

function dropResult(photo: Photo) {
  if (photo.result?.url) URL.revokeObjectURL(photo.result.url)
  photo.result = null
  if (photo.status !== 'error' || photo.error !== 'unreadable') {
    photo.status = photo.source ? 'idle' : 'reading'
    photo.error = null
  }
}

function removePhoto(photo: Photo) {
  if (busy || saving) return
  const index = photos.indexOf(photo)
  if (index < 0) return
  photos.splice(index, 1)
  dropResult(photo)
  closeBitmaps(photo)
  photo.el.remove()
  refreshNames()
  updateControls()
  const next = photos[Math.min(index, photos.length - 1)]
  ;(next?.thumbButton ?? (photos.length ? addMoreButton : chooseButton)).focus()
}

function clearAll() {
  if (busy || saving) return
  for (const photo of photos) {
    dropResult(photo)
    closeBitmaps(photo)
  }
  photos.length = 0
  unsaved = false
  grid.replaceChildren()
  setNotice('')
  refreshNames()
  updateControls()
  chooseButton.focus()
}

// ───────────────────────── 카드 그리기 ─────────────────────────

const THUMB_WIDTH = 300

function drawThumb(photo: Photo) {
  const shape = ratio()
  const box = shape ?? 3 / 4
  const canvas = photo.canvas
  const width = THUMB_WIDTH
  const height = Math.round(THUMB_WIDTH / box)
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, width, height)
  const image = photo.thumb
  if (!image) return
  ctx.imageSmoothingQuality = 'high'
  const crop = cropRect(image.width, image.height, shape, photo.framing)
  // 원래 비율은 칸 안에 잘리지 않게 넣는다.
  const scale = shape ? 1 : Math.min(width / crop.width, height / crop.height)
  const w = shape ? width : crop.width * scale
  const h = shape ? height : crop.height * scale
  ctx.save()
  ctx.translate((width - w) / 2, (height - h) / 2)
  // 투명을 못 담는 형식은 결과처럼 흰 바탕을 깐다.
  if (!keepsAlpha(outputFormat(photo))) {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, w, h)
  }
  drawFramed(ctx, image, image.width, image.height, crop, photo.framing.rotation, w, h)
  ctx.restore()
}

function updateCard(photo: Photo) {
  const name = photo.file.name
  photo.el.dataset.status = photo.status
  photo.el.toggleAttribute('data-unreadable', !readable(photo))
  photo.thumbButton.setAttribute('aria-label', copy.photoAction(name, copy.adjust))
  photo.thumbButton.title = copy.adjust
  photo.thumbButton.disabled = busy || saving || !photo.thumb
  photo.rotate.setAttribute('aria-label', copy.photoAction(name, copy.rotate))
  photo.rotate.title = copy.rotate
  photo.rotate.disabled = busy || saving || !photo.thumb
  photo.rotate.hidden = !readable(photo)
  photo.remove.setAttribute('aria-label', copy.photoAction(name, copy.remove))
  photo.remove.title = copy.remove
  photo.remove.disabled = busy || saving
  photo.el.style.setProperty('--ratio', String(ratio() ?? 3 / 4))
  drawThumb(photo)

  // 읽지 못한 사진은 저장되지 않으므로 새 이름 대신 원래 이름만 보여 준다.
  const shown = readable(photo) ? photo.outputName : name
  photo.newName.textContent = shown
  photo.newName.title = shown
  photo.oldName.textContent = shown === name ? '' : name
  photo.oldName.title = name

  const state = photo.state
  state.removeAttribute('data-kind')
  if (photo.status === 'working') {
    state.dataset.kind = 'working'
    state.textContent = copy.working
  } else if (photo.status === 'reading') {
    state.dataset.kind = 'working'
    state.textContent = ''
  } else if (photo.result) {
    state.dataset.kind = photo.result.fits ? 'fits' : 'over'
    state.textContent = (photo.result.fits ? '✓ ' : '! ') + size(photo.result.blob.size)
  } else if (photo.status === 'error') {
    state.dataset.kind = 'error'
    state.textContent = photo.error !== 'unreadable' ? copy.failed : tiffName.test(name) ? copy.unreadableTiff : copy.unreadable
  } else {
    state.textContent = ''
  }
  if (photo.status === 'reading') state.textContent = '…'

  const sizes = photo.sizes
  if (photo.result) {
    const strong = document.createElement('strong')
    strong.textContent = size(photo.result.blob.size)
    sizes.replaceChildren(`${size(photo.file.size)} → `, strong)
    photo.dims.textContent = `${photo.result.width}×${photo.result.height} px`
  } else {
    sizes.textContent = photo.error === 'unsupported' ? copy.unsupported : size(photo.file.size)
    photo.dims.textContent = photo.width ? `${photo.width}×${photo.height} px` : ''
  }

  const result = photo.result
  photo.saveOne.hidden = !result
  if (result) {
    result.url ??= URL.createObjectURL(result.blob)
    photo.saveOne.href = result.url
    photo.saveOne.download = photo.outputName
    photo.saveOne.textContent = copy.download
    photo.saveOne.setAttribute('aria-label', copy.photoAction(photo.outputName, copy.download))
  }
}

// ───────────────────────── 파일 이름 ─────────────────────────

function refreshNames() {
  // 읽지 못한 사진은 번호를 받지 않는다.
  const usable = photos.filter(readable)
  const stems = photos.map((photo) => {
    const index = usable.indexOf(photo)
    if (index >= 0 && settings.naming === 'number') return settings.prefix + numbered(settings.start, index)
    return stemOf(photo.file.name)
  })

  const names = uniqueNames(
    photos.map((photo, index) => `${safeName(stems[index])}.${extensionFor(outputFormat(photo))}`),
  )
  photos.forEach((photo, index) => {
    photo.outputName = names[index]
    updateCard(photo)
  })
}

// ───────────────────────── 설정 ─────────────────────────

const radio = (name: string) => root.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${name}"]`)

function writeForm() {
  targetSelect.value = settings.target
  formatSelect.value = settings.format
  for (const input of radio('shape')) input.checked = input.value === settings.shape
  for (const input of radio('naming')) input.checked = input.value === settings.naming
  customInput.value = String(settings.customKb)
  maxWidthInput.value = settings.maxWidth ? String(settings.maxWidth) : ''
  maxHeightInput.value = settings.maxHeight ? String(settings.maxHeight) : ''
  startInput.value = settings.start
  prefixInput.value = settings.prefix
}

const checked = (name: string) => root.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value

/** 최대 크기 칸. 비었거나 0 이하면 제한 없음, 범위를 벗어나면 가장 가까운 값으로. */
const pixels = (input: HTMLInputElement) => {
  const value = Math.round(Number(input.value))
  return input.value.trim() && Number.isFinite(value) && value > 0 ? clamp(value, ...PX_RANGE) : null
}

/** 화면의 설정을 읽는다. 사진을 다시 만들어야 하는 설정이 바뀌면 true. */
function readForm(): boolean {
  const before = JSON.stringify([targetBytes(settings), settings.format, settings.shape, settings.maxWidth, settings.maxHeight])
  if (targets.includes(targetSelect.value as TargetChoice)) settings.target = targetSelect.value as TargetChoice
  const custom = Math.round(Number(customInput.value))
  if (customInput.value.trim() && Number.isFinite(custom) && custom > 0) settings.customKb = clamp(custom, ...KB_RANGE)
  if (formatSelect.value) settings.format = formatSelect.value as FormatChoice
  settings.shape = (checked('shape') as Shape) ?? settings.shape
  settings.maxWidth = pixels(maxWidthInput)
  settings.maxHeight = pixels(maxHeightInput)
  settings.naming = (checked('naming') as Naming) ?? settings.naming
  settings.start = startInput.value.trim().slice(0, 12)
  settings.prefix = prefixInput.value.slice(0, 40)
  saveSettings()
  const after = JSON.stringify([targetBytes(settings), settings.format, settings.shape, settings.maxWidth, settings.maxHeight])
  return before !== after
}

function updateSettingsView() {
  customBox.hidden = settings.target !== 'custom'
  sizeSummary.textContent =
    settings.maxWidth || settings.maxHeight ? copy.sizeSummary(settings.maxWidth, settings.maxHeight) : copy.sizeOff
  numberBox.hidden = settings.naming !== 'number'
}

function settingsChanged() {
  const rebuild = readForm()
  updateSettingsView()
  if (rebuild) for (const photo of photos) dropResult(photo)
  refreshNames()
  updateControls()
}

/** 칸에 적힌 숫자를 실제로 쓰는 값으로 고쳐 보여 준다(범위 밖, 소수, 0 등). */
function tidyNumbers() {
  customInput.value = String(settings.customKb)
  maxWidthInput.value = settings.maxWidth ? String(settings.maxWidth) : ''
  maxHeightInput.value = settings.maxHeight ? String(settings.maxHeight) : ''
}

settingsForm.addEventListener('change', (event) => {
  window.clearTimeout(inputTimer)
  settingsChanged()
  if (event.target === customInput || event.target === maxWidthInput || event.target === maxHeightInput) tidyNumbers()
})
// 시작 번호는 숫자만 받는다.
startInput.addEventListener('input', () => {
  const digits = startInput.value.replace(/\D/g, '')
  if (digits !== startInput.value) startInput.value = digits
})
for (const input of [customInput, maxWidthInput, maxHeightInput, startInput, prefixInput]) {
  input.addEventListener('input', () => {
    // 숫자를 고치는 도중(빈칸 등)에는 결과를 지우지 않도록 조금 기다린다.
    window.clearTimeout(inputTimer)
    inputTimer = window.setTimeout(settingsChanged, 400)
  })
}
let inputTimer = 0

// ───────────────────────── 변환 ─────────────────────────

function updateControls() {
  const readableCount = photos.filter(readable).length
  const waiting = pending().length
  const failed = failedPhotos().length
  const converted = photos.filter((photo) => photo.result).length
  const totalSize = photos.reduce((sum, photo) => sum + photo.file.size, 0)

  countLabel.textContent = photos.length ? copy.count(photos.length, size(totalSize)) : ''
  // 사진이 없으면 큰 넣는 곳만, 있으면 제목 줄의 단추와 사진 목록만 보인다.
  dropzone.hidden = photos.length > 0
  headingActions.hidden = photos.length === 0
  gridHint.hidden = photos.length === 0
  if (footnote) footnote.hidden = false
  for (const button of [clearButton, chooseButton, folderButton, addMoreButton, addFolderButton]) button.disabled = busy || saving
  settingsForm.disabled = busy || saving

  // 변환하는 동안에는 진행 막대와 [그만하기]만 보인다.
  runButton.hidden = busy || (converted > 0 && waiting === 0 && failed === 0)
  runButton.disabled = saving || (waiting === 0 && failed === 0)
  runButton.textContent = !readableCount
    ? copy.runEmpty
    : waiting > 0
      ? converted > 0 || failed > 0
        ? copy.rerun(waiting)
        : copy.run(waiting)
      : failed > 0
        ? copy.retry(failed)
        : copy.run(readableCount)
  // 저장 단추와 함께 보일 때 [다시 시도]는 보조 단추로 둔다.
  runButton.classList.toggle('btn-primary', !(waiting === 0 && failed > 0 && converted > 0))
  cancelButton.hidden = !busy
  progress.hidden = !busy
  saveBox.hidden = busy || waiting > 0 || converted === 0
  zipButton.disabled = saving
  saveFolderButton.disabled = saving

  if (!busy && !saving) {
    report.removeAttribute('data-done')
    if (!photos.length) report.textContent = copy.needPhotos
    else if (!readableCount) report.textContent = copy.noReadable
    else if (waiting > 0 || (converted === 0 && failed === 0)) report.textContent = readyText(waiting || readableCount)
    else report.textContent = summary()
    if (waiting === 0 && converted > 0) report.dataset.done = ''
  }
}

function readyText(n: number) {
  const target = targetLabel(settings)
  const text = copy.ready(n, target, copy.formatNames[settings.format])
  // PNG·BMP·GIF·TIFF는 화질을 낮출 수 없어 목표 용량에 맞추려면 픽셀 수를 많이 줄인다.
  const shrinks = target && photos.some((photo) => readable(photo) && !lossy(outputFormat(photo)))
  return shrinks ? `${text}\n${copy.losslessNote}` : text
}

function summary() {
  const done = photos.filter((photo) => photo.result)
  const over = done.filter((photo) => !photo.result!.fits).length
  const failed = failedPhotos().length
  const unreadable = photos.filter((photo) => !readable(photo)).length
  const before = done.reduce((sum, photo) => sum + photo.file.size, 0)
  const after = done.reduce((sum, photo) => sum + photo.result!.blob.size, 0)
  const target = targetLabel(settings)
  const lines: string[] = []
  if (done.length) lines.push(target && !over ? copy.allFit(done.length, target) : copy.allDone(done.length))
  if (over) lines.push(copy.someOver(over))
  if (failed) lines.push(copy.someFailed(failed))
  if (unreadable) lines.push(copy.someUnreadable(unreadable))
  if (done.length) lines.push(copy.total(size(before), size(after)))
  return lines.join('\n')
}

async function run() {
  if (busy || saving) return
  // 남은 사진이 없으면 변환하지 못한 사진을 다시 해 본다.
  if (!pending().length) {
    for (const photo of failedPhotos()) {
      photo.status = 'idle'
      photo.error = null
    }
  }
  if (!pending().length) return
  // 기다리는 동안 두 번 눌리지 않도록 먼저 바쁨으로 둔다.
  busy = true
  const current = ++job
  if (pending().some((photo) => !photo.source)) {
    // 아직 읽는 중인 아이폰 사진이 있으면 다 읽을 때까지 기다린다.
    updateControls()
    report.textContent = copy.waitHeic
    await heicChain
    if (current !== job) return
  }
  const list = pending().filter((photo) => photo.source)
  if (!list.length) {
    busy = false
    for (const photo of photos) updateCard(photo)
    updateControls()
    return
  }
  let done = 0
  const total = list.length
  const bytes = targetBytes(settings)
  const shape = ratio()
  report.textContent = copy.progress(0, total)
  progressBar.style.width = '0%'
  for (const photo of list) {
    photo.status = 'working'
    photo.error = null
  }
  updateControls()
  for (const photo of photos) updateCard(photo)

  await Promise.all(
    list.map(async (photo) => {
      try {
        const message = await enqueue({
          type: 'convert',
          id: photo.id,
          blob: photo.source!,
          framing: { ...photo.framing },
          ratio: shape,
          maxWidth: settings.maxWidth,
          maxHeight: settings.maxHeight,
          format: outputFormat(photo),
          targetBytes: bytes,
        })
        if (current !== job || !photos.includes(photo)) return
        if (message.type === 'done') {
          photo.result = { blob: message.blob, width: message.width, height: message.height, fits: message.fits }
          photo.status = message.fits ? 'fits' : 'over'
        } else if (message.type === 'error') {
          photo.status = 'error'
          photo.error = message.reason
        }
      } catch (error) {
        if (!(error instanceof Cancelled)) {
          photo.status = 'error'
          photo.error = 'failed'
        }
        return
      }
      done++
      progressBar.style.width = `${Math.round((done / total) * 100)}%`
      report.textContent = copy.progress(done, total)
      updateCard(photo)
    }),
  )
  if (current !== job) return
  busy = false
  unsaved = true
  for (const photo of photos) updateCard(photo)
  updateControls()
  if (!saveBox.hidden) zipButton.focus({ preventScroll: true })
}

runButton.addEventListener('click', run)
cancelButton.addEventListener('click', () => {
  if (!busy) return
  job++
  cancelConversions()
  busy = false
  for (const photo of photos) {
    if (photo.status === 'working') photo.status = 'idle'
    updateCard(photo)
  }
  updateControls()
  report.textContent = copy.cancelled
  runButton.focus()
})

// ───────────────────────── 설정 칸 따라오기 ─────────────────────────
// 설정 칸 안에는 스크롤을 따로 두지 않는다(스크롤 막대는 페이지 하나만). 칸이 창보다 길면 페이지와 함께 움직이다가
// 내릴 때는 아래 끝(변환·저장 단추)이 보이는 곳에서, 올릴 때는 위 끝이 보이는 곳에서 멈춘다.
const settingsPanel = $<HTMLElement>('.settings')
const oneColumn = window.matchMedia('(max-width: 720px)')
const STICK_GAP = 16
let stickTop = STICK_GAP
let lastScroll = window.scrollY

function placeSettings(delta = 0) {
  if (oneColumn.matches) {
    settingsPanel.style.removeProperty('top')
    return
  }
  const lowest = Math.min(STICK_GAP, window.innerHeight - settingsPanel.offsetHeight - STICK_GAP)
  stickTop = clamp(stickTop - delta, lowest, STICK_GAP)
  settingsPanel.style.top = `${Math.round(stickTop)}px`
}

window.addEventListener(
  'scroll',
  () => {
    const y = window.scrollY
    placeSettings(y - lastScroll)
    lastScroll = y
  },
  { passive: true },
)
window.addEventListener('resize', () => placeSettings())
oneColumn.addEventListener('change', () => placeSettings())
new ResizeObserver(() => placeSettings()).observe(settingsPanel)

// ───────────────────────── 저장 ─────────────────────────

const outputs = () => photos.filter((photo) => photo.result).map((photo) => ({ name: photo.outputName, blob: photo.result!.blob }))

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

zipButton.addEventListener('click', async () => {
  if (saving) return
  saving = true
  updateControls()
  report.textContent = copy.zipping
  try {
    const zip = await zipFiles(outputs())
    downloadBlob(zip, `${copy.zipName}.zip`)
    unsaved = false
  } finally {
    saving = false
    updateControls()
  }
})

type DirectoryHandle = {
  name: string
  getFileHandle(name: string, options?: { create?: boolean }): Promise<{
    createWritable(): Promise<{ write(data: Blob): Promise<void>; close(): Promise<void> }>
  }>
}
type PickerWindow = Window & {
  showDirectoryPicker?: (options?: { id?: string; mode?: 'read' | 'readwrite'; startIn?: string }) => Promise<DirectoryHandle>
}
const picker = (window as PickerWindow).showDirectoryPicker
saveFolderButton.hidden = typeof picker !== 'function'

async function exists(directory: DirectoryHandle, name: string) {
  try {
    await directory.getFileHandle(name)
    return true
  } catch {
    return false
  }
}

saveFolderButton.addEventListener('click', async () => {
  if (saving || !picker) return
  let directory: DirectoryHandle
  try {
    directory = await picker.call(window, { id: 'photo-save', mode: 'readwrite', startIn: 'pictures' })
  } catch {
    return // 고르기를 취소함
  }
  saving = true
  updateControls()
  const files = outputs()
  let written = 0
  try {
    for (const file of files) {
      // 폴더에 같은 이름이 있으면 덮어쓰지 않고 번호를 붙인다. (학생 원본 사진을 지키기 위해)
      let name = file.name
      const dot = name.lastIndexOf('.')
      for (let n = 2; await exists(directory, name); n++) name = `${file.name.slice(0, dot)} (${n})${file.name.slice(dot)}`
      const handle = await directory.getFileHandle(name, { create: true })
      const writable = await handle.createWritable()
      await writable.write(file.blob)
      await writable.close()
      written++
      report.textContent = copy.saving(written, files.length)
    }
    saving = false
    unsaved = false
    updateControls()
    report.textContent = copy.savedFolder(written, directory.name)
  } catch {
    saving = false
    updateControls()
    report.textContent = copy.saveFailed
  }
})

// ───────────────────────── 위치 맞추기 창 ─────────────────────────

const framer = $<HTMLDialogElement>('[data-framer]')
const stage = $<HTMLCanvasElement>('[data-stage]')
const framerName = $('[data-framer-name]')
const framerPosition = $('[data-framer-position]')
const framerHelp = $('[data-framer-help]')
const zoomInput = $<HTMLInputElement>('[data-zoom]')
const prevButton = $<HTMLButtonElement>('[data-prev]')
const nextButton = $<HTMLButtonElement>('[data-next]')
let framed: Photo | null = null
let stageView = { left: 0, top: 0, scale: 1, width: 1, height: 1 }

const framable = () => photos.filter((photo) => photo.thumb)

function openFramer(photo: Photo) {
  if (busy || saving || !photo.thumb) return
  framed = photo
  if (!framer.open) framer.showModal()
  showFramed()
  stage.focus({ preventScroll: true })
}

function showFramed() {
  const photo = framed
  if (!photo) return
  const list = framable()
  const index = list.indexOf(photo)
  framerName.textContent = photo.outputName === photo.file.name ? photo.file.name : `${photo.file.name} → ${photo.outputName}`
  framerPosition.textContent = copy.position(index + 1, list.length)
  prevButton.disabled = index <= 0
  nextButton.disabled = index >= list.length - 1
  framerHelp.textContent = settings.shape === '3x4' || settings.shape === 'passport' ? copy.framerHelp : copy.framerFreeHelp
  zoomInput.max = String(MAX_ZOOM)
  zoomInput.value = String(photo.framing.zoom)
  drawStage()
  // 큰 미리보기는 지금 사진과 바로 옆 사진만 남긴다.
  for (const other of photos) {
    const distance = Math.abs(list.indexOf(other) - index)
    if (other.preview && (distance > 1 || list.indexOf(other) < 0)) {
      other.preview.close()
      other.preview = null
    }
  }
  if (!photo.preview && photo.source) {
    enqueue({ type: 'thumb', id: photo.id, blob: photo.source, size: 1600 }, true).then((message) => {
      if (message.type !== 'thumb') return
      if (!photos.includes(photo) || photo.preview) {
        message.bitmap.close()
        return
      }
      photo.preview = message.bitmap
      if (framed === photo) drawStage()
    })
  }
}

function drawStage() {
  const photo = framed
  if (!photo || !framer.open) return
  const image = photo.preview ?? photo.thumb
  if (!image) return
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const width = Math.max(1, Math.round(stage.clientWidth * dpr))
  const height = Math.max(1, Math.round(stage.clientHeight * dpr))
  if (stage.width !== width || stage.height !== height) {
    stage.width = width
    stage.height = height
  }
  const ctx = stage.getContext('2d')!
  ctx.clearRect(0, 0, width, height)
  const { rotation } = photo.framing
  const turned = rotatedSize(image.width, image.height, rotation)
  const scale = Math.min((width * 0.94) / turned.width, (height * 0.94) / turned.height)
  const left = (width - turned.width * scale) / 2
  const top = (height - turned.height * scale) / 2
  stageView = { left, top, scale, width: turned.width, height: turned.height }

  ctx.save()
  ctx.imageSmoothingQuality = 'high'
  ctx.translate(left, top)
  ctx.scale(scale, scale)
  if (!keepsAlpha(outputFormat(photo))) {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, turned.width, turned.height)
  }
  applyRotation(ctx, image.width, image.height, rotation)
  ctx.drawImage(image, 0, 0, image.width, image.height)
  ctx.restore()

  const crop = cropRect(image.width, image.height, ratio(), photo.framing)
  const x = left + crop.x * scale
  const y = top + crop.y * scale
  const w = crop.width * scale
  const h = crop.height * scale
  ctx.fillStyle = 'rgba(12, 18, 15, 0.62)'
  ctx.beginPath()
  ctx.rect(0, 0, width, height)
  ctx.rect(x, y, w, h)
  ctx.fill('evenodd')
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 2 * dpr
  ctx.strokeRect(x, y, w, h)

  ctx.setLineDash([6 * dpr, 5 * dpr])
  ctx.lineWidth = 1.5 * dpr
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'
  ctx.beginPath()
  if (settings.shape === '3x4' || settings.shape === 'passport') {
    // 증명사진에서 얼굴이 들어갈 자리
    ctx.ellipse(x + w / 2, y + h * 0.43, w * 0.28, h * 0.3, 0, 0, Math.PI * 2)
  } else {
    for (const part of [1 / 3, 2 / 3]) {
      ctx.moveTo(x + w * part, y)
      ctx.lineTo(x + w * part, y + h)
      ctx.moveTo(x, y + h * part)
      ctx.lineTo(x + w, y + h * part)
    }
  }
  ctx.stroke()
  ctx.setLineDash([])
}

function framingChanged(photo: Photo) {
  unsaved = true
  if (photo.result || photo.status !== 'idle') dropResult(photo)
  updateCard(photo)
  updateControls()
  if (framed === photo) {
    zoomInput.value = String(photo.framing.zoom)
    drawStage()
  }
}

/** 잘라 낼 영역을 그림 좌표로 dx, dy만큼 옮긴다. */
function moveCrop(photo: Photo, dx: number, dy: number, from = photo.framing) {
  const image = photo.preview ?? photo.thumb
  if (!image) return
  const crop = cropRect(image.width, image.height, ratio(), from)
  const turned = rotatedSize(image.width, image.height, from.rotation)
  const slackX = turned.width - crop.width
  const slackY = turned.height - crop.height
  photo.framing = {
    ...photo.framing,
    x: slackX > 0.5 ? clamp((crop.x + dx) / slackX, 0, 1) : 0.5,
    y: slackY > 0.5 ? clamp((crop.y + dy) / slackY, 0, 1) : 0.5,
  }
}

function setZoom(photo: Photo, zoom: number) {
  const image = photo.preview ?? photo.thumb
  if (!image) return
  const before = cropRect(image.width, image.height, ratio(), photo.framing)
  const centerX = before.x + before.width / 2
  const centerY = before.y + before.height / 2
  const next = { ...photo.framing, zoom: clamp(zoom, 1, MAX_ZOOM) }
  const after = cropRect(image.width, image.height, ratio(), { ...next, x: 0, y: 0 })
  const turned = rotatedSize(image.width, image.height, next.rotation)
  const slackX = turned.width - after.width
  const slackY = turned.height - after.height
  next.x = slackX > 0.5 ? clamp((centerX - after.width / 2) / slackX, 0, 1) : 0.5
  next.y = slackY > 0.5 ? clamp((centerY - after.height / 2) / slackY, 0, 1) : 0.5
  photo.framing = next
  framingChanged(photo)
}

let drag: { pointer: number; x: number; y: number; from: Framing } | null = null
let frameRequest = 0

stage.addEventListener('pointerdown', (event) => {
  if (!framed) return
  drag = { pointer: event.pointerId, x: event.clientX, y: event.clientY, from: { ...framed.framing } }
  stage.setPointerCapture(event.pointerId)
})
stage.addEventListener('pointermove', (event) => {
  if (!drag || !framed || drag.pointer !== event.pointerId) return
  const dpr = stage.width / Math.max(1, stage.clientWidth)
  const image = framed.preview ?? framed.thumb
  if (!image) return
  // 화면에서 움직인 거리를 미리보기 그림의 픽셀로 바꾼다.
  const factor = dpr / stageView.scale
  moveCrop(framed, (event.clientX - drag.x) * factor, (event.clientY - drag.y) * factor, drag.from)
  cancelAnimationFrame(frameRequest)
  frameRequest = requestAnimationFrame(() => framed && framingChanged(framed))
})
const endDrag = (event: PointerEvent) => {
  if (drag?.pointer === event.pointerId) drag = null
}
stage.addEventListener('pointerup', endDrag)
stage.addEventListener('pointercancel', endDrag)
stage.addEventListener(
  'wheel',
  (event) => {
    if (!framed) return
    event.preventDefault()
    setZoom(framed, framed.framing.zoom * Math.exp(-event.deltaY * 0.0015))
  },
  { passive: false },
)
stage.addEventListener('keydown', (event) => {
  const photo = framed
  const image = photo && (photo.preview ?? photo.thumb)
  if (!photo || !image) return
  const crop = cropRect(image.width, image.height, ratio(), photo.framing)
  const step = (event.shiftKey ? 0.1 : 0.02) * Math.max(crop.width, crop.height)
  const moves: Record<string, [number, number]> = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  }
  if (moves[event.key]) {
    event.preventDefault()
    moveCrop(photo, ...moves[event.key])
    framingChanged(photo)
  } else if (event.key === '+' || event.key === '=') {
    event.preventDefault()
    setZoom(photo, photo.framing.zoom + 0.1)
  } else if (event.key === '-' || event.key === '_') {
    event.preventDefault()
    setZoom(photo, photo.framing.zoom - 0.1)
  }
})
zoomInput.addEventListener('input', () => framed && setZoom(framed, Number(zoomInput.value)))

function rotateFramed(turn: 90 | 270) {
  if (!framed) return
  framed.framing = { ...framed.framing, rotation: ((framed.framing.rotation + turn) % 360) as Rotation }
  framingChanged(framed)
}
$('[data-rotate-left]').addEventListener('click', () => rotateFramed(270))
$('[data-rotate-right]').addEventListener('click', () => rotateFramed(90))
$('[data-reset]').addEventListener('click', () => {
  if (!framed) return
  framed.framing = defaultFraming()
  framingChanged(framed)
})

function step(offset: number) {
  const list = framable()
  const index = framed ? list.indexOf(framed) : -1
  const next = list[index + offset]
  if (!next) return
  framed = next
  showFramed()
}
prevButton.addEventListener('click', () => step(-1))
nextButton.addEventListener('click', () => step(1))
framer.addEventListener('keydown', (event) => {
  if (event.target === stage) return
  if (event.key === 'PageUp') step(-1)
  if (event.key === 'PageDown') step(1)
})
$('[data-framer-done]').addEventListener('click', () => framer.close())
$('[data-framer-close]').addEventListener('click', () => framer.close())
framer.addEventListener('close', () => {
  const photo = framed
  framed = null
  drag = null
  photo?.thumbButton.focus({ preventScroll: true })
})
// 창 밖(어두운 곳)을 누르면 닫는다.
framer.addEventListener('click', (event) => {
  if (event.target === framer) framer.close()
})
new ResizeObserver(() => drawStage()).observe(stage)

// ───────────────────────── 끌어다 놓기와 파일 고르기 ─────────────────────────

chooseButton.addEventListener('click', () => fileInput.click())
folderButton.addEventListener('click', () => folderInput.click())
addMoreButton.addEventListener('click', () => fileInput.click())
addFolderButton.addEventListener('click', () => folderInput.click())
folderInput.webkitdirectory = true
fileInput.addEventListener('change', () => {
  if (fileInput.files) addFiles(Array.from(fileInput.files))
  fileInput.value = ''
})
folderInput.addEventListener('change', () => {
  if (folderInput.files) addFiles(Array.from(folderInput.files))
  folderInput.value = ''
})
clearButton.addEventListener('click', clearAll)
// Ctrl+V: 탐색기에서 복사한 사진 파일이나 화면 캡처를 붙여 넣는다.
document.addEventListener('paste', (event) => {
  if (framer.open || (event.target as Element | null)?.closest?.('input, textarea, select, [contenteditable]')) return
  const files = Array.from(event.clipboardData?.files ?? [])
  if (!files.length) return
  event.preventDefault()
  addFiles(files)
})

const isFileDrag = (event: DragEvent) => event.dataTransfer?.types.includes('Files') ?? false
let dragDepth = 0
photosPanel.addEventListener('dragenter', (event) => {
  if (!isFileDrag(event)) return
  event.preventDefault()
  dragDepth++
  photosPanel.toggleAttribute('data-dragging', !busy && !saving)
})
photosPanel.addEventListener('dragleave', () => {
  dragDepth = Math.max(0, dragDepth - 1)
  if (!dragDepth) photosPanel.removeAttribute('data-dragging')
})
photosPanel.addEventListener('dragover', (event) => {
  if (!isFileDrag(event) || !event.dataTransfer) return
  event.preventDefault()
  event.dataTransfer.dropEffect = busy || saving ? 'none' : 'copy'
})
photosPanel.addEventListener('drop', async (event) => {
  if (!event.dataTransfer || !isFileDrag(event)) return
  event.preventDefault()
  dragDepth = 0
  photosPanel.removeAttribute('data-dragging')
  addFiles(await droppedFiles(event.dataTransfer))
})
// 패널 밖에 떨어뜨린 파일이 이 페이지를 덮어 열지 않게 한다.
window.addEventListener('dragover', (event) => {
  if (isFileDrag(event)) event.preventDefault()
})
window.addEventListener('drop', (event) => {
  if (isFileDrag(event)) event.preventDefault()
  dragDepth = 0
  photosPanel.removeAttribute('data-dragging')
})
// 저장하지 않은 사진이 있으면 페이지를 닫거나 옮기기 전에 브라우저가 묻는다.
window.addEventListener('beforeunload', (event) => {
  if (needsGuard()) event.preventDefault()
})
window.addEventListener('pagehide', (event) => {
  if (event.persisted) return
  for (const photo of photos) if (photo.result?.url) URL.revokeObjectURL(photo.result.url)
})

// ───────────────────────── 시작 ─────────────────────────

async function canEncode(type: string) {
  try {
    const canvas = new OffscreenCanvas(2, 2)
    canvas.getContext('2d')?.fillRect(0, 0, 2, 2)
    const blob = await canvas.convertToBlob({ type })
    return blob.type === type
  } catch {
    return false
  }
}

async function start() {
  if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') {
    app.hidden = false
    report.textContent = copy.unsupported
    runButton.disabled = true
    for (const button of [chooseButton, folderButton, addMoreButton, addFolderButton]) button.disabled = true
    return
  }
  const [webp, avif] = await Promise.all([canEncode('image/webp'), canEncode('image/avif')])
  if (webp) supported.add('webp')
  if (avif) supported.add('avif')
  for (const format of ['webp', 'avif'] as const) {
    const option = root.querySelector<HTMLOptionElement>(`[data-format-chip="${format}"]`)
    if (option) {
      option.hidden = !supported.has(format)
      option.disabled = !supported.has(format)
    }
  }
  if (settings.format !== 'original' && !supported.has(settings.format)) settings.format = 'jpg'
  writeForm()
  updateSettingsView()
  refreshNames()
  updateControls()
  app.hidden = false
}

start()
