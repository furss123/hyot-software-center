---
name: Jeonggak
name_ko: 정각
tagline: 표준시 시계와 시험 교시·남은 시간을 크게 띄우는 시험장 시계
tagline_en: A full-screen exam-room clock with Korea Standard Time, the current period and time left
description_en: |-
  Jeonggak (정각) has two screens for exam rooms and classrooms. Clock shows Korea Standard Time to the second in large digits. Exam puts the current period, subject and exam time next to the clock, with a countdown to the end. Switch between them from the toolbar.

  It sets itself by the NTP servers of KRISS, the institute that keeps Korea's national time standard, to within a few milliseconds; where UDP is blocked it falls back to NICT over HTTPS. If the network drops, it keeps going on the PC clock and says so. The screen stays awake while it runs.

  For exams, fill in the yellow cells of an Excel template, paste a table copied from Excel or type the timetable in. During breaks it counts down to the next period, the last minutes turn red, and after the last exam of the day it shows the next exam day's timetable. The clock also runs in the browser without installing. The app interface is in Korean.
category: classroom
platforms: [windows, web]
web: clock
icon: ./icon.png
screenshots: [./main.png, ./exam.png, ./exam-warn.png, ./exam-tomorrow.png, ./timetable.png, ./fullscreen.png, ./settings.png]
screenshot_titles: [시계, 시험 중, 끝나기 전 빨간색, 시험 끝 · 내일 시간표, 시간표 넣기, 시계 전체 화면, 설정]
screenshot_titles_en: [Clock, During an exam, Last minutes in red, After the exams · tomorrow's timetable, Entering the timetable, Clock in full screen, Settings]
requirements: [Windows 10·11 64비트]
requirements_en: [Windows 10 or 11, 64-bit]
order: 3.5
releases:
  - version: 1.3.2
    date: 2026-12-31
    channel: stable
    tag: jeonggak-v1.3.2
    notes:
      - "과목 이름처럼 칸에 적은 글이 이 PC의 자동 완성 기록에 따로 남던 것을 고쳤습니다. 전에 쌓인 기록은 새 버전을 처음 켤 때 지웁니다."
      - "예전 '학교 시험용 시계'가 남긴 자동 완성 기록도 함께 지웁니다. 시간표와 설정은 그대로입니다."
    notes_en:
      - "Text you typed, such as subject names, was also being kept in an autofill record on this PC. It no longer is, and the old record is deleted the first time you open this version."
      - "The autofill record left by the older School Exam Clock is deleted too. Your timetable and settings stay as they are."
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Jeonggak_1.3.2_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.3.2/Jeonggak_1.3.2_x64-setup.exe
        size: 5570253
        sha256: 29be62fb4f84424feb130f7d0e70d9add6ceb7bedf4cdb4bea8820b324405259
        arch: x64
      - type: portable
        filename: Jeonggak_1.3.2_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.3.2/Jeonggak_1.3.2_x64.zip
        size: 4066234
        sha256: a8de0946310a0d137db6e45b937816066b19935152c387ea324829ad934ca48c
        arch: x64
      - type: portable
        lang: ko
        filename: Jeonggak_1.3.2_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.3.2/Jeonggak_1.3.2_x64_ko.zip
        size: 4066230
        sha256: cda509a3ee28a52d842a41bd7558db0e9fca4bd591056699fa45a6812c262af0
        arch: x64
  - version: 1.3.1
    date: 2026-12-24
    channel: stable
    tag: jeonggak-v1.3.1
    notes:
      - "화면 아래 가운데에 [시계 | 시험 모드] 단추를 두어, 시험 화면을 바로 찾을 수 있게 했습니다."
      - "최대화한 상태에서 화면을 바꾸면 최대화가 풀리고 창이 옮겨지던 문제를 고쳤습니다. 최대화한 채 닫았다 켜도 그대로 열립니다."
    notes_en:
      - "A clear Clock | Exam mode switch now sits at the bottom center, so the exam screen is easy to find."
      - "Fixed the window leaving its maximized state and moving when you switched screens. It also stays maximized after closing and reopening."
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Jeonggak_1.3.1_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.3.1/Jeonggak_1.3.1_x64-setup.exe
        size: 5568946
        sha256: 499b859edeba859c8228c3da6bd6ab8ab55cc9822702c07c16b5ae0d7f58acc1
        arch: x64
      - type: portable
        filename: Jeonggak_1.3.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.3.1/Jeonggak_1.3.1_x64.zip
        size: 4065634
        sha256: 0d988b2ffc7e6abb4c8d98a8ded9f17202e003ddab3a132b5135f7cc65cd4b47
        arch: x64
      - type: portable
        lang: ko
        filename: Jeonggak_1.3.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.3.1/Jeonggak_1.3.1_x64_ko.zip
        size: 4065630
        sha256: e207a845ed5522817f6a7df2b944da1221952fea24cee1b091c8b238ae35e856
        arch: x64
  - version: 1.3.0
    date: 2026-12-23
    channel: stable
    tag: jeonggak-v1.3.0
    notes:
      - "hyot.dev 프로그램들과 색, 단추, 글자 모양을 맞춰 화면을 새로 다듬었습니다."
      - "설정에 업데이트 항목이 생겼습니다. 지금 버전을 보고, [업데이트 확인]을 눌러 새 버전을 바로 받을 수 있습니다. 받는 동안 진행률이 보입니다."
    notes_en:
      - "Refreshed look. Colors, buttons and text now match the other hyot.dev apps."
      - "Settings now has an Updates section. It shows your version, and Check for updates fetches a new one right away, with download progress."
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Jeonggak_1.3.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.3.0/Jeonggak_1.3.0_x64-setup.exe
        size: 5568550
        sha256: 27e48aea9974bf46e98c7f4dc463aea848b315cb91560580a2efcf0eb13cb715
        arch: x64
      - type: portable
        filename: Jeonggak_1.3.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.3.0/Jeonggak_1.3.0_x64.zip
        size: 4065370
        sha256: a58c0188c0eae7d8ba99af5f715b69f32c3f87a2254064e03c6ef4049ede5536
        arch: x64
      - type: portable
        lang: ko
        filename: Jeonggak_1.3.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.3.0/Jeonggak_1.3.0_x64_ko.zip
        size: 4065366
        sha256: abaea247b46f8be2afad9cce85c72a0b00bba030088777e561925dae4ab1940f
        arch: x64
  - version: 1.2.0
    date: 2026-12-23
    channel: stable
    tag: jeonggak-v1.2.0
    notes:
      - "학교 시험용 시계를 정각에 합침. 아래 막대의 '시계 | 시험'(Ctrl+1, Ctrl+2)으로 화면을 바꿈"
      - "쓰던 학교 시험용 시계는 자동 업데이트로 정각이 되고, 넣어 둔 시간표와 설정을 이어받아 시험 화면으로 열림"
      - "마지막에 쓰던 화면으로 열림. 화면을 바꿔도 전체 화면과 맞춰 둔 표준시는 그대로 이어짐"
      - "프로그램을 켜 둔 채 PC를 꺼도, 받아 둔 새 버전을 다음에 켤 때 먼저 바꾸고 엶"
    notes_en:
      - "School Exam Clock is now part of Jeonggak. Switch between Clock and Exam from the toolbar (Ctrl+1, Ctrl+2)"
      - "Existing copies of School Exam Clock update into Jeonggak, keep the timetable and settings, and open on the exam screen"
      - "Opens on the screen you used last. Full screen and the synchronized time carry over when you switch"
      - "If you shut down the PC with the app still open, the downloaded update is applied the next time it starts"
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Jeonggak_1.2.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.2.0/Jeonggak_1.2.0_x64-setup.exe
        size: 5567662
        sha256: 50ebcf7f78dfc64325b006b06074240b98e51a01645589a3c15e2910ba972952
        arch: x64
      - type: portable
        filename: Jeonggak_1.2.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.2.0/Jeonggak_1.2.0_x64.zip
        size: 4061566
        sha256: b9168117f7672d5c8270c6f0603f5b0f8de2892c9e7bb58339c17c781becba70
        arch: x64
      - type: portable
        lang: ko
        filename: Jeonggak_1.2.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.2.0/Jeonggak_1.2.0_x64_ko.zip
        size: 4061562
        sha256: 55aea0c462a10f768089159844ef59ea6e6b3c874dd70fc4930b315be211af22
        arch: x64
  - version: 1.1.2
    date: 2026-12-08
    channel: stable
    tag: jeonggak-v1.1.2
    notes:
      - 새 버전이 나오면 뒤에서 미리 받아 두고 알려 줌. [다시 시작]을 누르면 바로 바뀌고, [나중에]를 누르면 프로그램을 닫을 때 바뀜
      - "'일주일 동안 보지 않기'를 체크하면 7일 동안 알리지 않음"
      - 시험 화면에는 띄우지 않고 설정 창에서만 알림
    notes_en:
      - New versions now download in the background. Click Restart to update right away, or Later to update when you close the app
      - Check "Don't show for a week" to pause update notices for 7 days
      - Update notices appear only in Settings, never on the clock screen
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Jeonggak_1.1.2_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.1.2/Jeonggak_1.1.2_x64-setup.exe
        size: 5383321
        sha256: 27aaa8658aae686c4d5495f950574c135a12c73d5c2182f8adfd745dbf7781c0
        arch: x64
      - type: portable
        filename: Jeonggak_1.1.2_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.1.2/Jeonggak_1.1.2_x64.zip
        size: 3819513
        sha256: ef249957a8c0f2a9998d9eb48dadd0d525118164ba299607b1aa838d8396748b
        arch: x64
      - type: portable
        lang: ko
        filename: Jeonggak_1.1.2_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.1.2/Jeonggak_1.1.2_x64_ko.zip
        size: 3824794
        sha256: f1522fd34edc9ae85fc0ffcd200fa8b48e13ce04ec7570b14eb621f89ad6269f
        arch: x64
  - version: 1.1.1
    date: 2026-12-02
    channel: stable
    tag: jeonggak-v1.1.1
    notes:
      - 새 아이콘
    notes_en:
      - New icon
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Jeonggak_1.1.1_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.1.1/Jeonggak_1.1.1_x64-setup.exe
        size: 5362709
        sha256: fd1e38a5cb95a974d65f04d65111e46466b027e0a0c1ed1ea85baf6f02f6e95d
        arch: x64
      - type: portable
        filename: Jeonggak_1.1.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.1.1/Jeonggak_1.1.1_x64.zip
        size: 3799444
        sha256: b8840e1f4c1c30263f19755a6c13197b971ae130c5c967fa369f5fded324b63d
        arch: x64
  - version: 1.1.0
    date: 2026-12-02
    channel: stable
    tag: jeonggak-v1.1.0
    notes:
      - 기준 시각을 한국표준과학연구원(KRISS) 표준시로 바꾸고 1분마다 맞춤 (UDP가 막힌 곳은 NICT)
      - 기본 시간 형식을 24시간으로
      - 날짜 글자를 2배로
      - 상태 글자를 더 잘 보이게, 설정의 '화면'을 '테마'로
      - 화면 쪽에 문제가 생겨도 창이 늘 뜨고 닫히게
    notes_en:
      - Time now comes from KRISS, Korea's national time standard, every minute (NICT where UDP is blocked)
      - 24-hour time by default
      - The date is twice as large
      - Easier-to-read status text
      - The window always opens and closes, even if the page inside has a problem
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Jeonggak_1.1.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.1.0/Jeonggak_1.1.0_x64-setup.exe
        size: 5396609
        sha256: 9562975aac0150e5faa0e5206ac37f276f22a948d74e3da99b191b958e823ae5
        arch: x64
      - type: portable
        filename: Jeonggak_1.1.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.1.0/Jeonggak_1.1.0_x64.zip
        size: 3816043
        sha256: 4e0523a8c9c09b013a5f85824a4096e4b5e456c9319c1051de7cf0e01981d9fb
        arch: x64
  - version: 1.0.0
    date: 2026-12-02
    channel: stable
    tag: jeonggak-v1.0.0
    notes:
      - 첫 버전
      - 한국 표준시(NICT)에 맞춘 초 단위 시계, 날짜와 오전·오후 표시
      - 크기 10%부터 화면에 꽉 차는 크기까지
      - 전체 화면, 화면 꺼짐 막기, 항상 위에 표시
    notes_en:
      - First release
      - Korea Standard Time (NICT) to the second, with the date and AM/PM
      - Size from 10% up to filling the screen
      - Full screen, keeps the screen awake, always on top
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Jeonggak_1.0.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.0.0/Jeonggak_1.0.0_x64-setup.exe
        size: 5387221
        sha256: fb90752f2cb540ec7262f5d766268a7768b1d9c3f72e734053cf84ffb10a3d96
        arch: x64
      - type: portable
        filename: Jeonggak_1.0.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.0.0/Jeonggak_1.0.0_x64.zip
        size: 3802710
        sha256: e64881cf99cd85163040117393934b9c8e2fc6ebd4ad0e46fba3ffa3721eb564
        arch: x64
---

시험장과 교실 화면에 쓰는 시계입니다. 화면은 두 가지이고, 아래 막대 가운데의 **시계 | 시험 모드**로 바꿉니다.

- **시계**: 날짜와 한국 표준시를 초 단위로 크게 띄웁니다. 설치 없이 쓰는 [웹 버전](/ko/clock/)도 있습니다.
- **시험**: 왼쪽에는 날짜와 표준시, 오른쪽에는 지금 교시·과목·시험 시각과 종료까지 남은 시간을 띄웁니다.

대한민국 표준시를 만드는 한국표준과학연구원(KRISS)의 시간 서버에 맞추고(오차 몇 ms), 이 PC 시계가 얼마나 빠르거나 느린지 설정에서 보여 줍니다. 학교·기관 망에서 KRISS 서버(UDP)가 막혀 있으면 NICT 표준시(HTTPS)로 맞춥니다.

### 시험 중에

- 시험 화면은 시험 중에 '종료까지', 쉬는 시간에는 다음 교시 '시작까지' 남은 시간을 보여 줍니다.
- 끝나기 몇 분 전부터 남은 시간이 빨간색으로 바뀝니다(끔·3분·5분·10분).
- 그날 시험이 끝나면 다음 시험 날의 시간표를 보여 줍니다.
- 전체 화면(F11 또는 두 번 클릭)에서는 아래 막대와 마우스 커서가 숨습니다. 마우스를 움직이면 잠깐 보입니다.
- 켜 두는 동안 모니터 절전으로 화면이 꺼지지 않게 막습니다.
- 인터넷이 끊기면 PC 시간으로 계속 가고 아래 막대에 그렇게 표시합니다. 다시 연결되면 바로 표준시에 맞춥니다.

### 시간표 넣기

1. 시험 화면 아래 막대의 **시간표** → **양식 받기**를 누르면 엑셀 양식이 열립니다.
2. 노란 칸만 채웁니다. 맨 윗줄에 날짜(`12/7`), 그 아래에 과목. 시험이 없는 칸은 비워 둡니다.
3. 저장(Ctrl+S)하고 프로그램으로 돌아와 **이 파일 불러오기**를 누릅니다.

엑셀에서 시간표 표를 복사해 붙여 넣거나, 엑셀 파일을 창에 끌어 놓아도 됩니다. 학교에서 쓰는 고사 시간표처럼 '1교시(08:40~09:30)'로 적힌 표도 읽습니다. 시간표 창에서 바로 적거나 고칠 수도 있습니다.

### 크기와 설정

- 시계 크기는 10%부터 화면에 꽉 차는 크기까지. 아래 − + 단추, Ctrl+휠, 설정의 막대로 바꿉니다.
- 초 표시, 24시간 또는 오전·오후, 날짜 표시, 밝게·어둡게
- 항상 위에 표시, 시작할 때 전체 화면

| 키 | 동작 |
|---|---|
| Ctrl 1 / Ctrl 2 | 시계 / 시험 |
| F11, 두 번 클릭 | 전체 화면 |
| Esc | 전체 화면 닫기 |
| Ctrl E | 시간표 (시험) |
| Ctrl + / Ctrl − / Ctrl 0 | 크게 / 작게 / 100%로 (시계) |
| Ctrl , | 설정 |

### 학교 시험용 시계를 쓰던 경우

학교 시험용 시계는 정각에 합쳐졌습니다. 쓰던 프로그램은 자동 업데이트로 바뀌고, 넣어 둔 시간표와 설정을 이어받아 시험 화면으로 열립니다. 정각을 새로 받아도 같은 PC에 있는 시간표를 가져옵니다.

### 설치와 실행

1. 다운로드한 ZIP의 압축을 풀고 **정각.exe**를 실행합니다. 따로 설치할 것은 없습니다.
2. WebView2 런타임이 필요합니다. Windows 11과 대부분의 Windows 10에 들어 있습니다.

시간표와 설정은 이 PC에만 저장합니다. 데이터 위치: `%LOCALAPPDATA%\dev.hyot.jeonggak\`

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다.
