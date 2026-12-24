// 인쇄할 종이를 PDF 파일로 만든다. 그림(QR·글자)을 mm 자리에 놓고 자르는 선을 긋는 것만 한다.
export type PdfImage = { width: number; height: number; gray: boolean; data: Uint8Array<ArrayBuffer> }
export type PdfDraw = { image: PdfImage; x: number; y: number; w: number; h: number }
export type PdfPage = { draws: PdfDraw[]; /** 점선: x1, y1, x2, y2 (mm) */ lines: [number, number, number, number][] }

const deflate = async (data: Uint8Array<ArrayBuffer>) =>
  new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer())

/** 캔버스 → 눌러 담은 그림. 윗줄과의 차이로 적으면(PNG 방식 2) QR처럼 같은 줄이 이어지는 그림이 아주 작아진다. */
export async function pdfImage(canvas: HTMLCanvasElement): Promise<PdfImage> {
  const { width, height } = canvas
  const { data } = canvas.getContext('2d')!.getImageData(0, 0, width, height)
  return packImage(data, width, height)
}
export async function packImage(data: Uint8ClampedArray, width: number, height: number): Promise<PdfImage> {
  // 검정·회색뿐이면 한 색으로 적어 크기를 줄인다.
  let gray = true
  for (let i = 0; gray && i < data.length; i += 4) gray = data[i] === data[i + 1] && data[i] === data[i + 2]
  const n = gray ? 1 : 3
  const row = width * n
  const out = new Uint8Array((row + 1) * height)
  for (let y = 0; y < height; y++) {
    let o = y * (row + 1)
    out[o++] = 2
    let i = y * width * 4
    for (let x = 0; x < width; x++, i += 4)
      for (let c = 0; c < n; c++) out[o++] = data[i + c] - (y ? data[i + c - width * 4] : 0)
  }
  return { width, height, gray, data: await deflate(out) }
}

const n2 = (v: number) => String(Math.round(v * 1000) / 1000)
export async function makePdf(pages: PdfPage[]): Promise<Blob> {
  const encoder = new TextEncoder()
  const parts: Uint8Array<ArrayBuffer>[] = []
  const offsets: number[] = []
  let length = 0
  const push = (part: string | Uint8Array<ArrayBuffer>) => {
    const bytes = typeof part === 'string' ? encoder.encode(part) : part
    parts.push(bytes)
    length += bytes.length
  }
  const put = (id: number, dict: string, stream?: Uint8Array<ArrayBuffer>) => {
    offsets[id] = length
    push(`${id} 0 obj\n${dict}\n`)
    if (stream) {
      push('stream\n')
      push(stream)
      push('\nendstream\n')
    }
    push('endobj\n')
  }
  push('%PDF-1.5\n')
  push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]))
  const images = [...new Set(pages.flatMap((p) => p.draws.map((d) => d.image)))]
  const imageId = new Map(images.map((image, i) => [image, 3 + i]))
  const pageId = (i: number) => 3 + images.length + 2 * i
  put(1, '<< /Type /Catalog /Pages 2 0 R >>')
  put(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${pageId(i)} 0 R`).join(' ')}] >>`)
  for (const image of images) {
    const { width, height, gray, data } = image
    put(
      imageId.get(image)!,
      `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /BitsPerComponent 8 /ColorSpace /Device${gray ? 'Gray' : 'RGB'} /Filter /FlateDecode ` +
        `/DecodeParms << /Predictor 15 /Colors ${gray ? 1 : 3} /BitsPerComponent 8 /Columns ${width} >> /Length ${data.length} >>`,
      data,
    )
  }
  const pt = 72 / 25.4
  for (const [i, page] of pages.entries()) {
    const used = [...new Set(page.draws.map((d) => d.image))]
    const lines = page.lines.length
      ? `q 0.6 G 0.57 w [2 2] 0 d ${page.lines.map(([x1, y1, x2, y2]) => `${n2(x1 * pt)} ${n2((297 - y1) * pt)} m ${n2(x2 * pt)} ${n2((297 - y2) * pt)} l S`).join(' ')} Q\n`
      : ''
    const content = encoder.encode(
      page.draws.map((d) => `q ${n2(d.w * pt)} 0 0 ${n2(d.h * pt)} ${n2(d.x * pt)} ${n2((297 - d.y - d.h) * pt)} cm /I${imageId.get(d.image)} Do Q\n`).join('') + lines,
    )
    const id = pageId(i)
    put(
      id,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.276 841.89] /Contents ${id + 1} 0 R /Resources << /XObject << ${used.map((im) => `/I${imageId.get(im)} ${imageId.get(im)} 0 R`).join(' ')} >> >> >>`,
    )
    put(id + 1, `<< /Length ${content.length} >>`, content)
  }
  const start = length
  const count = offsets.length
  push(`xref\n0 ${count}\n0000000000 65535 f \n${offsets.slice(1).map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`)
  push(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`)
  return new Blob(parts, { type: 'application/pdf' })
}
