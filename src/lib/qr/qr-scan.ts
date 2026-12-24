// 그림에서 QR코드와 바코드 찾기(zxing-cpp). 처음 쓸 때만 내려받는다.
import wasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url'
import type { BarType } from './qr-bars.ts'

export type Point = { x: number; y: number }
/** bar가 있으면 막대 바코드 */
export type Found = { text: string; bar: BarType | 'other' | null; corners: Point[] }

const bars: Record<string, BarType | 'other'> = { Code128: 'code128', Code39: 'code39', Code39Std: 'code39', Code39Ext: 'other', EAN13: 'ean13', ISBN: 'ean13', UPCA: 'ean13', EAN8: 'other' }
// Code 39는 적힌 그대로 읽는다. 확장 방식(Code39)으로 읽으면 '$B' 같은 글자가 다른 글자로 바뀐다.
const formats = ['QRCode', 'MicroQRCode', 'RMQRCode', 'Code128', 'Code39Std', 'EAN13', 'EAN8', 'UPCA'] as const

let ready = false
/** quick: 카메라처럼 자주 읽을 때. 덜 꼼꼼하게 한 번만 본다. */
export async function scan(data: ImageData, quick = false): Promise<Found[]> {
  const { prepareZXingModule, readBarcodes } = await import('zxing-wasm/reader')
  if (!ready) {
    prepareZXingModule({ overrides: { locateFile: (path: string, prefix: string) => (path.endsWith('.wasm') ? wasmUrl : prefix + path) } })
    ready = true
  }
  const got = await readBarcodes(data, { formats: [...formats], tryHarder: true, tryRotate: true, tryInvert: !quick, tryDownscale: true, maxNumberOfSymbols: 200 })
  return got.filter((r) => r.isValid && r.text).map((r) => {
    const bar = /QR/i.test(r.format) ? null : bars[r.format] ?? 'other'
    return {
      // UPC-A는 앞에 0을 붙인 EAN-13과 같다.
      text: bar === 'ean13' ? r.text.replace(/\D/g, '').padStart(13, '0') : r.text,
      bar,
      corners: [r.position.topLeft, r.position.topRight, r.position.bottomRight, r.position.bottomLeft].map(({ x, y }) => ({ x, y })),
    }
  })
}
