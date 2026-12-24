---
name: Chaja
name_ko: 찾아
tagline: 파일 이름을 입력하는 즉시 찾아 주는 한글 파일 검색 도구
tagline_en: Find files by name as you type, built for Korean
description_en: |-
  Chaja (찾아, "find it") finds files and folders by name as you type. On NTFS drives it reads the drive's file table directly, so indexing takes only a few seconds and changes appear in real time. The index is saved, so search works right away the next time you open it.

  It is built for Korean. Search by initial consonants (ㅎㄱ finds 한글), get results while a syllable is still being composed, match decomposed (NFD) file names from a Mac or ZIP files, and recover from typing with the wrong keyboard layout (gksrmf finds 한글).

  Windows folders, temp folders, the Recycle Bin and developer caches are excluded by default, and hidden folders such as AppData stay hidden, so results stay clean. There are only six settings.

  Requires the .NET 10 Desktop Runtime. Extract the ZIP and run Chaja.exe. The app interface is in Korean.
category: system
platforms: [windows]
icon: ./icon.png
screenshots: [./main.png, ./light.png, ./settings.png]
screenshot_titles: [이름으로 바로 찾기, 초성 검색 · 밝은 테마, 설정]
screenshot_titles_en: [Instant search by name, Initial-consonant search in light theme, Settings]
requirements: [Windows 10·11 64비트, .NET 10 데스크톱 런타임]
requirements_en: [Windows 10 or 11, 64-bit, .NET 10 Desktop Runtime]
order: 5
releases:
  - version: 1.3.1
    date: 2026-12-24
    channel: stable
    tag: chaja-v1.3.1
    notes:
      - "목록을 내린 뒤 파일을 한 번 클릭하면 맨 위로 돌아가던 문제를 고쳤습니다. 한글 검색어의 마지막 글자가 아직 입력 중일 때 생기던 문제입니다."
      - "검색 중에 파일이 바뀌거나 드라이브를 다시 색인해도 보던 자리와 고른 파일이 그대로 남습니다."
      - "검색 결과가 더 빨리 나오고, 목록을 내릴 때 덜 끊깁니다."
      - "고른 파일이 사라졌을 때 다른 파일이 대신 열릴 수 있던 문제를 고쳤습니다."
      - "ㄳ, ㅄ처럼 묶여 입력된 초성으로도 검색됩니다."
      - "파일을 한꺼번에 많이 복사할 때 드라이브를 처음부터 다시 색인하는 일을 줄였습니다."
      - "최대화한 창을 최소화했다가 다시 열면 크기가 풀리던 문제를 고쳤습니다."
    notes_en:
      - "Fixed the list jumping back to the top when you scrolled down and clicked a file once. It happened while the last Korean syllable of the search was still being composed."
      - "Your place in the list and your selection now stay put when files change or a drive is indexed again."
      - "Results appear sooner and scrolling is smoother."
      - "Fixed a case where a different file could open if the selected file had disappeared."
      - "Initial-consonant search now works when consonants are typed as a combined letter, such as ㄳ or ㅄ."
      - "Copying many files at once triggers a full re-index of the drive less often."
      - "A maximized window now stays maximized after you minimize and reopen it."
    downloads:
      - type: portable
        filename: Chaja-1.3.1-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.3.1/Chaja-1.3.1-win-x64.zip
        size: 315625
        sha256: 08d3834ff78549dfb494cc3fa39937ff4b7ff832ee8db3de7f33ffdc6c9cbe3b
        arch: x64
      - type: portable
        lang: ko
        filename: Chaja_1.3.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.3.1/Chaja_1.3.1_x64_ko.zip
        size: 315627
        sha256: d708c6fc0c6601c3010d3f0097088bdbfa9357c0e90843d3eeb520aa0ac4e692
        arch: x64
  - version: 1.3.0
    date: 2026-12-23
    channel: stable
    tag: chaja-v1.3.0
    notes:
      - "hyot.dev 프로그램들과 색, 단추, 글자 모양을 맞춰 화면을 새로 다듬었습니다."
      - "설정에 업데이트 항목이 생겼습니다. 지금 버전을 보고, [업데이트 확인]을 눌러 새 버전을 바로 받을 수 있습니다. 받는 동안 진행률이 보입니다."
      - "테마를 바꾸면 프로그램을 다시 시작하지 않고 바로 적용됩니다."
    notes_en:
      - "Refreshed look. Colors, buttons and text now match the other hyot.dev apps."
      - "Settings now has an Updates section. It shows your version, and Check for updates fetches a new one right away, with download progress."
      - "Changing the theme applies at once, without restarting the app."
    downloads:
      - type: portable
        filename: Chaja-1.3.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.3.0/Chaja-1.3.0-win-x64.zip
        size: 307603
        sha256: 6901f8e02a57f8147abcd71d953c960df02d9489095bd2f100d5585bf1a50b4c
        arch: x64
      - type: portable
        lang: ko
        filename: Chaja_1.3.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.3.0/Chaja_1.3.0_x64_ko.zip
        size: 307605
        sha256: f55292bbd65b453491e15c9034fe084e16629f32a6db311c822576f14cc0924a
        arch: x64
  - version: 1.2.1
    date: 2026-12-23
    channel: stable
    tag: chaja-v1.2.1
    notes:
      - "드라이브를 통째로 읽는 것이 막힌 PC에서도 색인이 몇 초 안에 끝납니다. 전에는 폴더를 하나씩 훑어서 파일이 많으면 20초 넘게 걸렸습니다. (관리자 권한 + NTFS 드라이브)"
      - "그런 PC에서도 저장해 둔 색인에서 이어 가므로, 켤 때마다 드라이브를 다시 훑지 않습니다."
    notes_en:
      - "Indexing finishes in seconds even on PCs that block reading the drive directly. Before, the app walked every folder, which took more than 20 seconds with many files (administrator, NTFS drives)."
      - "Those PCs now also continue from the saved index, so the drive is no longer scanned again at every start."
    downloads:
      - type: portable
        filename: Chaja-1.2.1-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.2.1/Chaja-1.2.1-win-x64.zip
        size: 290581
        sha256: ab30ddc096df4cd088d534eb6b6197b45f4253510cf25faa085cbe5b5bc2595a
        arch: x64
      - type: portable
        lang: ko
        filename: Chaja_1.2.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.2.1/Chaja_1.2.1_x64_ko.zip
        size: 290583
        sha256: b8415e5a7f2b6441f627f8bfe59b4d3d739b684c7e972cdadf887793f1bc2c5a
        arch: x64
  - version: 1.2.0
    date: 2026-12-23
    channel: stable
    tag: chaja-v1.2.0
    notes:
      - "켜자마자 검색됩니다. 색인을 저장해 두고, 다음에 켤 때는 꺼져 있던 동안 바뀐 파일만 반영합니다. (관리자 권한 + NTFS 드라이브)"
      - "그 밖의 드라이브도 저장해 둔 색인으로 먼저 검색하고, 새 색인은 뒤에서 만듭니다."
      - "보안 프로그램 등이 드라이브 목록 읽기를 막아도 저장해 둔 색인에서 이어 갑니다."
      - "트레이에만 켜 두면 받아 둔 업데이트를 다음에 켤 때 알림 없이 적용합니다."
      - "Windows 명령을 항상 Windows 폴더의 원본으로 실행합니다."
    notes_en:
      - "Search works as soon as the app opens. The index is saved, and only files that changed while the app was closed are read next time (administrator, NTFS drives)."
      - "Other drives are searched with the saved index first while a new one is built in the background."
      - "If security software blocks reading the drive's file table, the app continues from the saved index."
      - "When the app stays in the tray, a downloaded update is applied quietly the next time it starts."
      - "Windows commands always run from the Windows folder."
    downloads:
      - type: portable
        filename: Chaja-1.2.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.2.0/Chaja-1.2.0-win-x64.zip
        size: 288368
        sha256: c6817737c24c393f7f7d76516f0e12dc7e03cce826569b580b6e05f4799a8249
        arch: x64
      - type: portable
        lang: ko
        filename: Chaja_1.2.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.2.0/Chaja_1.2.0_x64_ko.zip
        size: 288370
        sha256: fa2ceb662700011407f60c977a25eff2ac4ab564d1e569139dfc17329dfe66a2
        arch: x64
  - version: 1.1.5
    date: 2026-12-18
    channel: stable
    tag: chaja-v1.1.5
    notes:
      - 폴더를 다른 폴더로 옮겨도 안에 있던 파일이 검색에서 사라지지 않음
      - USB 같은 이동식 드라이브를 꽂으면 자동으로 색인하고, 안전하게 제거할 때 막지 않음. 설정에서 연결 안 된 드라이브도 그대로 유지
      - 이름순·경로순 정렬이 더 빠르고, 새로 검색하면 바로 멈춤
      - 다시 색인이 겹치거나 감시 기록이 넘쳐도 해당 드라이브만 다시 색인
      - 받아 둔 업데이트 파일을 적용하기 직전에 다시 확인
      - "`프로젝트\\*.hwp`처럼 경로와 와일드카드를 함께 쓴 검색이 안 되던 문제, 단축키에 Win 키를 쓸 수 없던 문제, 결과 목록에 빈 줄이 남던 문제를 고침"
    notes_en:
      - Files inside a folder you move to another folder no longer disappear from search
      - Removable drives such as USB sticks are indexed when connected and no longer block safe removal. Drives that are not connected stay in Settings
      - Sorting by name or path is faster and stops right away when you search again
      - Overlapping re-indexes or a full watch buffer now re-index only the affected drive
      - Downloaded updates are verified again right before they are applied
      - Fixed path + wildcard searches such as folder\*.hwp, the Win key in the hotkey, and blank rows left in the results
    downloads:
      - type: portable
        filename: Chaja-1.1.5-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.1.5/Chaja-1.1.5-win-x64.zip
        size: 276377
        sha256: a7285431fa255aa4375fc07130b21e7b9f41e56e12c6407b1093aeb4eb78c6db
        arch: x64
      - type: portable
        lang: ko
        filename: Chaja_1.1.5_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.1.5/Chaja_1.1.5_x64_ko.zip
        size: 276379
        sha256: 9987a3aa534e33c187b968bc74c6094a78484397ffe1e23c0faeb4a09c9696a8
        arch: x64
  - version: 1.1.4
    date: 2026-12-08
    channel: stable
    tag: chaja-v1.1.4
    notes:
      - 새 버전이 나오면 뒤에서 미리 받아 두고 알려 줌. [다시 시작]을 누르면 바로 바뀌고, [나중에]를 누르면 프로그램을 닫을 때 바뀜
      - "'일주일 동안 보지 않기'를 체크하면 7일 동안 알리지 않음"
    notes_en:
      - New versions now download in the background. Click Restart to update right away, or Later to update when you close the app
      - Check "Don't show for a week" to pause update notices for 7 days
    downloads:
      - type: portable
        filename: Chaja-1.1.4-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.1.4/Chaja-1.1.4-win-x64.zip
        size: 270117
        sha256: 6ca318b3edcc65c1ba561dc11df3f4f6f427d63281ae334309a11baa6d9d2821
        arch: x64
      - type: portable
        lang: ko
        filename: Chaja_1.1.4_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.1.4/Chaja_1.1.4_x64_ko.zip
        size: 270119
        sha256: c2a6e7e646a5af364c93625fb2f90777baaac7286c92d84e90ce18f873099199
        arch: x64
  - version: 1.1.3
    date: 2026-11-30
    channel: stable
    tag: chaja-v1.1.3
    notes:
      - 새 버전을 다른 폴더에 풀어 실행하면 시작할 때 자동 실행이 그 파일을 가리키도록 바뀝니다. 로그인할 때 예전 버전이 먼저 실행되던 문제를 고쳤습니다.
    notes_en:
      - When a newer version is unzipped to another folder and started, the startup task now points to it, so the old version no longer starts at sign-in.
    downloads:
      - type: portable
        filename: Chaja-1.1.3-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.1.3/Chaja-1.1.3-win-x64.zip
        size: 260094
        sha256: c83b02a68e98b21a5d5f4dc92ca92371be820ea3a9ad9253f1a5707b29225569
        arch: x64
  - version: 1.1.2
    date: 2026-11-30
    channel: stable
    tag: chaja-v1.1.2
    notes:
      - 프로그램 이름을 찾아로 바꿨습니다. 실행 파일 이름(Chaja.exe)과 설정은 그대로입니다.
    notes_en:
      - The app's Korean name is now 찾아. The executable (Chaja.exe) and your settings stay the same.
    downloads:
      - type: portable
        filename: Chaja-1.1.2-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.1.2/Chaja-1.1.2-win-x64.zip
        size: 259711
        sha256: d66bdd504b82adb8c1bf0324fe408fde4d28c633154fac19aa941f98433bcd06
        arch: x64
  - version: 1.1.1
    date: 2026-11-30
    channel: stable
    tag: chaja-v1.1.1
    notes:
      - 설정 창 아래 hyot.dev를 누르면 홈페이지가 열립니다.
    notes_en:
      - Click hyot.dev at the bottom of the Settings window to open the homepage.
    downloads:
      - type: portable
        filename: Chaja-1.1.1-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.1.1/Chaja-1.1.1-win-x64.zip
        size: 259682
        sha256: f85e214a034dfeb726899c15e431e07f12ff18f2bee25d8577aac399b1125392
        arch: x64
  - version: 1.1.0
    date: 2026-11-25
    channel: stable
    tag: chaja-v1.1.0
    notes:
      - 첫 공개 버전
      - 초성 검색, 한/영 전환 실수 보정, 조합 중인 글자 검색을 지원합니다.
      - Windows 11 스타일 화면과 다크·라이트 테마를 지원합니다.
    notes_en:
      - First public release
      - Initial-consonant search, wrong keyboard layout recovery, and search while composing Korean.
      - Windows 11 style interface with dark and light themes.
    downloads:
      - type: portable
        filename: Chaja-1.1.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaja-v1.1.0/Chaja-1.1.0-win-x64.zip
        size: 259322
        sha256: 0222f758d86cdb25e9478a93f499fecf04b668f6a2e9a795f7f7af22a7f2e240
        arch: x64
---

찾아는 파일·폴더 이름을 입력하는 순간 결과를 보여 주는 Windows 파일 검색 프로그램입니다. 실행 파일 하나(약 440KB)로 동작하고, 한글 파일 이름을 제대로 찾는 데 집중했습니다.

### 입력하는 순간 찾기

- 관리자 권한으로 실행하면 NTFS 드라이브의 파일 목록을 직접 읽어 수십만 개를 몇 초 만에 색인합니다.
- 색인을 저장해 두므로 다음부터는 켜자마자 검색됩니다. 꺼져 있던 동안 바뀐 파일만 읽어 반영합니다.
- 파일을 만들거나 이름을 바꾸거나 지우면 1초 안에 결과에 반영됩니다.
- 이름이 그대로 맞는 것, 앞부분이 맞는 것 순서로 보여 주고, 같으면 최근에 고친 파일이 위로 옵니다. 자주 연 파일도 위로 올라옵니다.
- 검색어를 비우면 최근에 바뀐 파일을 보여 줍니다.

### 한글 검색

- **초성 검색**: `ㅎㄱ`으로 한글·학교·회계를 찾고, `한ㄱ`처럼 섞어 써도 됩니다.
- **조합 중인 글자**: `한`을 치는 도중의 `하`로도 결과가 바로 바뀝니다.
- **한/영 전환 실수 보정**: 영문 상태로 친 `gksrmf`를 `한글`로 다시 찾아 줍니다.
- 맥이나 압축 파일에서 온, 자모가 분리된 파일 이름도 찾습니다.

### 잡다한 결과 없이

- Windows 폴더, 임시 폴더, 휴지통, `node_modules`·`.git` 같은 개발 캐시는 기본으로 뺍니다.
- AppData 같은 숨김 폴더 속 파일은 기본으로 숨깁니다.
- 설정은 검색할 드라이브, 제외할 폴더, 숨김 파일 표시, 단축키, 자동 실행, 테마 6가지뿐입니다.

### 검색 문법

| 입력 | 뜻 |
|---|---|
| `보고서 2026` | 두 단어 모두 포함 |
| `ext:pdf;hwp` | 확장자 |
| `*.hwp` | 와일드카드 |
| `!초안` | 제외 |
| `프로젝트\보고서` | 경로에 포함 |

### 단축키

- `Ctrl+Alt+F`: 어디서든 검색창 열기·닫기 (설정에서 바꿀 수 있음)
- `Enter` 열기 · `Ctrl+Enter` 파일 위치 열기 · `Alt+Enter` 속성
- `Ctrl+C` 파일 복사 · `Ctrl+Shift+C` 경로 복사 · 끌어다 놓기 지원
- `Ctrl+1`~`Ctrl+8`: 전체·폴더·문서·이미지·동영상·음악·압축·실행 파일

### 설치와 실행

1. [.NET 10 데스크톱 런타임](https://dotnet.microsoft.com/download/dotnet/10.0)이 없다면 먼저 설치합니다. (없으면 실행할 때 설치 안내가 나옵니다)
2. 다운로드한 ZIP의 압축을 풀고 **Chaja.exe**를 실행합니다.
3. 관리자 권한을 묻는 창에서 **예**를 누르면 빠른 모드로 동작합니다. **아니요**를 누르면 폴더를 직접 훑는 일반 모드로 동작합니다(색인이 조금 느림).

관리자 권한으로 실행 중이어도 파일은 일반 권한으로 열립니다. 설정에서 **시작할 때 자동 실행**을 켜 두면 부팅 후 확인 창 없이 트레이에서 조용히 시작합니다.

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다.
