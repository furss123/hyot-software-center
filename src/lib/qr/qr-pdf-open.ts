// PDF 쪽을 그림으로 바꾸기(pdf.js). PDF를 고른 때에만 내려받는다.
import jbig2 from 'pdfjs-dist/wasm/jbig2.wasm?url'
import openjpeg from 'pdfjs-dist/wasm/openjpeg.wasm?url'
import qcms from 'pdfjs-dist/wasm/qcms_bg.wasm?url'
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'

const wasm: Record<string, string> = { 'jbig2.wasm': jbig2, 'openjpeg.wasm': openjpeg, 'qcms_bg.wasm': qcms }
/** 스캔한 PDF에 흔한 압축(JBIG2·JPEG 2000)을 푸는 파일만 준다. */
class Files {
  async fetch({ filename }: { filename: string }): Promise<Uint8Array> {
    if (!wasm[filename]) throw new Error(`no ${filename}`)
    const got = await fetch(wasm[filename])
    if (!got.ok) throw new Error(`${got.status} ${filename}`)
    return new Uint8Array(await got.arrayBuffer())
  }
}
export type OpenPdf = { pages: number; page(n: number): Promise<HTMLCanvasElement>; close(): void }

/** 비밀번호가 걸려 있으면 'locked'를 던진다. */
export async function openPdf(file: Blob): Promise<OpenPdf> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  pdfjs.GlobalWorkerOptions.workerSrc = worker
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), wasmUrl: '/', useWorkerFetch: false, BinaryDataFactory: Files, verbosity: 0 })
  const book = await task.promise.catch((error: Error) => {
    void task.destroy()
    throw error?.name === 'PasswordException' ? 'locked' : error
  })
  return {
    pages: book.numPages,
    async page(n) {
      const page = await book.getPage(n)
      const plain = page.getViewport({ scale: 1 })
      // 200dpi쯤. 큰 도면은 긴 쪽 3500px까지
      const viewport = page.getViewport({ scale: Math.min(200 / 72, 3500 / Math.max(plain.width, plain.height)) })
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(viewport.width))
      canvas.height = Math.max(1, Math.round(viewport.height))
      const context = canvas.getContext('2d', { willReadFrequently: true })!
      await page.render({ canvas: null, canvasContext: context, viewport, background: '#ffffff' }).promise
      page.cleanup()
      return canvas
    },
    close: () => void task.destroy(),
  }
}
