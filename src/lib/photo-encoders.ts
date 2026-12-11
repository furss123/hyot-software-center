// 브라우저가 직접 만들지 못하는 형식(BMP, TIFF, GIF)을 픽셀에서 바로 만든다.
// 넘겨받는 픽셀은 흰 배경 위에 그린 불투명한 사진이라 투명도는 다루지 않는다.
// 다시 저장할 필요가 없는 JPG에서 촬영 정보만 빼는 plainJpeg도 여기 있다.
// 데스크톱 앱(PhotoResizer/src/photo-encoders.ts)과 같은 파일.

/** 24비트 BMP 파일 크기. 한 줄은 4바이트 단위로 채운다. */
export const bmpSize = (width: number, height: number) => 54 + Math.ceil((width * 3) / 4) * 4 * height

export function encodeBmp({ width, height, data }: ImageData): Blob {
  const row = Math.ceil((width * 3) / 4) * 4
  const size = 54 + row * height
  const buffer = new ArrayBuffer(size)
  const view = new DataView(buffer)
  const out = new Uint8Array(buffer)
  out[0] = 0x42 // B
  out[1] = 0x4d // M
  view.setUint32(2, size, true)
  view.setUint32(10, 54, true)
  view.setUint32(14, 40, true)
  view.setInt32(18, width, true)
  view.setInt32(22, height, true) // 양수: 아래 줄부터 저장
  view.setUint16(26, 1, true)
  view.setUint16(28, 24, true)
  view.setUint32(34, row * height, true)
  view.setInt32(38, 2835, true) // 72 DPI
  view.setInt32(42, 2835, true)
  for (let y = 0; y < height; y++) {
    let dst = 54 + (height - 1 - y) * row
    let src = y * width * 4
    for (let x = 0; x < width; x++, src += 4, dst += 3) {
      out[dst] = data[src + 2]
      out[dst + 1] = data[src + 1]
      out[dst + 2] = data[src]
    }
  }
  return new Blob([buffer], { type: 'image/bmp' })
}

const TIFF_HEADER = 180

/** 압축하지 않은 RGB TIFF 파일 크기 */
export const tiffSize = (width: number, height: number) => TIFF_HEADER + width * height * 3

export function encodeTiff({ width, height, data }: ImageData): Blob {
  const pixels = width * height * 3
  const buffer = new ArrayBuffer(TIFF_HEADER + pixels)
  const view = new DataView(buffer)
  const out = new Uint8Array(buffer)
  out[0] = 0x49 // II: little-endian
  out[1] = 0x49
  view.setUint16(2, 42, true)
  view.setUint32(4, 8, true)
  // 태그 12개(150바이트) 뒤에 BitsPerSample(158), 가로·세로 해상도(164, 172), 픽셀(180)을 둔다.
  const SHORT = 3
  const LONG = 4
  const RATIONAL = 5
  const entries: [tag: number, type: number, count: number, value: number][] = [
    [256, LONG, 1, width],
    [257, LONG, 1, height],
    [258, SHORT, 3, 158],
    [259, SHORT, 1, 1], // 압축 없음
    [262, SHORT, 1, 2], // RGB
    [273, LONG, 1, TIFF_HEADER],
    [277, SHORT, 1, 3],
    [278, LONG, 1, height],
    [279, LONG, 1, pixels],
    [282, RATIONAL, 1, 164],
    [283, RATIONAL, 1, 172],
    [296, SHORT, 1, 2], // 인치
  ]
  view.setUint16(8, entries.length, true)
  entries.forEach(([tag, type, count, value], i) => {
    const at = 10 + i * 12
    view.setUint16(at, tag, true)
    view.setUint16(at + 2, type, true)
    view.setUint32(at + 4, count, true)
    if (type === SHORT && count === 1) view.setUint16(at + 8, value, true)
    else view.setUint32(at + 8, value, true)
  })
  view.setUint32(10 + entries.length * 12, 0, true)
  for (let i = 0; i < 3; i++) view.setUint16(158 + i * 2, 8, true)
  for (const at of [164, 172]) {
    view.setUint32(at, 72, true)
    view.setUint32(at + 4, 1, true)
  }
  for (let src = 0, dst = TIFF_HEADER; dst < out.length; src += 4, dst += 3) {
    out[dst] = data[src]
    out[dst + 1] = data[src + 1]
    out[dst + 2] = data[src + 2]
  }
  return new Blob([buffer], { type: 'image/tiff' })
}

/** 사진에서 고른 색으로 256색 팔레트를 만든다(median cut). */
function buildPalette(data: Uint8ClampedArray, colors = 256): Uint8Array {
  const total = data.length / 4
  const step = Math.max(1, Math.floor(total / 65536))
  const count = Math.ceil(total / step)
  const samples = new Uint8Array(count * 3)
  for (let i = 0, s = 0; i < total && s < count; i += step, s++) {
    samples[s * 3] = data[i * 4]
    samples[s * 3 + 1] = data[i * 4 + 1]
    samples[s * 3 + 2] = data[i * 4 + 2]
  }
  const order = new Uint32Array(count)
  for (let i = 0; i < count; i++) order[i] = i

  type Box = { start: number; end: number; channel: number; range: number }
  const measure = (start: number, end: number): Box => {
    const min = [255, 255, 255]
    const max = [0, 0, 0]
    for (let i = start; i < end; i++) {
      const at = order[i] * 3
      for (let c = 0; c < 3; c++) {
        const value = samples[at + c]
        if (value < min[c]) min[c] = value
        if (value > max[c]) max[c] = value
      }
    }
    const ranges = [max[0] - min[0], max[1] - min[1], max[2] - min[2]]
    const channel = ranges.indexOf(Math.max(...ranges))
    return { start, end, channel, range: ranges[channel] }
  }

  const boxes = [measure(0, count)]
  while (boxes.length < colors) {
    // 색 범위와 개수가 함께 큰 상자를 먼저 나눈다.
    let pick = -1
    let best = 0
    boxes.forEach((box, i) => {
      const score = box.range * Math.sqrt(box.end - box.start)
      if (box.end - box.start > 1 && box.range > 0 && score > best) {
        best = score
        pick = i
      }
    })
    if (pick < 0) break
    const box = boxes[pick]
    const part = order.subarray(box.start, box.end)
    const channel = box.channel
    part.sort((a, b) => samples[a * 3 + channel] - samples[b * 3 + channel])
    const middle = box.start + ((box.end - box.start) >> 1)
    boxes.splice(pick, 1, measure(box.start, middle), measure(middle, box.end))
  }

  const palette = new Uint8Array(colors * 3)
  boxes.forEach((box, i) => {
    let r = 0
    let g = 0
    let b = 0
    for (let j = box.start; j < box.end; j++) {
      const at = order[j] * 3
      r += samples[at]
      g += samples[at + 1]
      b += samples[at + 2]
    }
    const n = Math.max(1, box.end - box.start)
    palette[i * 3] = Math.round(r / n)
    palette[i * 3 + 1] = Math.round(g / n)
    palette[i * 3 + 2] = Math.round(b / n)
  })
  // 쓰지 않은 칸은 검은색으로 남는다. GIF 색상표는 256칸을 그대로 쓴다.
  return palette
}

/** 팔레트 색으로 바꾸며 오차를 이웃 픽셀로 흩뿌린다(Floyd–Steinberg). */
function mapToPalette(image: ImageData, palette: Uint8Array): Uint8Array {
  const { width, height, data } = image
  const size = palette.length / 3
  const cache = new Int16Array(32768).fill(-1)
  const nearest = (r: number, g: number, b: number) => {
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3)
    let index = cache[key]
    if (index >= 0) return index
    let best = Infinity
    for (let i = 0; i < size; i++) {
      const dr = palette[i * 3] - r
      const dg = palette[i * 3 + 1] - g
      const db = palette[i * 3 + 2] - b
      const distance = dr * dr * 2 + dg * dg * 4 + db * db * 3
      if (distance < best) {
        best = distance
        index = i
      }
    }
    cache[key] = index
    return index
  }
  const indices = new Uint8Array(width * height)
  let current = new Float32Array((width + 2) * 3)
  let next = new Float32Array((width + 2) * 3)
  for (let y = 0; y < height; y++) {
    next.fill(0)
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4
      const e = (x + 1) * 3
      const r = Math.min(255, Math.max(0, data[at] + current[e]))
      const g = Math.min(255, Math.max(0, data[at + 1] + current[e + 1]))
      const b = Math.min(255, Math.max(0, data[at + 2] + current[e + 2]))
      const index = nearest(r | 0, g | 0, b | 0)
      indices[y * width + x] = index
      const errors = [r - palette[index * 3], g - palette[index * 3 + 1], b - palette[index * 3 + 2]]
      for (let c = 0; c < 3; c++) {
        const error = errors[c]
        current[e + 3 + c] += (error * 7) / 16
        next[e - 3 + c] += (error * 3) / 16
        next[e + c] += (error * 5) / 16
        next[e + 3 + c] += error / 16
      }
    }
    ;[current, next] = [next, current]
  }
  return indices
}

/** GIF 이미지 데이터(LZW, 255바이트 묶음)를 out에 쓰고 끝 위치를 돌려준다. */
function writeLzw(out: Uint8Array, start: number, minCodeSize: number, indices: Uint8Array): number {
  let p = start
  out[p++] = minCodeSize
  let block = p++
  const clearCode = 1 << minCodeSize
  const endCode = clearCode + 1
  let nextCode = endCode + 1
  let codeSize = minCodeSize + 1
  let bits = 0
  let shift = 0
  const table = new Int16Array(4096 * 256).fill(-1)
  const used: number[] = []

  const flush = (limit: number) => {
    while (shift >= limit) {
      out[p++] = bits & 0xff
      bits >>>= 8
      shift -= 8
      if (p === block + 256) {
        out[block] = 255
        block = p++
      }
    }
  }
  const emit = (code: number) => {
    bits |= code << shift
    shift += codeSize
    flush(8)
  }

  emit(clearCode)
  let prefix = indices[0]
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i]
    const key = (prefix << 8) | k
    const code = table[key]
    if (code >= 0) {
      prefix = code
      continue
    }
    emit(prefix)
    if (nextCode === 4096) {
      emit(clearCode)
      for (const at of used) table[at] = -1
      used.length = 0
      nextCode = endCode + 1
      codeSize = minCodeSize + 1
    } else {
      if (nextCode >= 1 << codeSize) codeSize++
      table[key] = nextCode++
      used.push(key)
    }
    prefix = k
  }
  emit(prefix)
  emit(endCode)
  flush(1)
  if (block + 1 === p) {
    out[block] = 0
  } else {
    out[block] = p - block - 1
    out[p++] = 0
  }
  return p
}

export function encodeGif(image: ImageData): Blob {
  const { width, height } = image
  const palette = buildPalette(image.data)
  const indices = mapToPalette(image, palette)
  const pixels = width * height
  // LZW 코드는 최대 12비트라 픽셀당 1.5바이트를 넘지 않는다. 255바이트마다 길이 1바이트가 붙는다.
  const capacity = 13 + 768 + 10 + Math.ceil((pixels * 1.5 + 64) * (256 / 255)) + 64
  const out = new Uint8Array(capacity)
  const view = new DataView(out.buffer)
  out.set([0x47, 0x49, 0x46, 0x38, 0x39, 0x61], 0) // GIF89a
  view.setUint16(6, width, true)
  view.setUint16(8, height, true)
  out[10] = 0xf7 // 전역 색상표 256색
  out[11] = 0
  out[12] = 0
  out.set(palette, 13)
  let p = 13 + 768
  out[p++] = 0x2c
  view.setUint16(p, 0, true)
  view.setUint16(p + 2, 0, true)
  view.setUint16(p + 4, width, true)
  view.setUint16(p + 6, height, true)
  out[p + 8] = 0
  p += 9
  p = writeLzw(out, p, 8, indices)
  out[p++] = 0x3b
  return new Blob([out.subarray(0, p)], { type: 'image/gif' })
}

// ───────────────────────── 그대로 쓰는 JPG ─────────────────────────

const startsWith = (bytes: Uint8Array, text: string) =>
  bytes.length >= text.length && [...text].every((char, i) => bytes[i] === char.charCodeAt(0))

/** EXIF의 회전 정보(1이면 그대로). 읽을 수 없으면 0. */
function orientationOf(app1: Uint8Array): number {
  if (!startsWith(app1, 'Exif\0\0')) return 1 // XMP 같은 다른 APP1: 회전 정보 없음
  const t = app1.subarray(6)
  if (t.length < 8) return 0
  const little = t[0] === 0x49 && t[1] === 0x49
  if (!little && !(t[0] === 0x4d && t[1] === 0x4d)) return 0
  const u16 = (o: number) => (little ? t[o] | (t[o + 1] << 8) : (t[o] << 8) | t[o + 1])
  const u32 = (o: number) =>
    (little ? t[o] | (t[o + 1] << 8) | (t[o + 2] << 16) | (t[o + 3] << 24) : (t[o] << 24) | (t[o + 1] << 16) | (t[o + 2] << 8) | t[o + 3]) >>> 0
  const ifd = u32(4)
  if (ifd + 2 > t.length) return 0
  const count = u16(ifd)
  for (let k = 0; k < count; k++) {
    const entry = ifd + 2 + k * 12
    if (entry + 12 > t.length) return 0
    if (u16(entry) === 0x0112) return u16(entry + 8)
  }
  return 1
}

/**
 * 다시 저장하지 않고 그대로 써도 되는 JPG면, 촬영 정보(EXIF·위치·XMP·메모 등)만 뺀 파일을 돌려준다.
 * 다시 저장하면 화질이 조금이라도 떨어지므로, 이미 목표 용량 안인 사진은 이렇게 원본을 지킨다. 아니면 null.
 * - 기본(baseline) JPG에 흑백·컬러(성분 1·3개)만. 그 밖의 종류는 받는 곳에서 못 읽을 수 있어 새로 저장한다.
 * - 회전 정보가 1(그대로)이 아니면 null. 회전 정보를 빼면 옆으로 누워 보이므로 새로 저장해 똑바로 세운다.
 * - 색 정보(ICC)와 JFIF·Adobe 머리글은 남겨 색이 바뀌지 않게 한다. 사진 끝 뒤에 붙은 것(휴대폰의 보조 사진 등)은 버린다.
 */
export function plainJpeg(data: Uint8Array): Blob | null {
  if (data.length < 4 || data[0] !== 0xff || data[1] !== 0xd8) return null
  const keep: Uint8Array[] = [data.subarray(0, 2)]
  let frame = false
  let i = 2
  while (i + 4 <= data.length) {
    if (data[i] !== 0xff) return null
    const marker = data[i + 1]
    if (marker === 0xff) {
      i++ // 채움 바이트
      continue
    }
    if (marker === 0x01 || marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7)) return null
    const length = (data[i + 2] << 8) | data[i + 3]
    if (length < 2 || i + 2 + length > data.length) return null
    const segment = data.subarray(i, i + 2 + length)
    const body = data.subarray(i + 4, i + 2 + length)
    if (marker === 0xda) {
      if (!frame) return null
      // 사진 데이터는 끝 표시(FFD9)까지 그대로 둔다. 데이터 안의 FF 뒤에는 00이나 RSTn만 오므로 처음 나오는 FFD9가 끝이다.
      let end = i + 2 + length
      while (end + 1 < data.length && !(data[end] === 0xff && data[end + 1] === 0xd9)) end++
      if (end + 1 >= data.length) return null
      keep.push(data.subarray(i, end + 2))
      const out = new Uint8Array(keep.reduce((sum, part) => sum + part.length, 0))
      let at = 0
      for (const part of keep) {
        out.set(part, at)
        at += part.length
      }
      return new Blob([out], { type: 'image/jpeg' })
    }
    if (marker === 0xc0 || marker === 0xc1) {
      if (body.length < 6 || (body[5] !== 1 && body[5] !== 3)) return null
      frame = true
      keep.push(segment)
    } else if (marker >= 0xc2 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return null // 점진(progressive)·무손실·산술 부호화 JPG
    } else if (marker === 0xe1) {
      if (orientationOf(body) !== 1) return null // 촬영 정보는 빼되, 돌려 보여야 하는 사진은 새로 저장
    } else if (marker === 0xe0 || marker === 0xee) {
      keep.push(segment) // JFIF, Adobe(색 변환 방식)
    } else if (marker === 0xe2) {
      if (startsWith(body, 'ICC_PROFILE\0')) keep.push(segment)
    } else if (!((marker >= 0xe3 && marker <= 0xef) || marker === 0xfe)) {
      keep.push(segment) // 양자화표·허프만표 등 사진을 읽는 데 필요한 부분 (나머지 APPn·메모는 뺀다)
    }
    i += 2 + length
  }
  return null
}
