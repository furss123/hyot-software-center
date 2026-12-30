// 사이트 전체에서 쓰는 연락처. 푸터와 개인정보처리방침이 함께 쓴다.
export const contact = {
  email: 'furss123@naver.com',
  repo: 'https://github.com/furss123/hyot-software-center',
  issues: 'https://github.com/furss123/hyot-software-center/issues',
} as const

// 개인정보처리방침 시행일. 방침 내용을 바꾸면 함께 바꾼다.
export const privacyEffective = new Date('2026-12-30')

// Cloudflare Web Analytics 사이트 토큰. 페이지에 그대로 드러나는 공개 값이다. 비워 두면 방문 통계를 넣지 않는다.
export const analyticsToken: string = '0d557ce80bb04a3ab88e4af559ac958c'

// 후원 주소. GitHub Sponsors 승인이 나면 'https://github.com/sponsors/furss123'을 넣는다.
// 비워 두면 후원 링크와 개인정보처리방침의 후원 설명이 나오지 않는다. 켤 때 privacyEffective도 바꾼다.
export const sponsorUrl: string = ''

export const naverSiteVerification = '30a8fe9bcfd1af30082d20460bb99352adc3940c'
