import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

// 프로그램 하나 = src/content/software/<slug>/index.md 폴더 하나.
// 작성법은 저장소 루트의 ADDING.md 참고.

const asset = z.object({
  type: z.enum(['installer', 'portable', 'msi', 'apk', 'store', 'other']).default('installer'),
  label: z.string().optional(),
  label_en: z.string().optional(),
  // 언어별 파일(한글 이름 ZIP / 영문 이름 ZIP). 해당 언어 페이지에만 보이고 자동 업데이트 매니페스트에는 넣지 않는다.
  lang: z.enum(['ko', 'en']).optional(),
  filename: z.string().optional(),
  url: z.string(),
  size: z.union([z.number(), z.string()]).optional(),
  sha256: z.string().optional(),
  arch: z.string().optional(),
})

const release = z.object({
  version: z.string(),
  date: z.coerce.date(),
  channel: z.enum(['stable', 'beta']).default('stable'),
  tag: z.string().optional(),
  notes: z.array(z.string()).default([]),
  notes_en: z.array(z.string()).optional(),
  downloads: z.array(asset).default([]),
})

const software = defineCollection({
  loader: glob({
    pattern: '*/index.md',
    base: './src/content/software',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      name_ko: z.string().optional(),
      tagline: z.string(),
      tagline_en: z.string().optional(),
      description_en: z.string().optional(),
      category: z
        .enum(['classroom', 'system', 'media', 'document', 'image', 'etc'])
        .default('etc'),
      platforms: z.array(z.enum(['windows', 'android', 'web'])).default(['windows']),
      // 설치 없이 쓰는 웹 버전의 주소(언어 폴더 아래 경로). 예: moagyeol-pdf → /ko/moagyeol-pdf/
      web: z.string().optional(),
      // 소개 페이지 주소(/ko/software/<page_slug>/). 없으면 폴더 이름을 쓴다.
      // 폴더 이름은 설치된 앱의 업데이트 확인 주소(/updates/<폴더>.json)라서 바꾸지 않는다.
      page_slug: z.string().optional(),
      icon: image().optional(),
      cover: image().optional(),
      // fill: 삽화처럼 표지 칸을 꽉 채운다. frame: 스크린샷처럼 잘리지 않게 테두리 안에 넣는다.
      // 표지가 없으면 첫 스크린샷을 frame으로 보여 준다.
      cover_fit: z.enum(['fill', 'frame']).default('fill'),
      screenshots: z.array(image()).default([]),
      // screenshots와 같은 순서의 설명. 없으면 "이름 · 사용 화면 N"으로 표시한다.
      screenshot_titles: z.array(z.string()).default([]),
      screenshot_titles_en: z.array(z.string()).optional(),
      requirements: z.array(z.string()).default([]),
      requirements_en: z.array(z.string()).optional(),
      // 다른 프로그램에 합쳐진 것: 그 프로그램의 폴더 이름. 목록과 소개 페이지에는 나오지 않고 /updates/<폴더>.json만 남아
      // 이미 쓰는 PC가 합쳐진 프로그램으로 자동 업데이트된다. 옛 소개 주소는 astro.config.mjs의 moved에 적는다.
      merged_into: z.string().optional(),
      repo: z.url().optional(),
      order: z.number().default(100),
      draft: z.boolean().default(false),
      // 주소를 아는 사람만 보는 프로그램: 소개 페이지와 /updates/<폴더>.json은 만들지만 홈 목록·사이트맵·검색에는 나오지 않는다.
      unlisted: z.boolean().default(false),
      releases: z.array(release).default([]),
    }),
})

export const collections = { software }
