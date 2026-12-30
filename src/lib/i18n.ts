export const locales = ['ko', 'en'] as const
export type Locale = (typeof locales)[number]

export const ui = {
  ko: {
    'site.description': '일상에 필요한 무료 Windows·Android 유틸리티와 웹 도구',
    'nav.label': '주 메뉴',
    'nav.clockWeb': '시험용 시계',
    'home.titleFirst': '책상 위의',
    'home.titleSecond': '작은 도구들',
    'home.description': '수업 준비부터 문서 변환, PC 정리까지.\n교실과 일상에서 꺼내 쓰는 무료 도구를 모았습니다.',
    'home.catalog': '전체 도구',
    'home.webTools': '웹 도구',
    'home.desktopTools': '설치형 프로그램',
    'home.browserHint': '누르면 바로 실행됩니다',
    'home.details': '소개 및 다운로드',
    'home.search': '도구 검색',
    'home.placeholder': '도구 이름이나 기능 검색',
    'home.clear': '검색 지우기',
    'home.emptyTitle': '검색 결과가 없습니다',
    'home.emptyHint': '다른 이름이나 기능으로 검색해 보세요.',
    'home.reset': '전체 도구 보기',
    'nav.all': '유틸리티',
    'software.useWeb': '웹에서 바로 쓰기',
    'software.overview': '프로그램 소개',
    'software.screenshots': '사용 화면',
    'software.openScreenshot': '원본 크기로 보기',
    'nav.clock': '시험용 시계',
    'nav.seats': '자리 뽑기',
    'nav.school': '오늘 학교',
    'nav.pdf': '모아결 PDF',
    'nav.theme': '화면 밝기 바꾸기',
    'nav.lang': 'English',
    'clock.description': '한국 표준시를 초 단위로 보여주는 시험장용 전체 화면 시계',
    'seats.description': '명렬표 엑셀을 올리면 남녀 짝, 앞자리, 떨어뜨릴 학생까지 맞춰 교실 자리를 뽑습니다.',
    'clock.size': '크기',
    'clock.zone': '한국 표준시, UTC+9',
    'clock.smaller': '시계 크기 줄이기',
    'clock.larger': '시계 크기 키우기',
    'clock.fullscreen': '전체 화면',
    'clock.exitFullscreen': '전체 화면 닫기',
    'clock.requiresJs': '시계를 보려면 JavaScript를 켜 주세요.',
    'clock.syncing': '표준시 동기화 중',
    'clock.synced': 'NICT 표준시 동기화됨',
    'clock.deviceTime': '기기 시간 사용 중',
    'clock.lastSync': '마지막 표준시 동기화 기준',
    'clock.desktop': 'Windows 프로그램',
    'empty.software.title': '아직 올라온 유틸리티가 없습니다',
    'software.all': '전체',
    'software.back': '전체',
    'software.download': '다운로드',
    'software.noDownload': '아직 내려받을 수 있는 파일이 없습니다.',
    'software.info': '정보',
    'software.version': '최신 버전',
    'software.updated': '업데이트',
    'software.downloads': '다운로드',
    'software.platform': '지원 환경',
    'software.category': '분류',
    'software.requirements': '필요한 환경',
    'software.source': '소스 코드',
    'software.beta': '베타',
    'software.history': '업데이트 내역',
    'seo.home': '한글 PDF 변환, 학교 시간표·급식, 시험 시계 무료 도구',
    'seo.homeDescription': '한글(HWP) PDF 변환, 학교 시간표·급식 확인, 시험용 전체 화면 시계, 교실 자리 뽑기, QR코드 만들기를 브라우저에서 무료로 사용하세요. Windows·Android 앱도 제공합니다.',
    'seo.pdf': '한글(HWP) PDF 변환, PDF 합치기·용량 줄이기',
    'seo.school': '우리 반 시간표와 학교 급식 한 화면에',
    'seo.clock': '한국 표준시 초 단위 전체 화면 시계',
    'seo.seats': '명렬표 엑셀로 교실 자리 배치·짝 뽑기',
    'seo.photo': '증명사진 200KB 이하로 일괄 압축·형식 변환',
    'seo.qr': '링크·와이파이 QR코드와 바코드 무료 생성, 엑셀로 한꺼번에, 라벨지 인쇄, 읽기',
    'software.sha': 'SHA-256',
    'notfound.title': '페이지를 찾을 수 없습니다',
    'notfound.body': '주소가 바뀌었거나 삭제된 페이지입니다.',
    'notfound.cta': '처음 화면으로',
    'sponsor.link': '후원하기',
    'sponsor.note': '프로그램은 모두 무료입니다. 원하시면 GitHub에서 후원할 수 있습니다.',
    'footer.label': '사이트 정보',
    'footer.privacy': '개인정보처리방침',
    'footer.contact': '문의',
    'privacy.description': 'hyot.dev와 웹 도구가 어떤 정보를 어디에서 처리하는지 설명합니다.',
    'privacy.effective': '시행일',
  },
  en: {
    'site.description': 'Free Windows and Android utilities and web tools for everyday tasks',
    'nav.label': 'Main menu',
    'nav.clockWeb': 'Exam clock',
    'home.titleFirst': 'Tools for',
    'home.titleSecond': 'your desk',
    'home.description': 'Free tools for class and everyday work.\nCheck a timetable, convert a document or tidy up your PC.',
    'home.catalog': 'All tools',
    'home.webTools': 'Web tools',
    'home.desktopTools': 'Downloadable apps',
    'home.browserHint': 'Open in your browser',
    'home.details': 'Details & downloads',
    'home.search': 'Search tools',
    'home.placeholder': 'Search by name or task',
    'home.clear': 'Clear search',
    'home.emptyTitle': 'No matching tools',
    'home.emptyHint': 'Try a different name or task.',
    'home.reset': 'Show all tools',
    'nav.all': 'Utilities',
    'software.useWeb': 'Use in your browser',
    'software.overview': 'About the app',
    'software.screenshots': 'Screenshots',
    'software.openScreenshot': 'View full size',
    'nav.clock': 'Exam clock',
    'nav.seats': 'Seat picker',
    'nav.school': 'School Today',
    'nav.pdf': 'Moagyeol PDF',
    'nav.theme': 'Switch light or dark',
    'nav.lang': '한국어',
    'clock.description': 'A full-screen clock for exam rooms showing Korea Standard Time to the second',
    'seats.description': 'Upload your class list and get a seating chart with boy–girl partners, front-row seats and students kept apart.',
    'clock.size': 'Size',
    'clock.zone': 'Korea Standard Time, UTC+9',
    'clock.smaller': 'Decrease clock size',
    'clock.larger': 'Increase clock size',
    'clock.fullscreen': 'Full screen',
    'clock.exitFullscreen': 'Exit full screen',
    'clock.requiresJs': 'Turn on JavaScript to see the clock.',
    'clock.syncing': 'Synchronizing standard time',
    'clock.synced': 'Synchronized with NICT',
    'clock.deviceTime': 'Using device time',
    'clock.lastSync': 'Using last standard time sync',
    'clock.desktop': 'Windows app',
    'empty.software.title': 'No utilities yet',
    'software.all': 'All',
    'software.back': 'All tools',
    'software.download': 'Download',
    'software.noDownload': 'No files to download yet.',
    'software.info': 'Details',
    'software.version': 'Latest version',
    'software.updated': 'Updated',
    'software.downloads': 'Downloads',
    'software.platform': 'Platforms',
    'software.category': 'Category',
    'software.requirements': 'Requirements',
    'software.source': 'Source code',
    'software.beta': 'Beta',
    'software.history': 'Release history',
    'seo.home': 'Free tools for HWP to PDF, school timetables and exam clocks',
    'seo.homeDescription': 'Convert HWP to PDF, check school timetables and meals, open a full-screen exam clock, randomize classroom seats, or make QR codes. Free browser tools plus Windows and Android apps.',
    'seo.pdf': 'Convert HWP to PDF, merge and compress PDFs online',
    'seo.school': 'Class timetable and school meals in one view',
    'seo.clock': 'Full-screen Korea Standard Time clock',
    'seo.seats': 'Classroom seating chart maker from an Excel class list',
    'seo.photo': 'Batch-compress ID photos under 200 KB and convert formats',
    'seo.qr': 'Free QR codes and barcodes, bulk from Excel, labels and a reader',
    'software.sha': 'SHA-256',
    'notfound.title': 'Page not found',
    'notfound.body': 'The address changed or the page was removed.',
    'notfound.cta': 'Go to the home page',
    'sponsor.link': 'Sponsor',
    'sponsor.note': 'Every program is free. If you like, you can sponsor the work on GitHub.',
    'footer.label': 'Site information',
    'footer.privacy': 'Privacy policy',
    'footer.contact': 'Contact',
    'privacy.description': 'What information hyot.dev and its web tools handle, and where.',
    'privacy.effective': 'Effective',
  },
} as const

export type UiKey = keyof (typeof ui)['ko']

export const t = (locale: Locale, key: UiKey): string => ui[locale][key] ?? ui.ko[key]

export const categories = {
  classroom: { ko: '교실', en: 'Classroom' },
  system: { ko: '시스템', en: 'System' },
  media: { ko: '미디어', en: 'Media' },
  document: { ko: '문서', en: 'Documents' },
  image: { ko: '이미지', en: 'Images' },
  etc: { ko: '기타', en: 'Other' },
} as const

export const platformNames = {
  windows: 'Windows',
  android: 'Android',
  web: 'Web',
} as const

export const assetNames = {
  installer: { ko: '설치 파일', en: 'Installer' },
  portable: { ko: '포터블(압축)', en: 'Portable (zip)' },
  msi: { ko: 'MSI 설치 파일', en: 'MSI installer' },
  apk: { ko: 'APK', en: 'APK' },
  store: { ko: '스토어', en: 'Store' },
  other: { ko: '파일', en: 'File' },
} as const

/** `/ko/software/` 형태의 경로를 만든다 */
export const path = (locale: Locale, p = ''): string => {
  const clean = p.replace(/^\/+|\/+$/g, '')
  return clean ? `/${locale}/${clean}/` : `/${locale}/`
}

export const otherLocale = (locale: Locale): Locale => (locale === 'ko' ? 'en' : 'ko')

export const formatDate = (d: Date, locale: Locale): string => {
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  return locale === 'ko' ? `${y}.${m}.${day}` : `${y}-${m}-${day}`
}

export const formatSize = (size?: number | string): string | undefined => {
  if (size === undefined) return undefined
  if (typeof size === 'string') return size
  if (size >= 1024 * 1024) return `${(size / 1024 / 1024).toFixed(1)} MB`
  return `${Math.max(1, Math.round(size / 1024))} KB`
}

export const localeStaticPaths = () => locales.map((locale) => ({ params: { locale } }))
