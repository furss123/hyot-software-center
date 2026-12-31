---
name: Virtual Monitor
name_ko: 가상 모니터
tagline: 모니터가 없어도 화면이 있는 것처럼, 원격 접속용 화면과 보조 화면 만들기
tagline_en: Add a virtual display for remote access without a monitor, or as an extra screen
description_en: |-
  Virtual Monitor adds a display to Windows without any hardware. Use it to reach a PC remotely while its monitor is off or unplugged, or to get one more screen to share, record or stream to a tablet.

  Auto mode keeps the virtual monitor on standby and brings it up only when no real monitor is on. Always on adds it as an extra monitor, and Off disables it. The first screen draws your current monitor layout, so you can see at a glance which displays are on.

  Pick from common sizes for FHD, QHD, 4K, ultrawide, iPad and MacBook, or type your own. Refresh rates go up to 240 Hz, with up to four virtual monitors. Save the combinations you use as profiles and switch from the tray icon. You can also turn off the real monitors and keep only the virtual one; if nobody confirms within 15 seconds, the real monitors come back. Windows stranded on the virtual monitor can be brought back with one click.

  The driver is the signed release of the open-source Virtual Display Driver (MIT License). Installing it, turning it on or off and removing it need administrator rights. The ZIP contains a single self-contained executable, so no .NET installation is needed. The interface is available in Korean and English.
category: system
platforms: [windows]
icon: ./icon.png
screenshots: [./main.png, ./auto.png, ./screen.png, ./general.png, ./advanced.png, ./dark.png]
screenshot_titles: [항상 켜기, 자동 모드, 화면 설정, 일반 설정, 고급 설정, 어두운 테마]
screenshot_titles_en: [Always on, Auto mode, Display settings, General settings, Advanced settings, Dark theme]
requirements: [Windows 10 2004 이상 또는 Windows 11 64비트, 드라이버를 설치할 때 관리자 권한]
requirements_en: ['Windows 10 version 2004 or later, or Windows 11, 64-bit', Administrator rights to install the driver]
order: 10.5
releases:
  - version: 1.3.0
    date: 2026-12-31
    channel: stable
    tag: virtual-monitor-v1.3.0
    notes:
      - "처음 공개합니다."
      - "켜진 모니터가 없을 때만 나타나는 자동 모드와 항상 켜기, 끄기를 고를 수 있습니다."
      - "화면 크기, 주사율, 개수를 바꾸고 프로필로 저장할 수 있습니다."
      - "새 버전이 나오면 자동으로 받아 둡니다."
    notes_en:
      - "First public release."
      - "Choose Auto, which appears only when no monitor is on, Always on, or Off."
      - "Change the resolution, refresh rate and number of monitors, and save them as profiles."
      - "New versions are downloaded automatically."
    downloads:
      - type: portable
        filename: VirtualMonitor-1.3.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/virtual-monitor-v1.3.0/VirtualMonitor-1.3.0-win-x64.zip
        size: 70022225
        sha256: 3d90b41eab759aeb4bd7def6b596ac0e4bfbef8c85adb5d9122a7c711738220e
        arch: x64
      - type: portable
        lang: ko
        filename: VirtualMonitor_1.3.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/virtual-monitor-v1.3.0/VirtualMonitor_1.3.0_x64_ko.zip
        size: 70022229
        sha256: 05c0e2aa74c9fb469d47eb7b41bed285462b9aa00740545f30011496d6cf6dc4
        arch: x64
---

가상 모니터는 **모니터가 없어도 화면이 하나 있는 것처럼** 만들어 주는 프로그램입니다. 모니터를 끄거나 뽑아 둔 PC에 원격으로 접속할 때, 또는 화면이 하나 더 필요할 때 씁니다.

### 세 가지 모드

| 모드 | 동작 |
|---|---|
| 자동 | 켜진 모니터가 하나도 없을 때만 가상 모니터가 나타납니다 |
| 항상 켜기 | 모니터가 하나 더 있는 것처럼 씁니다 |
| 끄기 | 가상 모니터를 쓰지 않습니다 |

첫 화면에는 지금 모니터 배치가 그림으로 나옵니다. 파랗게 채워진 칸이 켜진 가상 모니터이고, 점선 칸은 대기 중인 가상 모니터입니다.

### 할 수 있는 일

- **화면 크기 고르기**: FHD, QHD, 4K, 울트라와이드, iPad, MacBook에 맞는 크기를 고르거나 직접 입력합니다. 주사율은 240Hz, 가상 모니터는 네 개까지 됩니다.
- **프로필**: 자주 쓰는 크기를 이름 붙여 저장하고 트레이 아이콘에서 바로 바꿉니다.
- **실제 모니터 끄기**: 원격으로 쓰는 동안 실제 모니터에는 화면이 보이지 않게 합니다. 15초 안에 `유지`를 누르지 않으면 원래대로 돌아옵니다.
- **창 되찾기**: 가상 모니터에 열려 있어 보이지 않는 창을 실제 모니터로 옮깁니다.
- **PC 절전 막기**: 전원에 연결된 동안 PC가 잠들어 원격이 끊기지 않게 합니다.

### 설치와 실행

1. 다운로드한 ZIP의 압축을 풀고 **가상 모니터.exe**(영문판은 `VirtualMonitor.exe`)를 실행합니다.
2. `설치하기`를 누르고 관리자 권한을 묻는 창에서 **예**를 누릅니다. Windows가 게시자 `SignPath Foundation`의 드라이버를 설치할지 물으면 **설치**를 누릅니다.
3. 모드를 고릅니다. PC를 켤 때마다 쓰려면 설정의 일반에서 `Windows 시작 시 자동 실행`을 켭니다.

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다. 창을 닫아도 트레이에서 계속 실행됩니다.

### 알아 둘 점

- 자동 모드인데 원격 화면이 나오지 않으면 `항상 켜기`로 바꿔 보세요. 전원을 꺼도 Windows에는 연결된 것으로 보이는 모니터가 있습니다.
- 켜져 있는 화면이 가상 모니터뿐일 때 끄거나 드라이버를 제거하면 원격으로 다시 접속하지 못할 수 있습니다. 이때는 먼저 물어봅니다.
- 그만 쓸 때는 설정의 고급에서 드라이버를 **제거**한 뒤 프로그램 파일을 지웁니다.
- 드라이버는 오픈소스 [Virtual Display Driver](https://github.com/VirtualDrivers/Virtual-Display-Driver)(MIT 라이선스)의 서명된 배포본을 그대로 씁니다.
