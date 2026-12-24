# 프로그램 추가하기

프로그램 하나 = 폴더 하나입니다.

```
src/content/software/
  hyoexam/          ← 폴더 이름이 주소가 됩니다: hyot.dev/ko/software/hyoexam/
    index.md        ← 정보 + 본문 (docs/software-template/index.md 복사해서 시작)
    icon.png        ← 아이콘
    main.png        ← 스크린샷
```

1. `docs/software-template/` 폴더를 `src/content/software/<영문소문자-이름>/`으로 복사합니다.
2. `index.md` 맨 위 `---` 사이의 정보를 채우고, 아래에 소개 글을 씁니다.
3. 아이콘·스크린샷 이미지를 같은 폴더에 넣습니다. (없으면 이니셜 아이콘이 자동으로 표시됩니다)
4. 목록과 상세 페이지에 표지를 표시하려면 이미지를 같은 폴더에 넣고 `cover: ./cover.webp`처럼 지정합니다.
5. main 브랜치에 올리면 1~2분 뒤 hyot.dev에 반영됩니다.

## 새 버전 올리기

`releases:` 맨 위에 항목을 하나 추가합니다. 홈의 버전 표시, 상세 페이지의 다운로드 정보,
자동 업데이트 확인 파일(`/updates/<폴더이름>.json`)이 모두 여기서 자동으로 만들어집니다.

## 사이트에는 ZIP만 올립니다

서명 없는 설치 파일(.exe·.msi)은 브라우저와 백신이 다운로드·실행을 막는 일이 많아서, 사이트에는
`type: portable` ZIP(압축을 풀면 바로 실행되는 exe)만 다운로드 버튼으로 보입니다. `type: installer`·`msi` 항목은
releases에 적어도 사이트에 나오지 않고, 자동 업데이트 확인 파일(`/updates/<폴더이름>.json`)에만 들어갑니다.

- Tauri 앱(채비, 정각, 자리 뽑기, 오늘 학교 위젯)과 .NET·Python 앱은 ZIP으로 자동 업데이트하므로 ZIP만 올리면 됩니다.
  오늘 학교 위젯은 2.1.5 이하(Electron)로 설치한 PC가 설치 파일로 넘어오므로 설치 파일도 계속 같이 올립니다.
- Electron 앱(너머, 지켜)은 이미 설치해 쓰는 PC가 **설치 파일**로 자동 업데이트하므로, 새 버전에도
  설치 파일(`type: installer`)과 ZIP(`type: portable`, `win-unpacked` 폴더를 폴더째 압축)을 둘 다 올립니다.

## 설치 파일은 어디에?

이 저장소의 GitHub Releases에 올리고 그 주소를 `url`에, 태그를 `tag`에 적습니다.
설치 파일을 `public/` 아래에 넣지 마세요. 배포할 때마다 함께 올라가 사이트 용량 한도(1GB)를 채우고 저장소가 커집니다.

너머는 1.10.1 이하가 GitHub에서 업데이트를 받지 못해, 배포할 때 `scripts/mirror-updates.mjs`가 최신 설치 파일과 ZIP을 받아
`hyot.dev/updates/files/`에도 넣습니다(대상은 `src/lib/update-mirror.ts`). 릴리스를 먼저 올린 뒤 사이트를 푸시해야 합니다.

```bash
gh release create <이름>-v1.2.3 파일.zip --title "<이름> 1.2.3" --notes-file notes.md --latest=false
```

`--latest=false`는 "오늘 학교"가 Latest 릴리스로 남게 합니다. 오늘 학교 릴리스만 Latest로 둡니다.

홈 카드와 상세 페이지의 다운로드 수는 `releases:`에 적은 태그(`tag`, 다운로드 주소)의 GitHub Releases 다운로드 수를 더한 값입니다.
빌드할 때 받아 오며, 배포 워크플로가 6시간마다 다시 빌드해 숫자를 새로 고칩니다.

## 목록에 보이지 않게 올리기

`index.md`에 `unlisted: true`를 적으면 소개 페이지(`/ko/software/<폴더>/`)와 자동 업데이트 확인 파일은 만들어지지만,
홈 목록과 사이트맵에 나오지 않고 검색엔진에도 `noindex`로 알립니다. 주소를 아는 사람만 받게 할 때 씁니다.
비밀은 아닙니다. 저장소와 GitHub Releases는 공개라서 찾아 들어오면 볼 수 있습니다. 정식으로 공개할 때 이 줄을 지웁니다.

## 다른 프로그램에 합칠 때

없어지는 쪽 `index.md`에 `merged_into: <합쳐진 프로그램 폴더>`를 적으면 목록과 소개 페이지에서 빠지고 `/updates/<폴더>.json`만 남습니다.
맨 위에 합쳐진 프로그램의 새 버전(ZIP 주소·크기·sha256 그대로)을 한 번 적어 두면 이미 쓰는 PC가 그 프로그램으로 자동 업데이트됩니다.
그 뒤 버전은 적지 않아도 됩니다(바뀐 프로그램은 자기 업데이트 주소를 봅니다). 옛 소개 주소는 `astro.config.mjs`의 `moved`에 적습니다.
예: 학교 시험용 시계(`school-exam-clock`) → 정각(`jeonggak`) 1.2.0.

## 로컬에서 미리 보기

```bash
npm install
npm run dev     # http://localhost:4321/ko/
```

## 한글·영문 ZIP 따로 올리기

한글 페이지에서 받으면 한글 이름, 영어 페이지에서 받으면 영문 이름이 되도록 최신 버전의 ZIP을 둘로 만듭니다.
`type: portable` 항목에 `lang: ko` 또는 `lang: en`을 적으면 그 언어 페이지에만 보이고, 같은 종류의 `lang` 없는 ZIP은 그 언어 페이지에서 숨겨집니다.
`lang`이 있는 항목은 자동 업데이트 매니페스트(`/updates/<폴더>.json`)에 들어가지 않으므로, 자동 업데이트용 원본 ZIP(`lang` 없음)은 그대로 둡니다.

오늘 학교 ZIP의 `arch`는 `x64`가 아니라 `x86-64`로 적습니다. 2.1.5의 ZIP 사본은 `x64` ZIP이면 옛 구조(Electron 폴더)로 알고 받다가
계속 실패하고, 값이 다르면 홈페이지에서 받으라고 안내합니다. 2.2.0부터는 이 값을 보지 않습니다.

- GitHub Releases는 파일 이름에서 한글을 지웁니다. 한글판 ZIP 파일 이름은 `<영문이름>_<버전>_x64_ko.zip`으로 올리고, 압축 안의 폴더·exe 이름을 한글로 만듭니다.
- exe 이름을 바꾸면 안 되는 앱(너머: 도우미가 `neomeo.exe`만 허용, 짐싸: USB 복사 확인, 프라임튠: 자동 업데이트, 프린터 자동 연결, 오늘 학교)은 압축 안 폴더 이름만 바꿉니다.
