// 자동 업데이트 파일을 GitHub 대신 hyot.dev에서 직접 주는 프로그램 (scripts/mirror-updates.mjs가 배포할 때 넣는다).
// 너머 1.10.1 이하는 GitHub 파일 서버가 받기를 거절해 이렇게만 업데이트할 수 있다.
// 사이트 용량 한도(1GB) 때문에 최신 버전 파일만 둔다.
export const MIRRORED = new Set(['neomeo'])
export const mirrorUrl = (filename: string) => `https://hyot.dev/updates/files/${filename}`
