---
name: School Exam Clock
name_ko: 학교 시험용 시계
tagline: 표준시 시계 옆에 지금 교시·과목과 남은 시간을 크게 띄우는 시험용 시계
tagline_en: An exam clock that shows the current period, subject and time left next to Korea Standard Time
description_en: |-
  School Exam Clock puts two large panels on the classroom screen: the date and Korea Standard Time on the left, and on the right the current period, subject and exam time with a countdown to the end. During breaks it counts down to the next period, the last minutes turn red, and after the last exam of the day it shows the next exam day's full timetable.

  Enter the timetable by filling in the yellow cells of an Excel template (dates across the top, subjects below), by pasting a table copied from Excel, or by typing it in. The clock sets itself by the KRISS time servers every 30 seconds (NICT over HTTPS where UDP is blocked), keeps the screen awake and starts in full screen. The app interface is in Korean.
category: classroom
platforms: [windows]
icon: ./icon.png
screenshots: [./main.png, ./warn.png, ./tomorrow.png, ./timetable.png, ./settings.png]
screenshot_titles: [시험 중, 끝나기 전 빨간색, 시험 끝 · 내일 시간표, 시간표 넣기, 설정]
screenshot_titles_en: [During an exam, Last minutes in red, After the exams · tomorrow's timetable, Entering the timetable, Settings]
requirements: [Windows 10·11 64비트]
requirements_en: [Windows 10 or 11, 64-bit]
order: 3.6
releases:
  - version: 1.0.2
    date: 2026-12-08
    channel: stable
    tag: school-exam-clock-v1.0.2
    notes:
      - 새 버전이 나오면 뒤에서 미리 받아 두고 알려 줌. [다시 시작]을 누르면 바로 바뀌고, [나중에]를 누르면 프로그램을 닫을 때 바뀜
      - "'일주일 동안 보지 않기'를 체크하면 7일 동안 알리지 않음"
      - 시험 화면에는 띄우지 않고 설정 창에서만 알림
    notes_en:
      - New versions now download in the background. Click Restart to update right away, or Later to update when you close the app
      - Check "Don't show for a week" to pause update notices for 7 days
      - Update notices appear only in Settings, never on the exam screen
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: SchoolExamClock_1.0.2_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/school-exam-clock-v1.0.2/SchoolExamClock_1.0.2_x64-setup.exe
        size: 5455194
        sha256: 0ecc64d52768696872784adfc8af416fa649595921697ea5446b6edc2f4e0b0e
        arch: x64
      - type: portable
        filename: SchoolExamClock_1.0.2_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/school-exam-clock-v1.0.2/SchoolExamClock_1.0.2_x64.zip
        size: 3914819
        sha256: 6469374efad3c1592406c16afde007d094fb0695424cf63cb1d5ce637cba1de4
        arch: x64
      - type: portable
        lang: ko
        filename: SchoolExamClock_1.0.2_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/school-exam-clock-v1.0.2/SchoolExamClock_1.0.2_x64_ko.zip
        size: 3921321
        sha256: 268dc7dece4b8b9fe7e613a2505e39be8f21107eb62f60e98325ea8938d7b9d5
        arch: x64
  - version: 1.0.1
    date: 2026-12-03
    channel: stable
    tag: school-exam-clock-v1.0.1
    notes:
      - 다음 시험 시간표에서 긴 과목 이름이 잘리지 않게
    notes_en:
      - Long subject names in the next exam day's timetable are no longer cut off
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: SchoolExamClock_1.0.1_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/school-exam-clock-v1.0.1/SchoolExamClock_1.0.1_x64-setup.exe
        size: 5435686
        sha256: 8a7a287d7daddf7e09425d438d57a29f9ad09e138cba19161ef3f3ba4df435bd
        arch: x64
      - type: portable
        filename: SchoolExamClock_1.0.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/school-exam-clock-v1.0.1/SchoolExamClock_1.0.1_x64.zip
        size: 3897188
        sha256: c93c54cf9495f6a21e190a1387b6cc0b57d787da8ad7e3082dfe670813bccfde
        arch: x64
  - version: 1.0.0
    date: 2026-12-03
    channel: stable
    tag: school-exam-clock-v1.0.0
    notes:
      - 첫 버전
      - 표준시 시계 옆에 지금 교시·과목·시각과 종료까지 남은 시간
      - 엑셀 양식 · 붙여 넣기로 시험 시간표 넣기
      - 시험이 끝나면 다음 시험 날 시간표
    notes_en:
      - First release
      - Current period, subject, exam time and the time left, next to Korea Standard Time
      - Enter the timetable with an Excel template or by pasting a table
      - After the day's exams, the next exam day's timetable
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: SchoolExamClock_1.0.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/school-exam-clock-v1.0.0/SchoolExamClock_1.0.0_x64-setup.exe
        size: 5435866
        sha256: 0cecb618942518b8f18da3b13f55383178d5018fb1c42dd102f39e2ca1c3ed3e
        arch: x64
      - type: portable
        filename: SchoolExamClock_1.0.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/school-exam-clock-v1.0.0/SchoolExamClock_1.0.0_x64.zip
        size: 3896894
        sha256: f28ec4133c8bffe1d946059811a4cfca6d5730161131e2ed1e15fcc9aa6fde97
        arch: x64
---

시험 보는 교실 화면에 두 칸을 크게 띄웁니다. 왼쪽은 날짜와 한국 표준시, 오른쪽은 지금 교시·과목·시험 시각과 종료까지 남은 시간입니다. 시계는 한국표준과학연구원(KRISS) 시간 서버에 30초마다 맞춥니다. 학교·기관 망에서 KRISS 서버(UDP)가 막혀 있으면 NICT 표준시(HTTPS)로 맞춥니다.

### 시험 중에

- 시험 중에는 '종료까지', 쉬는 시간에는 다음 교시 '시작까지' 남은 시간이 나옵니다.
- 끝나기 몇 분 전부터 남은 시간이 빨간색으로 바뀝니다(끔·3분·5분·10분).
- 그날 시험이 끝나면 다음 시험 날의 1교시부터 마지막 교시까지 시간표를 보여 줍니다.
- 시작할 때 전체 화면으로 열립니다. 아래 막대와 마우스 커서는 마우스를 움직일 때만 보입니다.
- 켜 두는 동안 화면이 꺼지지 않게 막고, 인터넷이 끊기면 PC 시간으로 계속 갑니다.

### 시간표 넣기

1. 아래 막대의 **시간표** → **양식 받기**를 누르면 엑셀 양식이 열립니다.
2. 노란 칸만 채웁니다. 맨 윗줄에 날짜(`12/7`), 그 아래에 과목. 시험이 없는 칸은 비워 둡니다.
3. 저장(Ctrl+S)하고 프로그램으로 돌아와 **이 파일 불러오기**를 누릅니다.

엑셀에서 시간표 표를 복사해 붙여 넣거나, 엑셀 파일을 창에 끌어 놓아도 됩니다. 학교에서 쓰는 고사 시간표처럼 '1교시(08:40~09:30)'로 적힌 표도 읽습니다. 시간표 창에서 바로 적거나 고칠 수도 있습니다.

| 키 | 동작 |
|---|---|
| F11, 두 번 클릭 | 전체 화면 |
| Esc | 전체 화면 닫기 |
| Ctrl E | 시간표 |
| Ctrl , | 설정 |

### 설치와 실행

1. 다운로드한 ZIP의 압축을 풀고 **SchoolExamClock.exe**를 실행합니다. 따로 설치할 것은 없습니다.
2. WebView2 런타임이 필요합니다. Windows 11과 대부분의 Windows 10에 들어 있습니다.

시간표와 설정은 이 PC에만 저장합니다. 데이터 위치: `%LOCALAPPDATA%\dev.hyot.schoolexamclock\`

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다.
