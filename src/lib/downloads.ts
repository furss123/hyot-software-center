import { contact } from './site'
import type { Locale } from './i18n'
import type { Software } from './software'

// 프로그램별 누적 다운로드 수. 설치 파일이 이 저장소의 GitHub Releases에 있으므로
// 빌드할 때 GitHub API에서 릴리스별 다운로드 수를 받아 프로그램 단위로 더한다.
// 정적 사이트라 숫자는 빌드 시점 값이다. 배포 워크플로가 주기적으로 다시 빌드해 숫자를 새로 고친다.
// API를 못 쓰면(오프라인, 요청 한도 초과) 빌드는 그대로 진행하고 다운로드 수만 숨긴다.

const repo = new URL(contact.repo).pathname.replace(/^\/|\/$/g, '') // furss123/hyot-software-center
const releaseUrl = new RegExp(`^https://github\\.com/${repo}/releases/download/([^/]+)/`)

type GitHubRelease = { tag_name: string; assets: { download_count: number }[] }

let countsByTag: Promise<Map<string, number> | undefined> | undefined

async function fetchCountsByTag(): Promise<Map<string, number> | undefined> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  }
  // GitHub Actions에서는 GITHUB_TOKEN을 넘겨 요청 한도(IP당 시간당 60회)를 피한다.
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  const counts = new Map<string, number>()
  try {
    for (let page = 1; ; page++) {
      const res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100&page=${page}`, {
        headers,
        signal: AbortSignal.timeout(15_000),
      })
      if (!res.ok) throw new Error(`GitHub API ${res.status} ${res.statusText}`)
      const releases = (await res.json()) as GitHubRelease[]
      for (const release of releases) {
        counts.set(release.tag_name, release.assets.reduce((sum, asset) => sum + asset.download_count, 0))
      }
      if (releases.length < 100) return counts
    }
  } catch (error) {
    console.warn(`[downloads] 다운로드 수를 가져오지 못해 표시하지 않습니다: ${(error as Error).message}`)
    return undefined
  }
}

/** 프로그램의 모든 릴리스(베타 포함)에 올라간 파일의 다운로드 수 합계. 모르면 undefined. */
export async function downloadCount(software: Software): Promise<number | undefined> {
  countsByTag ??= fetchCountsByTag()
  const counts = await countsByTag
  if (!counts) return undefined
  const tags = releaseTags(software)
  if (tags.length === 0) return undefined
  return tags.reduce((sum, tag) => sum + (counts.get(tag) ?? 0), 0)
}

/** 프로그램의 릴리스 태그 목록. 홈 화면이 브라우저에서 다운로드 수를 다시 셀 때도 쓴다. */
export function releaseTags(software: Software): string[] {
  // 릴리스의 tag 값과 다운로드 주소에 들어 있는 태그를 모두 본다. (예전 릴리스는 tag 값이 없기도 하다)
  const tags = new Set<string>()
  for (const release of software.data.releases) {
    if (release.tag) tags.add(release.tag)
    for (const asset of release.downloads) {
      const tag = asset.url.match(releaseUrl)?.[1]
      if (tag) tags.add(decodeURIComponent(tag))
    }
  }
  return [...tags]
}

/** GitHub 저장소 이름(owner/name). */
export const releaseRepo = repo

/** 화면에 보이는 짧은 표기: 1,234회 / 1,234 */
export const formatCount = (count: number, locale: Locale): string =>
  locale === 'ko' ? `${count.toLocaleString('ko-KR')}회` : count.toLocaleString('en-US')

/** 화면 읽기 프로그램과 툴팁용 전체 문장: 다운로드 1,234회 / 1,234 downloads */
export const countLabel = (count: number, locale: Locale): string =>
  locale === 'ko'
    ? `다운로드 ${count.toLocaleString('ko-KR')}회`
    : `${count.toLocaleString('en-US')} download${count === 1 ? '' : 's'}`
