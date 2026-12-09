import { path, categories, platformNames, type Locale } from './i18n'
import { getSoftware, displayName, tagline, latestAny, pageSlug, type Release, type Software } from './software'

export type Tool = {
  key: string
  name: string
  tagline: string
  category: string
  platforms: string
  href: string
  launch: string
  web: boolean
  software: Software
  release?: Release
}

export async function getTools(locale: Locale): Promise<Tool[]> {
  const items = await getSoftware()
  return items.map((software) => {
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
    }
  })
}
