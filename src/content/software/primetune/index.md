---
name: PrimeTune
name_ko: 프라임튠
tagline: 업무용·게임용 PC를 원클릭으로 최적화하는 도구
tagline_en: Optimize your work or gaming PC in one click
description_en: |-
  PrimeTune tunes Windows settings, cleans junk files and manages startup programs. Choose one-click Work optimization for office and administrative PCs, or Game optimization for gaming PCs.

  Game Boost starts by itself when a game opens. It moves background programs out of the game's way and puts everything back when the game ends. It also records FPS, and a built-in test compares FPS with the boost off and on in your own game. The gain depends on how much runs in the background: with nothing else running there is no difference.

  Work optimization speeds up File Explorer and Office, turns on clipboard history and blocks update restarts during work hours. It keeps search, printing, notifications, security features and internal network DNS unchanged.

  Every change is backed up first. Revert one item, only the risky items, or everything with one click. PrimeTune can also create a system restore point before it applies changes.

  Download the ZIP, extract the entire folder, and run PrimeTune.exe. The app asks for administrator rights. The app interface is in Korean.
category: system
platforms: [windows]
icon: ./icon.png
screenshots: [./dashboard.png, ./boost.png, ./optimize.png, ./clean.png, ./prefs.png]
screenshot_titles: [대시보드, 게임 부스트, 윈도우 최적화 50가지, 파일 청소, 환경 설정]
screenshot_titles_en: [Dashboard, Game Boost, 50 Windows optimizations, File cleanup, Quick settings]
requirements: [Windows 10(1903 이상)·11, 64비트, 관리자 권한]
requirements_en: [Windows 10 (1903 or later) or 11, 64-bit, Administrator rights]
order: 4
releases:
  - version: 1.1.0
    date: 2026-12-24
    channel: stable
    tag: primetune-v1.1.0
    notes:
      - "게임 부스트가 생겼습니다. 게임이 켜지면 배경 프로그램의 CPU·그래픽·디스크 순위를 낮추고, 게임이 끝나면 모두 원래대로 돌려놓습니다."
      - "게임마다 평균 FPS와 1% 하위 FPS를 기록합니다. [효과 측정]을 누르면 하고 있는 게임에서 부스트를 껐을 때와 켰을 때의 FPS를 비교해 줍니다."
      - "윈도우 최적화를 74가지에서 50가지로 정리했습니다. 효과가 없거나 손해인 25가지를 빼고 1가지를 더했습니다. 전에 적용한 항목은 원클릭 최적화를 누르거나 [원래 값으로]를 누르면 되돌아갑니다."
      - "최적화 항목마다 효과가 얼마나 큰지 표시합니다."
      - "시스템 검사가 모니터 연결 위치, 발열 제한, 그래픽카드 슬롯처럼 게임 성능을 막는 원인을 찾아 줍니다. 검사 시간도 줄었습니다."
      - "리포트 메일, 고급 최적화 설정, 메모리 자동 정리를 없앴습니다. 저장돼 있던 메일 비밀번호는 지웁니다. 메모리 정리는 게임 중에 메모리가 모자랄 때만 합니다."
      - "정기 자동 실행은 설정 화면의 [예약 실행]으로 옮겼습니다."
    notes_en:
      - "New Game Boost. When a game opens, background programs get lower CPU, graphics and disk priority. Everything goes back to normal when the game ends."
      - "Average FPS and 1% low FPS are recorded for each game. A built-in test compares FPS with the boost off and on in the game you are playing."
      - "Windows optimizations are trimmed from 74 to 50: 25 that did nothing or made things worse are gone, and 1 is new. If you applied the old ones, one-click optimization or the restore button puts them back."
      - "Each optimization now shows how much difference it makes."
      - "System check finds what holds games back, such as the monitor being plugged into the wrong port, heat limits or a slow graphics card slot. It also finishes sooner."
      - "Removed email reports, advanced settings and automatic memory cleaning. A saved email password is deleted. Memory is now cleaned only when it runs short during a game."
      - "Scheduled runs moved to the Settings page."
    downloads:
      - type: portable
        filename: PrimeTune_1.1.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/primetune-v1.1.0/PrimeTune_1.1.0_x64.zip
        size: 41745157
        sha256: 915e504a8419333d06ad1297d459ada3a7624b3da63194539f3f36f3290356a8
        arch: x64
      - type: portable
        lang: ko
        filename: PrimeTune_1.1.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/primetune-v1.1.0/PrimeTune_1.1.0_x64_ko.zip
        size: 41746399
        sha256: 573321e71c32273af473da12c869efb25afe2a82e04fdda38cdb34c38b3bfd3a
        arch: x64
  - version: 1.0.8
    date: 2026-12-23
    channel: stable
    tag: primetune-v1.0.8
    notes:
      - "설정에 업데이트 항목이 생겼습니다. 지금 버전을 보고, [업데이트 확인]을 눌러 새 버전을 바로 받을 수 있습니다. 받는 동안 진행률이 보입니다."
    notes_en:
      - "Settings now has an Updates section. It shows your version, and Check for updates fetches a new one right away, with download progress."
    downloads:
      - type: portable
        filename: PrimeTune_1.0.8_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/primetune-v1.0.8/PrimeTune_1.0.8_x64.zip
        size: 41680135
        sha256: 263758bce9edfd80607fdec9dde4c7978e1510814111e91eda5966d5a4701d88
        arch: x64
      - type: portable
        lang: ko
        filename: PrimeTune_1.0.8_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/primetune-v1.0.8/PrimeTune_1.0.8_x64_ko.zip
        size: 41681371
        sha256: f0462b4620b26d79366c2b4b35264d528369c67a8ebb495cea5157f380ff493b
        arch: x64
  - version: 1.0.7
    date: 2026-12-23
    channel: stable
    tag: primetune-v1.0.7
    notes:
      - "자동 업데이트가 받아 둔 새 버전 파일을 바꾸기 직전에 한 번 더 확인합니다. 받아 둔 뒤 내용이 바뀌었으면 적용하지 않습니다."
      - "프로그램을 닫지 않고 Windows를 끄면 업데이트가 계속 미뤄지던 문제를 고쳤습니다. 다음에 켰을 때 창이 닫혀 있으면 알림 없이 새 버전으로 바뀝니다."
      - "자동 업데이트를 두 번 이어서 받지 못하면, 홈페이지에서 직접 받을 수 있게 새 버전을 알려 줍니다."
    notes_en:
      - "Auto-update checks the downloaded new version once more right before replacing the program. If it changed after downloading, it is not applied."
      - "Fixed updates being put off forever when Windows is shut down without closing the app. Next time, if the window is hidden in the tray, the new version is applied quietly."
      - "If a new version cannot be downloaded twice in a row, the app now tells you so you can get it from the website."
    downloads:
      - type: portable
        filename: PrimeTune_1.0.7_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/primetune-v1.0.7/PrimeTune_1.0.7_x64.zip
        size: 41675813
        sha256: fbe51bdad075de281e5cb6bd47828f9730dc7a2515693e64d554025ef7f9cf0a
        arch: x64
      - type: portable
        lang: ko
        filename: PrimeTune_1.0.7_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/primetune-v1.0.7/PrimeTune_1.0.7_x64_ko.zip
        size: 41677049
        sha256: ab5a5e2d5f3003415b9cfda3bb804cad58692813ceb7c0d73cc7ed5bb6dc86d4
        arch: x64
  - version: 1.0.6
    date: 2026-12-08
    channel: stable
    tag: primetune-v1.0.6
    notes:
      - 새 버전이 나오면 뒤에서 미리 받아 두고 알려 줌. [다시 시작]을 누르면 바로 바뀌고, [나중에]를 누르면 프로그램을 닫을 때 바뀜
      - "'일주일 동안 보지 않기'를 체크하면 7일 동안 알리지 않음"
    notes_en:
      - New versions now download in the background. Click Restart to update right away, or Later to update when you close the app
      - Check "Don't show for a week" to pause update notices for 7 days
    downloads:
      - type: portable
        filename: PrimeTune_1.0.6_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/primetune-v1.0.6/PrimeTune_1.0.6_x64.zip
        size: 41675165
        sha256: 346284f9651bb3b2dc0c831d529c150378bf2a58a58443e74daec5b710e09cdf
        arch: x64
      - type: portable
        lang: ko
        filename: PrimeTune_1.0.6_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/primetune-v1.0.6/PrimeTune_1.0.6_x64_ko.zip
        size: 41858671
        sha256: b7a3799af8f6cee4e43540ea1b2ca710bfae3bd78cf59ecb3c746c71d0f63b2d
        arch: x64
  - version: 1.0.5
    date: 2026-11-30
    channel: stable
    tag: primetune-v1.0.5
    notes:
      - 임시 폴더(TEMP) 설정이 사용자 폴더나 드라이브 맨 위로 잘못 잡힌 PC에서 사용자 임시 파일 청소가 내 파일까지 지울 수 있던 문제를 막았습니다.
      - 이름에 작은따옴표가 들어간 시작 프로그램 바로 가기를 깨진 항목으로 잘못 표시하던 문제를 고쳤습니다.
      - 기록 파일과 자동 최적화 리포트는 최근 것만 남겨 계속 쌓이지 않습니다.
      - 중복 파일 찾기 도중 파일이 지워지면 검색이 멈추던 문제를 고쳤습니다.
    notes_en:
      - On PCs whose TEMP setting points to the user folder or a drive root, cleaning user temp files can no longer delete your own files.
      - Startup shortcuts with an apostrophe in the name are no longer shown as broken.
      - The log file and automatic maintenance reports keep only recent entries instead of growing forever.
      - Fixed the duplicate finder stopping when a file is deleted during the scan.
    downloads:
      - type: portable
        filename: PrimeTune_1.0.5_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/primetune-v1.0.5/PrimeTune_1.0.5_x64.zip
        size: 41659518
        sha256: 33ea85a31226c9ed855b1bba0fa555300c67a560cc7ef16c3b500983b32e0649
        arch: x64
  - version: 1.0.4
    date: 2026-11-30
    channel: stable
    tag: primetune-v1.0.4
    notes:
      - 프로그램 이름을 한글로 프라임튠이라고 표시합니다. 실행 파일 이름(PrimeTune.exe)과 백업·설정은 그대로입니다.
    notes_en:
      - The app now shows its name in Korean (프라임튠). The executable (PrimeTune.exe), backups and settings stay the same.
    downloads:
      - type: portable
        filename: PrimeTune_1.0.4_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/primetune-v1.0.4/PrimeTune_1.0.4_x64.zip
        size: 41657996
        sha256: c9b14720b4425b228120d32692e7b62241ba59ae26e120b4807c0014e43323ba
        arch: x64
  - version: 1.0.3
    date: 2026-11-30
    channel: stable
    tag: primetune-v1.0.3
    notes:
      - 왼쪽 메뉴 아래 hyot.dev를 누르면 홈페이지가 열립니다.
    notes_en:
      - Click hyot.dev at the bottom of the sidebar to open the homepage.
    downloads:
      - type: portable
        filename: PrimeTune_1.0.3_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/primetune-v1.0.3/PrimeTune_1.0.3_x64.zip
        size: 41658007
        sha256: fb431e167e89c08678bf639cf4cf17ad8f5812dbee85f3068eb026cc13e16636
        arch: x64
  - version: 1.0.2
    date: 2026-11-25
    channel: stable
    tag: primetune-v1.0.2
    notes:
      - 실행하면 바로 관리자 권한을 요청하고, 처음부터 관리자 권한으로 실행됩니다.
      - 시작 프로그램 지연 실행이 관리자 권한 없이도 동작하도록 바꿨습니다. 이전 설정은 자동으로 옮겨집니다.
    notes_en:
      - The app now asks for administrator rights on launch and runs elevated from the start.
      - Delayed startup programs now launch without administrator rights. Existing settings move over automatically.
    downloads:
      - type: portable
        filename: PrimeTune_1.0.2_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/primetune-v1.0.2/PrimeTune_1.0.2_x64.zip
        size: 41655466
        sha256: b668db188553eb4c281fca0ac6bdc7bda64e323d991e5a6652cbca46a5dd1e4c
        arch: x64
  - version: 1.0.1
    date: 2026-11-25
    channel: stable
    notes:
      - 자동화 화면에서 '지금 메모리 정리'를 누르면 오류 창이 뜨던 문제를 고쳤습니다.
      - 관리자 권한 없이 실행하면 오류 대신 권한이 필요하다고 안내합니다.
    notes_en:
      - Fixed an error dialog when clicking Clean memory now on the Automation page.
      - Without administrator rights, the app now explains that rights are needed instead of showing an error.
  - version: 1.0.0
    date: 2026-11-25
    channel: stable
    notes:
      - 첫 공개 버전
      - 원클릭 업무 최적화와 게임 최적화를 나눠 적용할 수 있습니다.
    notes_en:
      - First public release
      - Separate one-click Work and Game optimization.
---

프라임튠은 Windows 설정, 불필요한 파일, 시작 프로그램을 정리해 PC를 가볍게 만드는 Windows 최적화 프로그램입니다. 업무용 PC와 게임용 PC에 맞는 최적화를 버튼 하나로 적용할 수 있습니다.

### 원클릭 업무 최적화·게임 최적화

- **업무 최적화**는 문서·한글·엑셀·브라우저·행정 시스템을 쓰는 PC에 맞춥니다. 탐색기와 Office 실행을 빠르게 하고, 클립보드 기록(Win+V)을 켜고, 업무 시간(08~18시)에는 업데이트 자동 재시작을 막습니다.
- 업무 최적화는 파일·메일 검색, 인쇄, 알림, 보안 기능, 기관 내부망 DNS를 바꾸지 않습니다. 이전에 꺼 둔 검색·인쇄 같은 항목은 원래대로 되돌립니다.
- **게임 최적화**는 게임 모드, 전원 계획, 백그라운드 앱, 녹화, 온라인 게임 응답 설정을 바꿉니다.

### 게임 부스트

- 게임이 켜지면 자동으로 동작합니다. 배경 프로그램의 CPU·그래픽·디스크 순위를 낮추고 일부 코어에서만 돌게 해서 게임이 쓸 자리를 비웁니다. 음성 채팅, 녹화, 소리를 내는 프로그램은 그대로 둡니다.
- 게임 중에는 검색 색인과 업데이트 내려받기를 멈추고 고성능 전원을 씁니다. 게임이 끝나면 모두 원래대로 돌려놓습니다.
- 게임마다 평균 FPS와 1% 하위 FPS를 기록합니다. **효과 측정**을 누르면 지금 하는 게임에서 부스트를 껐다 켰다 하며 FPS를 비교해 줍니다.
- 효과는 뒤에서 도는 프로그램이 많을수록 큽니다. 게임만 켜져 있는 PC에서는 차이가 거의 없습니다.

### 윈도우 최적화 50가지

- 항목마다 효과가 얼마나 큰지와 위험한 정도를 표시하고, 어떤 설정을 바꾸는지 설명합니다.
- 바꾸기 전에 원래 값을 자동으로 백업합니다. 항목별 **되돌리기**, **위험 항목 되돌리기**, **기본값 복원**으로 언제든 되돌릴 수 있습니다.
- 최적화 전에 시스템 복원 지점을 만들 수 있습니다.
- 이전 버전에서 적용한 항목 중 효과가 없거나 손해인 25가지는 원래 값으로 되돌릴 수 있습니다.

### 파일 청소·중복 파일 찾기

- 임시 파일, Windows 업데이트 캐시, 브라우저 캐시, 게임 런처·메신저 캐시 등 49가지를 정리합니다. 쿠키와 로그인 정보, 문서·사진·다운로드 파일은 지우지 않습니다.
- 내용이 완전히 같은 중복 파일을 찾아 휴지통으로 옮깁니다.

### 시스템 검사·시작 프로그램·앱 제거

- 15개 영역 67가지 항목으로 PC 상태를 점검하고, 안전한 항목은 자동으로 복구합니다. 모니터 주사율, 메모리 속도, 발열 제한처럼 게임 성능을 막는 원인도 따로 모아 보여 줍니다. 결과는 HTML 리포트로 저장할 수 있습니다.
- 시작 프로그램의 영향도를 보고 끄거나, 로그인 후 몇 초 뒤에 실행되도록 미룹니다.
- 설치된 앱과 Windows 기본 앱을 확인하고 필요 없는 앱을 제거합니다. 시스템 필수 앱은 보호됩니다.

### 예약 실행

- 정해 둔 주기마다 최적화 상태를 점검하고 파일을 청소합니다. 설정 화면에서 켭니다.

### 설치와 실행

다운로드한 ZIP의 압축을 풀고 **PrimeTune.exe**를 더블클릭합니다. 관리자 권한을 묻는 창에서 **예**를 누르세요. 다른 곳으로 옮길 때는 `_internal`을 포함한 폴더 전체를 복사하세요.

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다. 일부 최적화 항목은 재부팅한 뒤 적용됩니다.
