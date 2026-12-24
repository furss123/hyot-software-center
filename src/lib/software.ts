import { getCollection, type CollectionEntry } from 'astro:content'
import type { Locale } from './i18n'

export type Software = CollectionEntry<'software'>
export type Release = Software['data']['releases'][number]

const byDateDesc = (a: Release, b: Release) => b.date.getTime() - a.date.getTime()

/** 소개 페이지를 만들 프로그램. 목록에 없는 것(unlisted)도 들어 있다. */
export const getPages = (): Promise<Software[]> =>
  getCollection('software', ({ data }) => !data.draft && !data.merged_into)

/** 홈 목록에 보일 프로그램. */
export async function getSoftware(): Promise<Software[]> {
  const all = (await getPages()).filter(({ data }) => !data.unlisted)
  return all.sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name))
}

/** 자동 업데이트 매니페스트를 만들 프로그램. 다른 프로그램에 합쳐진 것(merged_into)도 들어 있다. */
export const getUpdatable = (): Promise<Software[]> => getCollection('software', ({ data }) => !data.draft)

export const sortedReleases = (s: Software): Release[] => [...s.data.releases].sort(byDateDesc)

export const latestRelease = (s: Software, channel: 'stable' | 'beta' = 'stable') =>
  sortedReleases(s).find((r) => r.channel === channel)

export const latestAny = (s: Software) => latestRelease(s) ?? sortedReleases(s)[0]

/**
 * 사이트에서 내려받게 하는 파일. 설치 파일(.exe·.msi)은 서명이 없어 브라우저와 백신이 다운로드·실행을
 * 막는 일이 많아서 보여 주지 않고, 압축을 풀면 바로 실행되는 ZIP(과 APK 등)만 보여 준다.
 * 설치 파일 항목은 releases에 그대로 둔다: 이미 설치해 쓰는 Electron 앱(너머, 오늘 학교 위젯)은
 * /updates/<폴더>.json의 설치 파일로 자동 업데이트한다.
 */
export const siteDownloads = (release: Release | undefined, locale: Locale) => {
  const shown = (release?.downloads ?? []).filter((asset) => asset.type !== 'installer' && asset.type !== 'msi')
  // 언어별 파일(lang)이 있으면 그 언어 페이지에는 그 파일만 보이고, 같은 종류의 언어 구분 없는 파일은 숨긴다.
  // 한글 페이지에서 받으면 한글 이름 파일, 영어 페이지에서 받으면 영문 이름 파일이 된다.
  const localized = new Set(shown.filter((asset) => asset.lang === locale).map((asset) => asset.type))
  return shown.filter((asset) => (asset.lang ? asset.lang === locale : !localized.has(asset.type)))
}

/** 소개 페이지 주소에 쓰는 이름. 업데이트 확인 주소는 바꿀 수 없어 폴더 이름(id)과 따로 둔다. */
export const pageSlug = (s: Software) => s.data.page_slug ?? s.id

export const displayName = (s: Software, locale: Locale) =>
  locale === 'ko' && s.data.name_ko ? s.data.name_ko : s.data.name

export const tagline = (s: Software, locale: Locale) =>
  locale === 'en' && s.data.tagline_en ? s.data.tagline_en : s.data.tagline
