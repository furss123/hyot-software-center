// 사진 용량 줄이기가 사진을 자르고 돌리는 계산.
// 카드 미리보기, 위치 맞추기 창, 실제 변환(워커)이 모두 이 함수로 같은 영역을 잘라야
// 화면에서 본 모양과 저장된 사진이 똑같다.
// 데스크톱 앱(PhotoResizer/src/photo-geometry.ts)과 같은 파일.

export type Rotation = 0 | 90 | 180 | 270

/** 사진마다 사용자가 맞춘 위치. x·y는 남는 여백 안에서의 위치(0 왼쪽·위, 1 오른쪽·아래), zoom은 1 이상. */
export type Framing = { rotation: Rotation; zoom: number; x: number; y: number }

export type Rect = { x: number; y: number; width: number; height: number }

export const MAX_ZOOM = 4

// 휴대폰으로 찍은 세로 사진은 얼굴이 위쪽에 있는 경우가 많아 가운데보다 조금 위를 기본으로 자른다.
export const defaultFraming = (): Framing => ({ rotation: 0, zoom: 1, x: 0.5, y: 0.4 })

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** 사용자가 돌린 뒤의 가로·세로 */
export function rotatedSize(width: number, height: number, rotation: Rotation) {
  return rotation % 180 ? { width: height, height: width } : { width, height }
}

/** 돌린 사진 좌표에서 잘라 낼 영역. ratio는 가로/세로, null이면 사진의 원래 비율. */
export function cropRect(width: number, height: number, ratio: number | null, framing: Framing): Rect {
  const size = rotatedSize(width, height, framing.rotation)
  const target = ratio ?? size.width / size.height
  let w = size.width
  let h = size.height
  if (w / h > target) w = h * target
  else h = w / target
  const zoom = clamp(framing.zoom, 1, MAX_ZOOM)
  w /= zoom
  h /= zoom
  return {
    x: (size.width - w) * clamp(framing.x, 0, 1),
    y: (size.height - h) * clamp(framing.y, 0, 1),
    width: w,
    height: h,
  }
}

/** 돌린 사진 좌표의 영역을 원래(돌리기 전) 사진 좌표로 바꾼다. */
export function sourceRect(rect: Rect, width: number, height: number, rotation: Rotation): Rect {
  const { x, y, width: w, height: h } = rect
  switch (rotation) {
    case 90:
      return { x: y, y: height - x - w, width: h, height: w }
    case 180:
      return { x: width - x - w, y: height - y - h, width: w, height: h }
    case 270:
      return { x: width - y - h, y: x, width: h, height: w }
    default:
      return { ...rect }
  }
}

/** 잘라 낸 영역을 최대 가로·세로 안에 맞춘 저장 크기. 원본보다 키우지 않는다. */
export function fitSize(crop: Rect, maxWidth: number | null, maxHeight: number | null) {
  let scale = 1
  if (maxWidth) scale = Math.min(scale, maxWidth / crop.width)
  if (maxHeight) scale = Math.min(scale, maxHeight / crop.height)
  return {
    width: Math.max(1, Math.round(crop.width * scale)),
    height: Math.max(1, Math.round(crop.height * scale)),
  }
}

type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

/** 원래 사진 좌표를 돌린 사진 좌표로 옮기는 변환을 건다. width·height는 돌리기 전 크기. */
export function applyRotation(ctx: Context, width: number, height: number, rotation: Rotation) {
  if (rotation === 90) {
    ctx.translate(height, 0)
    ctx.rotate(Math.PI / 2)
  } else if (rotation === 180) {
    ctx.translate(width, height)
    ctx.rotate(Math.PI)
  } else if (rotation === 270) {
    ctx.translate(0, width)
    ctx.rotate(-Math.PI / 2)
  }
}

/**
 * 사진의 잘라 낼 영역을 (0,0)–(outWidth,outHeight)에 그린다. 미리보기처럼 작은 그림에 쓴다.
 * image는 돌리기 전 사진이고 width·height는 그 크기다.
 */
export function drawFramed(
  ctx: Context,
  image: CanvasImageSource,
  width: number,
  height: number,
  crop: Rect,
  rotation: Rotation,
  outWidth: number,
  outHeight: number,
) {
  ctx.save()
  ctx.scale(outWidth / crop.width, outHeight / crop.height)
  ctx.translate(-crop.x, -crop.y)
  applyRotation(ctx, width, height, rotation)
  ctx.drawImage(image, 0, 0, width, height)
  ctx.restore()
}
