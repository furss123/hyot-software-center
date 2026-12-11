/// <reference lib="webworker" />
// 사진 변환 워커: 사진을 읽어 자르고, 크기를 맞추고, 목표 용량 안으로 저장한다.
// 화면이 멈추지 않도록 무거운 일은 모두 여기서 한다. 사진은 이 기기 밖으로 나가지 않는다.
// 데스크톱 앱(PhotoResizer/src/photo.worker.ts)과 같은 파일.

import { cropRect, fitSize, sourceRect, applyRotation, type Framing } from './photo-geometry'
import { bmpSize, encodeBmp, encodeGif, encodeTiff, plainJpeg, tiffSize } from './photo-encoders'
import { keepsAlpha, lossy, mimeTypes, type Format } from './photo-core'

export type ThumbRequest = { type: 'thumb'; id: number; blob: Blob; size: number }
export type ConvertRequest = {
  type: 'convert'
  id: number
  blob: Blob
  framing: Framing
  ratio: number | null
  maxWidth: number | null
  maxHeight: number | null
  format: Format
  targetBytes: number | null
}
export type PhotoRequest = ThumbRequest | ConvertRequest

export type PhotoMessage =
  | { type: 'thumb'; id: number; bitmap: ImageBitmap; width: number; height: number }
  | { type: 'done'; id: number; blob: Blob; width: number; height: number; fits: boolean }
  | { type: 'error'; id: number; reason: 'unreadable' | 'unsupported' | 'failed' }

const scope = self as unknown as DedicatedWorkerGlobalScope

class Unsupported extends Error {}
class Unreadable extends Error {}

// 목표 용량이 없을 때(줄이지 않음) 쓰는 화질
const MAX_QUALITY = 0.92
// 목표 용량이 있으면 그 안에 드는 가장 높은 화질을 이 값까지 찾는다. 용량을 남기지 않을수록 원본에 가깝다.
// WebP·AVIF는 1이면 무손실로 바뀌어 아주 크고 느리므로(사진 한 장에 몇 초) 0.99까지만 찾는다.
const topQuality = (format: Format) => (format === 'webp' || format === 'avif' ? 0.99 : 1)
// 이보다 화질을 낮추면 얼굴이 뭉개져 보여서, 그 전에 픽셀 수를 줄인다.
// (200KB 안에서 픽셀 수와 화질을 바꿔 가며 원본과 비교해 보면, 화질 0.7~0.8 근처에서 픽셀을 지키는 쪽이 가장 원본에 가깝다.)
const MIN_QUALITY = 0.7
const MIN_SIDE = 16

async function decode(blob: Blob): Promise<ImageBitmap> {
  try {
    // 휴대폰 사진의 회전 정보(EXIF)를 반영해 똑바로 세운다.
    return await createImageBitmap(blob, { imageOrientation: 'from-image' })
  } catch {
    throw new Unreadable()
  }
}

async function thumb(request: ThumbRequest) {
  const bitmap = await decode(request.blob)
  const { width, height } = bitmap
  const scale = Math.min(1, request.size / Math.max(width, height))
  let small = bitmap
  if (scale < 1) {
    small = await createImageBitmap(bitmap, {
      resizeWidth: Math.max(1, Math.round(width * scale)),
      resizeHeight: Math.max(1, Math.round(height * scale)),
      resizeQuality: 'high',
    })
    bitmap.close()
  }
  scope.postMessage({ type: 'thumb', id: request.id, bitmap: small, width, height } satisfies PhotoMessage, [small])
}

/**
 * 투명한 곳이 없는 사진인지. 없으면 PNG·WebP를 투명도 없이 저장해 같은 용량에 픽셀을 더 담는다(PNG는 약 20% 작아진다).
 * JPG·BMP는 투명도가 없고, 나머지는 작게 줄여 그린 뒤 살펴본다(줄이면 투명한 곳이 주변과 섞여 반투명으로 남는다).
 */
async function opaque(blob: Blob, bitmap: ImageBitmap) {
  const head = new Uint8Array(await blob.slice(0, 2).arrayBuffer())
  if ((head[0] === 0xff && head[1] === 0xd8) || (head[0] === 0x42 && head[1] === 0x4d)) return true
  const scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))
  const ctx = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true })
  if (!ctx) return false
  ctx.drawImage(bitmap, 0, 0, width, height)
  const data = ctx.getImageData(0, 0, width, height).data
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return false
  return true
}

/** 잘라 낸 영역을 width×height 크기로 그린 캔버스. alpha가 false면 흰 바탕을 깐다. */
async function render(bitmap: ImageBitmap, request: ConvertRequest, width: number, height: number, alpha: boolean) {
  const { rotation } = request.framing
  const crop = cropRect(bitmap.width, bitmap.height, request.ratio, request.framing)
  const source = sourceRect(crop, bitmap.width, bitmap.height, rotation)
  const sideways = rotation % 180 !== 0
  const sx = Math.max(0, Math.min(bitmap.width - 1, Math.round(source.x)))
  const sy = Math.max(0, Math.min(bitmap.height - 1, Math.round(source.y)))
  const sw = Math.max(1, Math.min(bitmap.width - sx, Math.round(source.width)))
  const sh = Math.max(1, Math.min(bitmap.height - sy, Math.round(source.height)))
  const pieceWidth = sideways ? height : width
  const pieceHeight = sideways ? width : height
  // 브라우저의 고품질 축소를 쓰도록 자르기와 줄이기를 createImageBitmap 한 번에 맡긴다.
  const piece = await createImageBitmap(bitmap, sx, sy, sw, sh, {
    resizeWidth: pieceWidth,
    resizeHeight: pieceHeight,
    resizeQuality: 'high',
  })
  const canvas = new OffscreenCanvas(width, height)
  const ctx = canvas.getContext('2d', { alpha })
  if (!ctx) throw new Error('canvas')
  if (!alpha) {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, width, height)
  }
  ctx.imageSmoothingQuality = 'high'
  applyRotation(ctx, pieceWidth, pieceHeight, request.framing.rotation)
  ctx.drawImage(piece, 0, 0, pieceWidth, pieceHeight)
  piece.close()
  return { canvas, ctx }
}

async function encode(
  canvas: OffscreenCanvas,
  ctx: OffscreenCanvasRenderingContext2D,
  format: Format,
  quality: number,
): Promise<Blob> {
  const { width, height } = canvas
  if (format === 'bmp') return encodeBmp(ctx.getImageData(0, 0, width, height))
  if (format === 'tiff') return encodeTiff(ctx.getImageData(0, 0, width, height))
  if (format === 'gif') return encodeGif(ctx.getImageData(0, 0, width, height))
  const type = mimeTypes[format]
  const blob = await canvas.convertToBlob({ type, quality })
  // 지원하지 않는 형식을 달라고 하면 브라우저가 말없이 PNG를 준다.
  if (blob.type !== type) throw new Unsupported()
  return blob
}

/**
 * 고칠 것이 없는 JPG(이미 목표 용량 안, 자르기·돌리기·크기 줄이기 없음)는 다시 저장하지 않고
 * 촬영 정보만 뺀 원본을 그대로 쓴다. 다시 저장하면 화질이 조금이라도 떨어지기 때문이다.
 */
async function untouched(request: ConvertRequest, bitmap: ImageBitmap, full: { width: number; height: number }) {
  if (request.format !== 'jpg' && request.format !== 'jpeg') return null
  if (request.targetBytes !== null && request.blob.size > request.targetBytes) return null
  if (request.framing.rotation !== 0 || full.width !== bitmap.width || full.height !== bitmap.height) return null
  const crop = cropRect(bitmap.width, bitmap.height, request.ratio, request.framing)
  if (Math.abs(crop.width - bitmap.width) >= 0.5 || Math.abs(crop.height - bitmap.height) >= 0.5) return null
  const blob = plainJpeg(new Uint8Array(await request.blob.arrayBuffer()))
  if (!blob) return null
  // 촬영 정보를 뺀 뒤에도 같은 사진으로 읽히는지 확인한다. 조금이라도 이상하면 새로 저장한다.
  try {
    const check = await createImageBitmap(blob)
    const same = check.width === bitmap.width && check.height === bitmap.height
    check.close()
    return same ? blob : null
  } catch {
    return null
  }
}

const scaled = (size: { width: number; height: number }, scale: number) => ({
  width: Math.max(1, Math.round(size.width * scale)),
  height: Math.max(1, Math.round(size.height * scale)),
})

async function convert(request: ConvertRequest) {
  const bitmap = await decode(request.blob)
  try {
    const crop = cropRect(bitmap.width, bitmap.height, request.ratio, request.framing)
    const full = fitSize(crop, request.maxWidth, request.maxHeight)
    const target = request.targetBytes
    const format = request.format
    const done = (blob: Blob, size: { width: number; height: number }) =>
      scope.postMessage({
        type: 'done',
        id: request.id,
        blob,
        width: size.width,
        height: size.height,
        fits: target === null || blob.size <= target,
      } satisfies PhotoMessage)

    const original = await untouched(request, bitmap, full)
    if (original) return done(original, full)

    const alpha = keepsAlpha(format) && !(await opaque(request.blob, bitmap))
    const top = topQuality(format)

    if (target === null) {
      const { canvas, ctx } = await render(bitmap, request, full.width, full.height, alpha)
      done(await encode(canvas, ctx, format, MAX_QUALITY), full)
      return
    }

    let scale = 1
    // BMP·TIFF는 압축하지 않아 용량이 픽셀 수로 정해지므로 맞는 크기를 바로 구한다.
    const fixedSize = format === 'bmp' ? bmpSize : format === 'tiff' ? tiffSize : null
    if (fixedSize) {
      for (let step = 0; step < 60; step++) {
        const size = scaled(full, scale)
        const bytes = fixedSize(size.width, size.height)
        if (bytes <= target || Math.min(size.width, size.height) <= MIN_SIDE) break
        scale *= Math.min(0.995, Math.sqrt(target / bytes))
      }
    }

    let smallest: { blob: Blob; size: { width: number; height: number } } | null = null
    for (let attempt = 0; attempt < 14; attempt++) {
      const size = scaled(full, scale)
      const { canvas, ctx } = await render(bitmap, request, size.width, size.height, alpha)
      if (!lossy(format)) {
        const blob = await encode(canvas, ctx, format, 1)
        if (blob.size <= target) return done(blob, size)
        smallest = { blob, size }
        if (Math.min(size.width, size.height) <= MIN_SIDE) break
        scale *= Math.min(0.97, Math.sqrt(target / blob.size) * 0.97)
        continue
      }

      const best = await encode(canvas, ctx, format, top)
      if (best.size <= target) return done(best, size)
      const floor = await encode(canvas, ctx, format, MIN_QUALITY)
      if (floor.size <= target) {
        // 목표 안에 드는 가장 높은 화질을 찾는다. (브라우저는 화질을 0.01 단위로 쓰므로 7번이면 충분하다.)
        let low = MIN_QUALITY
        let high = top
        let fit = floor
        for (let step = 0; step < 7; step++) {
          const quality = (low + high) / 2
          const blob = await encode(canvas, ctx, format, quality)
          if (blob.size <= target) {
            fit = blob
            low = quality
          } else {
            high = quality
          }
        }
        return done(fit, size)
      }
      smallest = { blob: floor, size }
      if (Math.min(size.width, size.height) <= MIN_SIDE) {
        // 아주 작게 줄여도 넘으면 화질을 더 낮춰 본다.
        for (const quality of [0.5, 0.3, 0.1]) {
          const blob = await encode(canvas, ctx, format, quality)
          smallest = { blob, size }
          if (blob.size <= target) return done(blob, size)
        }
        break
      }
      scale *= Math.min(0.97, Math.sqrt(target / floor.size) * 0.96)
    }
    if (smallest) done(smallest.blob, smallest.size)
    else throw new Error('no result')
  } finally {
    bitmap.close()
  }
}

scope.addEventListener('message', async (event: MessageEvent<PhotoRequest>) => {
  const request = event.data
  try {
    if (request.type === 'thumb') await thumb(request)
    else await convert(request)
  } catch (error) {
    const reason = error instanceof Unreadable ? 'unreadable' : error instanceof Unsupported ? 'unsupported' : 'failed'
    scope.postMessage({ type: 'error', id: request.id, reason } satisfies PhotoMessage)
  }
})
