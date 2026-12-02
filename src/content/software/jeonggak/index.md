---
name: Jeonggak
name_ko: 정각
tagline: 한국 표준시를 초 단위로 크게 띄우는 시험장 시계
tagline_en: A full-screen exam-room clock showing Korea Standard Time to the second
description_en: |-
  Jeonggak (정각) shows Korea Standard Time to the second in large digits for exam rooms and classrooms. It sets itself by NICT's standard time servers, shows how far the PC clock is off, and keeps the screen awake while it runs.

  Go full screen with F11 or a double-click; the toolbar and the mouse pointer stay hidden until you move the mouse. Size the clock from 10% up to filling the screen, show the date, use AM/PM or 24-hour time, hide the seconds, choose a light or dark look and keep the window on top.

  If the network drops, it keeps going on the PC clock and says so, then resets to standard time as soon as it is back. The same clock runs in the browser without installing. The app interface is in Korean.
category: classroom
platforms: [windows, web]
web: clock
icon: ./icon.png
screenshots: [./main.png, ./fullscreen.png, ./settings.png]
screenshot_titles: [기본 화면, 전체 화면, 설정]
screenshot_titles_en: [Main window, Full screen, Settings]
requirements: [Windows 10·11 64비트]
requirements_en: [Windows 10 or 11, 64-bit]
order: 3.5
releases:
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

시험장과 교실 화면에 한국 표준시를 초 단위로 크게 띄웁니다. 켜면 NICT 표준시 서버에 시각을 맞추고, 이 PC 시계가 몇 초 빠르거나 느린지 설정에서 보여 줍니다. [웹 버전](/ko/clock/)과 같은 시계를 설치해서 씁니다.

### 시험 중에

- 전체 화면(F11 또는 두 번 클릭)에서는 아래 막대와 마우스 커서가 숨습니다. 마우스를 움직이면 잠깐 보입니다.
- 켜 두는 동안 모니터 절전으로 화면이 꺼지지 않게 막습니다.
- 인터넷이 끊기면 PC 시간으로 계속 가고 아래 막대에 그렇게 표시합니다. 다시 연결되면 바로 표준시에 맞춥니다.
- 절전에서 깨어나거나 PC 시각이 바뀌면 곧바로 다시 맞춥니다.

### 크기와 설정

- 크기는 10%부터 화면에 꽉 차는 크기까지. 아래 − + 단추, Ctrl+휠, 설정의 막대로 바꿉니다.
- 초 표시, 오전·오후 또는 24시간, 날짜 표시, 밝게·어둡게
- 항상 위에 표시, 시작할 때 전체 화면

| 키 | 동작 |
|---|---|
| F11, 두 번 클릭 | 전체 화면 |
| Esc | 전체 화면 닫기 |
| Ctrl + / Ctrl − | 크게 / 작게 |
| Ctrl 0 | 100%로 |
| Ctrl , | 설정 |

### 설치

1. 설치 파일은 관리자 권한 없이 설치됩니다.
2. 포터블은 압축을 풀고 `Jeonggak.exe`를 실행합니다.
3. WebView2 런타임이 필요합니다. Windows 11과 대부분의 Windows 10에 들어 있습니다.

설정은 이 PC에만 저장합니다. 데이터 위치: `%LOCALAPPDATA%\dev.hyot.jeonggak\`

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다.
