// 만든 그림을 다시 읽어 내용이 같은지 확인한다(QR은 jsQR, 바코드는 zxing-cpp).
import { isBars, type Code } from './qr-core.ts'
import { defaultStyle, drawCanvas, layout, type Layout, type Style } from './qr-draw.ts'

/** ok 같은 내용으로 읽힘 · bad 읽히지 않음 · unknown 꾸미지 않은 그림도 읽지 못해 판단할 수 없음 */
export type Check = 'ok' | 'bad' | 'unknown'

const plain: Style = { ...defaultStyle, dark: '#000000' }
let canvas: HTMLCanvasElement | undefined

export async function checkQr(qr: Code, drawn: Layout): Promise<Check> {
  if (isBars(qr)) {
    const { scan } = await import('./qr-scan.ts')
    canvas ??= document.createElement('canvas')
    drawCanvas(canvas, drawn, drawn.width * 3, true, 3)
    const got = await scan(canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height), true)
    return got.some((f) => f.bar === qr.type && f.text === qr.text) ? 'ok' : 'bad'
  }
  const { default: jsQR } = await import('jsqr')
  canvas ??= document.createElement('canvas')
  const reads = (l: Layout, scale: number) => {
    drawCanvas(canvas!, l, l.width * scale, true, scale)
    const { width, height } = canvas!
    const { data } = canvas!.getContext('2d')!.getImageData(0, 0, width, height)
    return jsQR(data, width, height, { inversionAttempts: 'dontInvert' })?.data === qr.text
  }
  for (const scale of [5, 3, 8]) {
    if (scale * drawn.width > 1500) continue
    if (reads(drawn, scale)) return 'ok'
    await new Promise((resolve) => setTimeout(resolve))
  }
  return reads(layout(qr, plain, null, '', () => 1), 4) ? 'bad' : 'unknown'
}
