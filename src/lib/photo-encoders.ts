// 브라우저가 직접 만들지 못하는 형식(BMP, TIFF, GIF)을 픽셀에서 바로 만든다.
// 넘겨받는 픽셀은 흰 배경 위에 그린 불투명한 사진이라 투명도는 다루지 않는다.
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
