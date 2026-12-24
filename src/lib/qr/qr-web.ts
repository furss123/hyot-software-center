// 웹에서 저장하기: 하나는 그대로, 여러 개는 ZIP 하나로 받는다.
import type { QrHost } from './qr-page.ts'
import { zipFiles } from './zip.ts'

function download(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export const webHost = (zipName: string): QrHost => ({
  async save(name, blob) {
    download(name, blob)
    return name
  },
  async saveMany(names, make, progress) {
    const files: { name: string; blob: Blob }[] = []
    for (const [i, name] of names.entries()) {
      progress(i)
      files.push({ name, blob: await make(i) })
    }
    const name = `${zipName}.zip`
    download(name, await zipFiles(files))
    return name
  },
  open(url) {
    window.open(url, '_blank', 'noopener,noreferrer')
  },
  remember: false,
})
