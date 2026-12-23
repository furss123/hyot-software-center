---
name: Saero
name_ko: 새로
tagline: 오래된 드라이버를 찾아 한 번에 업데이트하는 프로그램
tagline_en: Find outdated drivers and update them all in one click
description_en: |-
  Saero (새로, "anew") checks every device in the PC, finds newer drivers on Windows Update, the Microsoft Update Catalog and the NVIDIA and AMD websites, and installs them one after another in one click.

  Catalog searches first use the PC or board maker's ID, so you get the driver made for that exact PC before a generic one. Graphics drivers reach the catalog months after the vendors release them, so for NVIDIA and AMD graphics cards (every AMD generation, including Vega/Polaris and Ryzen integrated graphics) Saero checks the vendor's latest WHQL driver directly, takes the display driver and its components out of the package without running the vendor's installer, and installs them the same way as every other driver. It reads the package's INF files the way Windows does, so retired cards that vendors list with an empty placeholder driver are never touched.

  It follows the same rules Windows uses to rank drivers: a driver that matches the device ID more precisely wins, then the newer date, then the higher version. It never replaces a vendor driver with an older version or with another company's driver, and only installs files whose Microsoft, NVIDIA or AMD digital signature checks out. Storage controllers and firmware are listed but left unchecked.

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
  - version: 1.3.0
    date: 2026-12-23
    channel: stable
    tag: saero-v1.3.0
    notes:
      - "hyot.dev 프로그램들과 색, 단추, 글자 모양을 맞춰 화면을 새로 다듬었습니다."
      - "설정이 생겼습니다. 테마를 자동·밝게·어둡게 중에 고를 수 있습니다."
      - "설정에 업데이트 항목이 생겼습니다. 지금 버전을 보고, [업데이트 확인]을 눌러 새 버전을 바로 받을 수 있습니다. 받는 동안 진행률이 보입니다."
    notes_en:
      - "Refreshed look. Colors, buttons and text now match the other hyot.dev apps."
      - "New Settings window, where you can choose the Auto, Light or Dark theme."
      - "Settings now has an Updates section. It shows your version, and Check for updates fetches a new one right away, with download progress."
    downloads:
      - type: portable
        filename: Saero-1.3.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/saero-v1.3.0/Saero-1.3.0-win-x64.zip
        size: 44964804
        sha256: 73d46221ed4fec391b59e94e50232942a2acfbd63161ecd54c11cbb31997c0bd
        arch: x64
      - type: portable
        lang: ko
        filename: Saero_1.3.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/saero-v1.3.0/Saero_1.3.0_x64_ko.zip
        size: 44964806
        sha256: 4f5c83f48a549c93224f227f862bebaf1680aa4070354d7fd26f9eabcc3c69fb
        arch: x64
  - version: 1.2.2
    date: 2026-12-23
    channel: stable
    tag: saero-v1.2.2
    notes:
      - "Microsoft 다운로드 서버 한 곳에 연결되지 않는 인터넷에서도 같은 드라이버를 다른 Microsoft 서버에서 받습니다. 받은 파일은 SHA-256과 서명으로 확인합니다."
      - "Windows 명령을 항상 Windows 폴더의 원본으로 실행합니다. 같은 이름의 다른 파일이 대신 실행될 수 없습니다."
      - "자동 업데이트를 두 번 이어서 받지 못하면, 홈페이지에서 직접 받을 수 있게 새 버전을 알려 줍니다."
    notes_en:
      - "On networks that cannot reach one of Microsoft's download servers, the same driver is fetched from another Microsoft server. Files are checked by SHA-256 and signature."
      - "Windows commands always run from the Windows folder, so another file with the same name can never run instead."
      - "If a new version cannot be downloaded twice in a row, the app now tells you so you can get it from the website."
    downloads:
      - type: portable
        filename: Saero-1.2.2-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/saero-v1.2.2/Saero-1.2.2-win-x64.zip
        size: 44974913
        sha256: 3c98553d703f87e52ab7dff95ad6000eb90e1b65bf8221740fa02377304c5089
        arch: x64
      - type: portable
        lang: ko
        filename: Saero_1.2.2_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/saero-v1.2.2/Saero_1.2.2_x64_ko.zip
        size: 44959525
        sha256: 275c23a5ed6ee8d6d27df852d530f32bd5d89fa78e48f9a7361f0c17714da4d3
        arch: x64
  - version: 1.2.1
    date: 2026-12-18
    channel: stable
    tag: saero-v1.2.1
    notes:
      - "자동 업데이트가 받아 둔 새 버전 파일을 바꾸기 직전에 한 번 더 확인함. 받아 둔 뒤 내용이 바뀌었으면 적용하지 않음"
    notes_en:
      - "Auto-update checks the downloaded new version once more right before replacing the program. If it changed after downloading, it is not applied."
    downloads:
      - type: portable
        filename: Saero-1.2.1-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/saero-v1.2.1/Saero-1.2.1-win-x64.zip
        size: 44971609
        sha256: 6a8416200003c8c9f983879d6807ff6bf45c9e22e11a1787dc51504993c4dedd
        arch: x64
      - type: portable
        lang: ko
        filename: Saero_1.2.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/saero-v1.2.1/Saero_1.2.1_x64_ko.zip
        size: 44971611
        sha256: 9cb199fae31a3d6dfe8fb6bb0477cb000a09c5782246a6a6e82cc7d60493e998
        arch: x64
  - version: 1.2.0
    date: 2026-12-17
    channel: stable
    tag: saero-v1.2.0
    notes:
      - "AMD 그래픽 전 세대 지원: 최신 세대, RX 5000·6000, Vega·Polaris(RX 400·500, Ryzen 내장 그래픽)를 각각 맞는 AMD 꾸러미로 업데이트"
      - 드라이버가 아직 없는 NVIDIA 그래픽카드도 장치 번호로 제품 이름을 알아내 NVIDIA 사이트에서 찾음
      - 회사가 지원을 끝낸 옛 그래픽카드는 꾸러미에 '빈 드라이버'로 적혀 있어 설치하지 않도록 막음 (INF를 Windows처럼 읽음)
      - 제어판·OpenCL·Vulkan 같은 그래픽 구성 요소도 회사 설치 프로그램처럼 함께 설치
      - 꾸러미 압축 풀기가 더 빨라짐 (NVIDIA 약 1분 반)
    notes_en:
      - "Every AMD graphics generation: current, RX 5000/6000 and Vega/Polaris (RX 400/500 and Ryzen integrated graphics) each get the matching AMD package"
      - NVIDIA cards with no driver yet are identified by device ID and looked up on the NVIDIA site
      - Retired graphics cards that vendor packages list with an empty placeholder driver are never installed (INF files are read the way Windows reads them)
      - Graphics components such as the control panel, OpenCL and Vulkan are installed along with the driver, like the vendor installer does
      - Faster package extraction (about 1.5 minutes for NVIDIA)
    downloads:
      - type: portable
        filename: Saero-1.2.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/saero-v1.2.0/Saero-1.2.0-win-x64.zip
        size: 44971161
        sha256: bb7a2f92d4aabf4a0074344da40270a0ddb7853106d34b2fb6e99643779dae9d
        arch: x64
      - type: portable
        lang: ko
        filename: Saero_1.2.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/saero-v1.2.0/Saero_1.2.0_x64_ko.zip
        size: 44971163
        sha256: 7fd06a8f5166a3bbbbaff1b421f8cb5b0d1ebcf16d8a253bd4ba9198d282f806
        arch: x64
  - version: 1.1.0
    date: 2026-12-17
    channel: stable
    tag: saero-v1.1.0
    notes:
      - NVIDIA·AMD 그래픽카드는 회사 사이트의 최신 정식(WHQL) 드라이버를 직접 확인해 설치. Microsoft 카탈로그보다 몇 달 빠름 (노트북·데스크톱 구분)
      - "카탈로그에서 PC·보드 제조사 번호까지 넣어 그 PC용 드라이버를 먼저 찾음 (예: 보드 회사용 Realtek 사운드)"
      - 찾는 장치 확대. Windows 기본 드라이버로 돌아가는 사운드·네트워크·블루투스·카메라·지문·센서·카드 리더 장치도 회사 드라이버를 찾음
      - 저장 장치 컨트롤러·펌웨어는 목록에만 보이고 직접 체크해야 설치
      - Microsoft 카탈로그가 검색을 잠시 막으면 기다렸다 다시 찾고, 못 찾은 장치 수를 알려 줌. 찾은 결과는 저장해 두어 다음 검색이 빠름
      - 같은 드라이버를 장치마다 다시 설치하던 문제, 받기가 멈추면 끝없이 기다리던 문제 수정
    notes_en:
      - NVIDIA and AMD graphics cards now get the vendor's latest WHQL driver straight from the vendor site, months ahead of the Microsoft catalog (desktop and laptop told apart)
      - Catalog searches try the PC or board maker's ID first, finding drivers made for that exact PC (e.g. board-specific Realtek audio)
      - More devices checked, including audio, network, Bluetooth, camera, fingerprint, sensor and card reader devices running on Windows' built-in drivers
      - Storage controllers and firmware are listed but must be ticked by hand
      - When the Microsoft catalog throttles searches, Saero waits and retries and tells you how many devices it could not check. Results are cached so the next scan is faster
      - Fixed the same driver being installed once per device, and downloads waiting forever when they stalled
    downloads:
      - type: portable
        filename: Saero-1.1.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/saero-v1.1.0/Saero-1.1.0-win-x64.zip
        size: 44346013
        sha256: 8b8f70512a461807107d94cd511843e9217b5c76b998dbd7b611a6466a859d21
        arch: x64
      - type: portable
        lang: ko
        filename: Saero_1.1.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/saero-v1.1.0/Saero_1.1.0_x64_ko.zip
        size: 44346015
        sha256: b2ee867dd2ddebc4a8d3ae00b96dbd72eecfe7a62aca5326b4e5de33d86920fd
        arch: x64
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

새로는 PC의 장치를 확인해 **더 새 드라이버가 있는 장치만** 골라 보여 주고, `모두 업데이트` 한 번으로 차례대로 설치하는 프로그램입니다. 드라이버가 없는 장치도 찾아서 설치합니다.

### 찾는 곳

| 곳 | 내용 |
|---|---|
| Windows 업데이트 | 이 PC에 맞다고 Microsoft가 내놓은 드라이버 |
| Microsoft 업데이트 카탈로그 | Windows 업데이트가 자동으로 주지 않는 드라이버까지 장치 ID로 검색. PC·보드 제조사 번호까지 넣어 그 PC용 드라이버를 먼저 찾음 |
| NVIDIA·AMD 사이트 | 그래픽 드라이버는 카탈로그에 몇 달 늦게 올라오므로 회사 사이트의 최신 정식(WHQL) 드라이버를 직접 확인. AMD는 세대별 꾸러미 3가지(최신 세대, RX 5000·6000, Vega·Polaris와 Ryzen 내장 그래픽) 모두. 드라이버가 아직 없는 그래픽카드도 찾음 |

Intel, Realtek, NVIDIA, AMD 같은 장치 회사가 Microsoft에 올린 드라이버와, NVIDIA·AMD가 자기 사이트에 올린 정식 드라이버만 다룹니다. 출처를 알 수 없는 드라이버 모음은 쓰지 않습니다.

### 찾는 장치

그래픽, 사운드, 네트워크(유선·무선), 블루투스, 카메라, 칩셋, 저장 장치 컨트롤러, 카드 리더, 지문 인식, 센서, 터치패드 같은 PC 안의 장치와 드라이버가 없는 장치를 모두 확인합니다. Windows 기본 드라이버로 돌아가는 장치도 회사 드라이버가 있으면 찾습니다. 모니터·디스크·키보드처럼 Windows 기본 드라이버가 맞는 장치는 건너뜁니다.

### 고르는 방법

Windows가 드라이버를 고르는 순서를 그대로 따릅니다.

- 장치 ID가 더 정확히 맞는 드라이버가 먼저, 같으면 날짜, 그다음 버전
- 지금 드라이버보다 덜 맞는 드라이버는 더 새로워도 고르지 않음
- 같은 회사 드라이버는 버전이 더 높을 때만
- 장치 회사 드라이버가 깔려 있으면 같은 회사 드라이버로만 교체
- 이 Windows 버전과 64비트에 맞는 것만

### 안전하게

- 설치 전에 **복원 지점**을 만들고, 바꾸는 장치의 **지금 드라이버를 백업**합니다.
- 받은 파일은 **Microsoft 디지털 서명**을 확인한 뒤에만 설치합니다. NVIDIA·AMD 사이트 드라이버는 **NVIDIA·AMD 서명**을 확인합니다.
- 회사 설치 프로그램은 실행하지 않고, 꾸러미에서 그래픽 드라이버만 꺼내 다른 드라이버와 같은 방법으로 설치합니다. INF를 Windows처럼 읽어, 이 그래픽카드에 실제 드라이버가 설치될 때만 설치합니다. 회사가 지원을 끝낸 옛 그래픽카드는 꾸러미에 '빈 드라이버'로 적혀 있어 걸러 냅니다. 제어판·OpenCL·Vulkan 같은 구성 요소도 함께 넣습니다.
- 저장 장치 컨트롤러와 펌웨어는 잘못되면 Windows가 켜지지 않을 수 있어, 목록에만 보이고 직접 체크해야 설치합니다.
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

Microsoft에 올라오지 않은 드라이버(일부 노트북 전용 드라이버, 베타 그래픽 드라이버)는 찾지 못합니다. NVIDIA·AMD 그래픽 드라이버는 1GB쯤 받고 푸는 데 몇 분 걸립니다. Intel 그래픽은 Intel 사이트가 자동 접근을 막아 Microsoft 카탈로그의 드라이버로 업데이트합니다. AMD 회사 드라이버는 Windows 10 21H2 이상에서만 확인합니다. Microsoft 카탈로그가 검색을 잠시 막으면 일부 장치를 확인하지 못할 수 있으니, 몇 분 뒤 다시 찾아 보세요.
