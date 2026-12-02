import { path, categories, platformNames, type Locale } from './i18n'
import { getSoftware, displayName, tagline, latestAny, pageSlug, type Release, type Software } from './software'
import { downloadCount } from './downloads'

// 홈 화면의 카드와 첫 화면 바로 가기가 함께 쓰는 도구 목록.
// 웹 버전이 있는 도구(모아결 PDF, 오늘 학교, 자리 뽑기, 정각=시험용 시계)는 web 필드로 웹 도구와 이어진다.
export type Tool = {
  key: string
  name: string
  tagline: string
  category: string
  platforms: string
  /** 카드를 누르면 여는 곳: 프로그램 소개. 웹 전용 도구는 도구 자체. */
  href: string
  /** 바로 가기를 누르면 여는 곳: 웹 버전이 있으면 웹 도구, 없으면 프로그램 소개. */
  launch: string
  /** 설치 없이 웹에서 바로 쓸 수 있는지 */
  web: boolean
  software?: Software
  /** software가 없을 때 쓰는 아이콘 주소 */
  icon?: string
  release?: Release
  /** GitHub Releases 누적 다운로드 수. 모르면 undefined */
  downloads?: number
}

export async function getTools(locale: Locale): Promise<Tool[]> {
  const items = await getSoftware()
  const counts = await Promise.all(items.map(downloadCount))
  const programs = items.map((software, i): Tool => {
    const detail = path(locale, `software/${pageSlug(software)}`)
    return {
      key: software.id,
      name: displayName(software, locale),
      tagline: tagline(software, locale),
      category: categories[software.data.category][locale],
      platforms: software.data.platforms.map((platform) => platformNames[platform]).join(' · '),
      href: detail,
      launch: software.data.web ? path(locale, software.data.web) : detail,
      web: Boolean(software.data.web),
      software,
      release: latestAny(software),
      downloads: counts[i],
    }
  })
  // 설치 없이 바로 쓸 수 있는 도구를 앞에 둔다. 휴대폰으로 들어온 사람도 맨 위에서 바로 쓸 수 있게.
  return [...programs.filter((tool) => tool.web), ...programs.filter((tool) => !tool.web)]
}
