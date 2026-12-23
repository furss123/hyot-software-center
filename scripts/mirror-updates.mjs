// 자동 업데이트 파일을 hyot.dev에서 직접 주기 위해, 빌드 뒤 GitHub Releases에서 받아 dist에 넣는다.
// 너머 1.10.1 이하는 프로그램 이름(한글)이 요청에 들어가 GitHub 파일 서버가 받기를 거절한다(HTTP 400).
// hyot.dev는 거절하지 않으므로 확인 파일(/updates/<이름>.json)의 주소만 이쪽으로 돌린다.
// 어떤 프로그램을 돌릴지는 src/lib/update-mirror.ts에서 정한다.
import { createHash } from 'node:crypto'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const dist = process.argv[2] ?? 'dist'
const prefix = 'https://hyot.dev/updates/files/'
const releases = 'https://github.com/furss123/hyot-software-center/releases/download/'
const out = join(dist, 'updates', 'files')

for (const name of (await readdir(join(dist, 'updates'))).filter((n) => n.endsWith('.json'))) {
  const manifest = JSON.parse(await readFile(join(dist, 'updates', name), 'utf8'))
  for (const release of manifest.releases) {
    for (const asset of release.assets.filter((a) => a.url.startsWith(prefix))) {
      if (!release.githubTag || !asset.sha256 || !asset.size) throw new Error(`${name} ${release.version}: tag·sha256·size가 필요합니다`)
      const data = await fetchFile(`${releases}${release.githubTag}/${asset.filename}`)
      const sha = createHash('sha256').update(data).digest('hex')
      if (data.length !== asset.size || sha !== asset.sha256.toLowerCase()) throw new Error(`${asset.filename}: 크기나 SHA-256이 다릅니다`)
      await mkdir(out, { recursive: true })
      await writeFile(join(out, asset.url.slice(prefix.length)), data)
      console.log(`${asset.filename} ${(data.length / 1e6).toFixed(1)}MB`)
    }
  }
}

async function fetchFile(url) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return Buffer.from(await res.arrayBuffer())
    } catch (e) {
      if (i >= 4) throw new Error(`${url}: ${e.message}`)
      await new Promise((r) => setTimeout(r, i * 5000))
    }
  }
}
