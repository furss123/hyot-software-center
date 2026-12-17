---
name: Saero
name_ko: 새로
tagline: 오래된 드라이버를 찾아 한 번에 업데이트하는 프로그램
tagline_en: Find outdated drivers and update them all in one click
description_en: |-
  Saero (새로, "anew") checks every device in the PC, finds newer drivers on Windows Update and the Microsoft Update Catalog, and installs them in one click.

  It follows the same rules Windows uses to rank drivers: a driver that matches the device ID more precisely wins, then the newer date, then the higher version. It never replaces a vendor driver with an older version or with another company's driver, and only installs packages whose SHA1 and Microsoft digital signature check out.

  Before installing, it creates a restore point and backs up the current driver. If a device reports an error after the update, the previous driver is restored automatically, and any update can be rolled back later from the Roll back screen. The ZIP contains a single self-contained executable, so no .NET installation is needed. The app interface is in Korean.
category: system
platforms: [windows]
icon: ./icon.png
screenshots: [./main.png, ./running.png, ./done.png, ./devices.png, ./rollback.png, ./dark.png]
screenshot_titles: [새 드라이버 목록, 업데이트 중, 완료, 모든 장치, 되돌리기, 다크 모드]
screenshot_titles_en: [New drivers, Updating, Finished, All devices, Roll back, Dark theme]
requirements: [Windows 10·11 64비트, 관리자 권한, 인터넷 연결]
requirements_en: [Windows 10 or 11, 64-bit, Administrator rights, Internet connection]
order: 9
releases:
  - version: 1.0.2
    date: 2026-12-08
    channel: stable
    tag: saero-v1.0.2
    notes:
      - 새 버전이 나오면 뒤에서 미리 받아 두고 알려 줌. [다시 시작]을 누르면 바로 바뀌고, [나중에]를 누르면 프로그램을 닫을 때 바뀜
      - "'일주일 동안 보지 않기'를 체크하면 7일 동안 알리지 않음"
    notes_en:
      - New versions now download in the background. Click Restart to update right away, or Later to update when you close the app
      - Check "Don't show for a week" to pause update notices for 7 days
    downloads:
      - type: portable
        filename: Saero-1.0.2-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/saero-v1.0.2/Saero-1.0.2-win-x64.zip
        size: 43937667
        sha256: d0d1263f346dde433e9fd6353d70aa473fdd8eac21d64417ecd5ec59306a29b0
        arch: x64
      - type: portable
        lang: ko
        filename: Saero_1.0.2_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/saero-v1.0.2/Saero_1.0.2_x64_ko.zip
        size: 43937669
        sha256: 75c86a0e108a1bf6646ebc2735339e71a82f17a59cf8f3586384113702907c34
        arch: x64
  - version: 1.0.1
    date: 2026-11-30
    channel: stable
    tag: saero-v1.0.1
    notes:
      - 왼쪽 아래 hyot.dev를 누르면 홈페이지가 열립니다.
    notes_en:
      - Click hyot.dev in the bottom-left corner to open the homepage.
    downloads:
      - type: portable
        filename: Saero-1.0.1-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/saero-v1.0.1/Saero-1.0.1-win-x64.zip
        size: 43928795
        sha256: 75ef524eae594ed71a18b9b709b6dc13b7c9a45c3942e8fa5520a13a408f4305
        arch: x64
  - version: 1.0.0
    date: 2026-11-30
    channel: stable
    tag: saero-v1.0.0
    notes:
      - 첫 공개 버전
      - Windows 업데이트와 Microsoft 업데이트 카탈로그에서 장치에 맞는 새 드라이버를 찾아 한 번에 설치합니다.
      - 설치 전 복원 지점과 드라이버 백업, 장치 오류 시 자동 복원, 되돌리기 화면을 제공합니다.
    notes_en:
      - First public release
      - Finds newer drivers on Windows Update and the Microsoft Update Catalog and installs them in one click.
      - Restore point and driver backup before installing, automatic restore on device errors, and a Roll back screen.
    downloads:
      - type: portable
        filename: Saero-1.0.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/saero-v1.0.0/Saero-1.0.0-win-x64.zip
        size: 43926608
        sha256: d70710ec4b0ab01b9309b790ab40c2929d3027706b4c71c2cd3eea76fe20c80b
        arch: x64
---

새로는 PC의 장치를 확인해 **더 새 드라이버가 있는 장치만** 골라 보여 주고, `모두 업데이트` 한 번으로 설치하는 프로그램입니다. 드라이버가 없는 장치도 찾아서 설치합니다.

### 찾는 곳

| 곳 | 내용 |
|---|---|
| Windows 업데이트 | 이 PC에 맞다고 Microsoft가 내놓은 드라이버 |
| Microsoft 업데이트 카탈로그 | Windows 업데이트가 자동으로 주지 않는 드라이버까지 장치 ID로 검색 |

Intel, Realtek, NVIDIA, AMD 같은 장치 회사가 Microsoft에 올린 드라이버만 다룹니다. 출처를 알 수 없는 드라이버 모음은 쓰지 않습니다.

### 고르는 방법

Windows가 드라이버를 고르는 순서를 그대로 따릅니다.

- 장치 ID가 더 정확히 맞는 드라이버가 먼저, 같으면 날짜, 그다음 버전
- 지금 드라이버보다 덜 맞는 드라이버는 더 새로워도 고르지 않음
- 같은 회사 드라이버는 버전이 더 높을 때만
- 장치 회사 드라이버가 깔려 있으면 같은 회사 드라이버로만 교체
- 이 Windows 버전과 64비트에 맞는 것만

### 안전하게

- 설치 전에 **복원 지점**을 만들고, 바꾸는 장치의 **지금 드라이버를 백업**합니다.
- 받은 파일은 **Microsoft 디지털 서명**을 확인한 뒤에만 설치합니다.
- 설치 후 장치에 오류가 생기면 **백업한 드라이버로 자동 복원**합니다.
- `되돌리기` 화면에서 업데이트한 드라이버를 이전 버전으로 되돌릴 수 있습니다.
- 그래픽 드라이버는 화면이 잠깐 꺼지므로 마지막에 설치합니다.
- 처리한 내용은 `%LOCALAPPDATA%\Saero\기록` 폴더에 남습니다.

### 설치와 실행

1. 다운로드한 ZIP의 압축을 풀고 **Saero.exe**를 실행합니다. 따로 설치할 것은 없습니다.
2. 관리자 권한을 묻는 창에서 **예**를 누릅니다. 거절하면 찾기만 하고, `관리자 권한으로 다시 열기`로 설치할 수 있습니다.
3. 목록을 확인하고 `모두 업데이트`를 누릅니다. 빼고 싶은 드라이버는 체크를 풉니다.
4. 끝나면 필요한 경우 `다시 시작`을 누릅니다.

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다. 백신이 실행을 막으면 예외로 등록한 뒤 다시 실행합니다.

Microsoft에 올라오지 않은 드라이버(일부 노트북 전용 드라이버, 베타 그래픽 드라이버)는 찾지 못합니다. NVIDIA·AMD 그래픽 드라이버는 회사 사이트보다 조금 늦게 올라옵니다.
