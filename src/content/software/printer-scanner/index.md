---
name: Printer Auto Connect
name_ko: 프린터 자동 연결
tagline: 학교·회사 프린터를 찾아 드라이버 설치부터 연결까지 알아서 해 주는 도구
tagline_en: Finds school or office network printers, installs the right driver and connects them for you, neatly
description_en: |-
  Printer Auto Connect handles the chore of connecting school or office printers: installing printer drivers and adding the network printers, one by one.

  It finds printers and multifunction copiers on the same network and shows each one as a card with its model and IP address. "Connect printing" finds a matching driver (one already on the PC, Microsoft Update or the manufacturer's universal driver) and adds the printer under its model name, adding the IP only when the same model appears more than once. If no model driver is available it uses a driver built into Windows (IPP, PCL6 or PostScript). If no default printer is set, the new printer becomes the default.

  Printer cleanup finds the mess Windows leaves behind: the same printer added twice, names that are only a device ID such as "SEC842519EA5279", and WSD connections that keep going offline. Each one can be fixed with one click (keep one, rename to the model, or switch to an IP connection), and nothing changes until you press the button. When a printer's IP address changes, the app finds it again by serial number or MAC address and repoints it.

  The troubleshooting page checks the print spooler, stuck jobs, the default printer and each printer's response, and fixes what it can. Version 1.1 removed the scan-to-PC feature, and version 1.2 removed the backup-for-formatting tab, leaving two simple tabs: devices and troubleshooting. The app interface is in Korean.
category: system
platforms: [windows]
icon: ./icon.png
screenshots: [./devices.png, ./fix.png, ./dark.png]
screenshot_titles: [같은 네트워크의 프린터·복합기, 문제 해결과 프린터 정리, 다크 모드]
screenshot_titles_en: [Printers and copiers on the network, Troubleshooting and printer cleanup, Dark theme]
requirements: [Windows 10·11 64비트, 프린터·복합기와 같은 네트워크, 관리자 권한]
requirements_en: [Windows 10 or 11, 64-bit, Same network as the printers and copiers, Administrator rights]
order: 6.5
releases:
  - version: 1.4.0
    date: 2026-12-23
    channel: stable
    tag: printer-scanner-v1.4.0
    notes:
      - "hyot.dev 프로그램들과 색, 단추, 글자 모양을 맞춰 화면을 새로 다듬었습니다."
      - "오른쪽 위 '테마' 자리에 설정이 생겼습니다. 테마와 업데이트를 여기서 봅니다."
      - "설정에 업데이트 항목이 생겼습니다. 지금 버전을 보고, [업데이트 확인]을 눌러 새 버전을 바로 받을 수 있습니다. 받는 동안 진행률이 보입니다."
    notes_en:
      - "Refreshed look. Colors, buttons and text now match the other hyot.dev apps."
      - "Settings replaces the theme button at the top right and holds the theme and updates."
      - "Settings now has an Updates section. It shows your version, and Check for updates fetches a new one right away, with download progress."
    downloads:
      - type: portable
        filename: PrinterScanner-1.4.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/printer-scanner-v1.4.0/PrinterScanner-1.4.0-win-x64.zip
        size: 62372572
        sha256: 29c47fad257c2976bdac965f6d582d2d3d78f4704783f55039db87aa649b1b61
        arch: x64
      - type: portable
        lang: en
        filename: PrinterAutoConnect_1.4.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/printer-scanner-v1.4.0/PrinterAutoConnect_1.4.0_x64.zip
        size: 62372580
        sha256: 10b74e5bbda59416544bb1cb95e9eb5617446a73c69fdfcbbcf5029de68f91fd
        arch: x64
      - type: portable
        lang: ko
        filename: PrinterAutoConnect_1.4.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/printer-scanner-v1.4.0/PrinterAutoConnect_1.4.0_x64_ko.zip
        size: 62372590
        sha256: a8df2cf81c681e827ba5a3864935c449ff06809ea10dcefe9d1f3d437bb10d73
        arch: x64
  - version: 1.3.0
    date: 2026-12-23
    channel: stable
    tag: printer-scanner-v1.3.0
    notes:
      - "모델 전용 드라이버가 없으면 제조사 범용 드라이버를 찾아 설치합니다. HP·삼성·교세라·리코·제록스·렉스마크의 PCL6 프린터에 씁니다."
      - "Microsoft 다운로드 서버 한 곳에 연결되지 않는 인터넷에서도 같은 드라이버를 다른 Microsoft 서버에서 받습니다. 받은 파일은 SHA-256으로 확인합니다."
      - "드라이버 검색 응답이 늦을 때 연결이 통째로 멈추던 문제를 고쳤습니다. 이제 다음 후보로 넘어갑니다."
      - "자동 업데이트가 받아 둔 새 버전 파일을 바꾸기 직전에 한 번 더 확인합니다. 두 번 이어서 받지 못하면 홈페이지에서 받을 수 있게 알려 줍니다."
    notes_en:
      - "If there is no model-specific driver, the maker's universal driver is installed. This covers PCL6 printers from HP, Samsung, Kyocera, Ricoh, Xerox and Lexmark."
      - "On networks that cannot reach one of Microsoft's download servers, the same driver is fetched from another Microsoft server and checked by SHA-256."
      - "Fixed a slow driver search aborting the whole connection. It now moves on to the next candidate."
      - "Auto-update checks the downloaded new version once more right before replacing the program, and tells you if it cannot be downloaded twice in a row."
    downloads:
      - type: portable
        filename: PrinterScanner-1.3.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/printer-scanner-v1.3.0/PrinterScanner-1.3.0-win-x64.zip
        size: 62369769
        sha256: 40bd92cb2e25aab4a62f21482399f78441ca49e540f9448831d9a831f9307366
        arch: x64
      - type: portable
        lang: en
        filename: PrinterAutoConnect_1.3.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/printer-scanner-v1.3.0/PrinterAutoConnect_1.3.0_x64.zip
        size: 62369777
        sha256: 29ac1514aa7c5590cc529655d1b82773703e559d851d29ddb32b88b5691e8bb2
        arch: x64
      - type: portable
        lang: ko
        filename: PrinterAutoConnect_1.3.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/printer-scanner-v1.3.0/PrinterAutoConnect_1.3.0_x64_ko.zip
        size: 62369787
        sha256: 83c8c626264b3b9a8304881e2e224d2a75d3d4aed5bf18fc38ef9d36be1a2ab5
        arch: x64
  - version: 1.2.1
    date: 2026-12-18
    channel: stable
    tag: printer-scanner-v1.2.1
    notes:
      - 프로그램 파일 이름에 남아 있던 옛 이름(PrinterScanner)을 바꿨습니다. 실행 파일은 PrinterAutoConnect.exe이고, 한글 다운로드는 프로그램 이름이 '프린터 자동 연결.exe'입니다.
      - 기능과 화면은 1.2.0과 같습니다. 연결한 프린터 기록과 설정은 그대로 이어서 씁니다.
    notes_en:
      - Renamed the program file, which still carried the old name (PrinterScanner). The executable is now PrinterAutoConnect.exe.
      - Features and screens are the same as 1.2.0. Your recorded printers and settings carry over.
    downloads:
      - type: portable
        filename: PrinterScanner-1.2.1-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/printer-scanner-v1.2.1/PrinterScanner-1.2.1-win-x64.zip
        size: 62365018
        sha256: dd912566087f0e0c336aaa3211885c693113ec3a8eef098a2f636f57cc983e95
        arch: x64
      - type: portable
        lang: en
        filename: PrinterAutoConnect_1.2.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/printer-scanner-v1.2.1/PrinterAutoConnect_1.2.1_x64.zip
        size: 62365026
        sha256: 1ee43804f06083ea3a1d7f3d309f4acf3734798ef9292ed61a4d30ab5476018f
        arch: x64
      - type: portable
        lang: ko
        filename: PrinterAutoConnect_1.2.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/printer-scanner-v1.2.1/PrinterAutoConnect_1.2.1_x64_ko.zip
        size: 62365036
        sha256: cc3516f1aa51b813d696163990d87d149e1b921a0c095498e43472971bbceb5e
        arch: x64
  - version: 1.2.0
    date: 2026-12-17
    channel: stable
    tag: printer-scanner-v1.2.0
    notes:
      - 포맷 대비 탭과 프린터 목록 자동 저장·되살리기를 없앴습니다.
      - 왼쪽 메뉴 대신 위쪽 탭(장치 · 문제 해결)으로 바꿨습니다. 장치 카드는 연결 상태와 단추만 남겨 한눈에 보입니다.
      - 예전 버전이 D 드라이브에 자동으로 저장해 둔 프린터 목록 파일(프린터스캐너 백업\설정-PC이름.json)은 새 버전을 처음 열 때 이 프로그램이 만든 것만 지웁니다. 직접 저장해 둔 목록 파일은 그대로 둡니다.
    notes_en:
      - Removed the backup-for-formatting tab and the automatic saving and restoring of the printer list.
      - Replaced the left menu with two tabs at the top (Devices and Troubleshooting). Device cards now show just the connection status and buttons.
      - On the first run, the printer-list file that earlier versions saved automatically on another drive (프린터스캐너 백업\설정-<PC name>.json) is deleted, but only if this app created it. Lists you saved yourself are left alone.
    downloads:
      - type: portable
        filename: PrinterScanner-1.2.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/printer-scanner-v1.2.0/PrinterScanner-1.2.0-win-x64.zip
        size: 62365045
        sha256: f4b08dee16633f769ec720f02c110dc31929108133ca8f6f5ce2281833ad04f7
        arch: x64
      - type: portable
        lang: en
        filename: PrinterAutoConnect_1.2.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/printer-scanner-v1.2.0/PrinterAutoConnect_1.2.0_x64.zip
        size: 62365045
        sha256: f4b08dee16633f769ec720f02c110dc31929108133ca8f6f5ce2281833ad04f7
        arch: x64
  - version: 1.1.0
    date: 2026-12-17
    channel: stable
    tag: printer-scanner-v1.1.0
    notes:
      - 이름을 '프린터 자동 연결'로 바꾸고, 프린터 연결만 깔끔하게 하도록 정리했습니다. 스캔 받기 기능은 뺐습니다.
      - 1.0.x에서 스캔 받기를 켰던 PC는 새 버전을 처음 열 때 그 설정(스캔 계정·폴더 공유·방화벽 허용·알림 영역 프로그램)을 자동으로 지웁니다. 받은 스캔 파일은 그대로 둡니다.
      - 문제 해결 화면에 프린터 정리를 넣었습니다. 같은 프린터가 두 번 잡힌 것, 장치 번호뿐인 이름, 자주 오프라인이 되는 WSD 연결을 찾아 하나씩 정리합니다.
      - 새로 연결하는 프린터는 모델 이름으로 붙이고, 같은 모델이 여러 대면 IP를 붙여 구분합니다.
    notes_en:
      - Renamed to Printer Auto Connect and focused on connecting printers. The scan-to-PC feature was removed.
      - On PCs where 1.0.x set up scan receiving, the first run removes its scan account, folder share, firewall rules and tray program. Received scan files are kept.
      - Added printer cleanup, which finds duplicate printers, names that are only a device ID, and WSD connections that keep going offline, and fixes each one on request.
      - New printers are named after their model, with the IP added only when the same model appears more than once.
    downloads:
      - type: portable
        filename: PrinterScanner-1.1.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/printer-scanner-v1.1.0/PrinterScanner-1.1.0-win-x64.zip
        size: 62375079
        sha256: 4473ea8eb59b5b0cdac132e38f7eda7f720bd2e5b38d5785d6695dfac906a829
        arch: x64
      - type: portable
        lang: en
        filename: PrinterAutoConnect_1.1.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/printer-scanner-v1.1.0/PrinterAutoConnect_1.1.0_x64.zip
        size: 62375079
        sha256: 26191e8b84b8c57cbcd5b3540d58ef65840c05c9ee933397df3f40af2d5d540d
        arch: x64
  - version: 1.0.1
    date: 2026-12-16
    channel: stable
    tag: printer-scanner-v1.0.1
    notes:
      - 왼쪽 아래에 hyot.dev 홈페이지 링크를 넣었습니다.
    notes_en:
      - Added a link to the hyot.dev homepage at the bottom left.
    downloads:
      - type: portable
        filename: PrinterScanner-1.0.1-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/printer-scanner-v1.0.1/PrinterScanner-1.0.1-win-x64.zip
        size: 70461400
        sha256: 1569af4c59bb835bccaa8a4550904141902b63234804fa96600712cf7068fe0a
        arch: x64
  - version: 1.0.0
    date: 2026-12-16
    channel: stable
    tag: printer-scanner-v1.0.0
    notes:
      - 처음 공개합니다. 같은 네트워크의 프린터·복합기를 찾아 인쇄 연결과 스캔 받기를 한 번에 맞춥니다.
      - 교세라 복합기는 복합기 주소록에 이 PC를 자동으로 등록하고, 복합기가 이 PC 폴더에 들어오는지까지 확인합니다.
      - 설정을 D 드라이브에 자동으로 저장해 PC를 포맷한 뒤 한 번에 되살립니다.
    notes_en:
      - First release. Finds printers and copiers on the same network and sets up printing and scan-to-PC in one go.
      - On Kyocera copiers, adds this PC to the copier address book automatically and checks that the copier can reach the scan folder.
      - Settings are saved to drive D automatically and can be restored in one click after formatting.
    downloads:
      - type: portable
        filename: PrinterScanner-1.0.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/printer-scanner-v1.0.0/PrinterScanner-1.0.0-win-x64.zip
        size: 70461378
        sha256: a763a19be8ed0632cc5e561da2c94bb6dfa5a67555ed33e1dff601838db7ea0d
        arch: x64
---

새로 포맷한 PC나 자리를 옮긴 PC에서 프린터 드라이버를 찾아 깔고 프린터를 하나하나 연결하는 일은 번거롭습니다. 이 프로그램은 그 일을 알아서 해 줍니다. 압축을 풀고 `프린터 자동 연결.exe`(영문판은 `PrinterAutoConnect.exe`)를 실행하세요(설치 없음, 관리자 권한을 물으면 **예**).

### 프린터 연결

1. 프로그램을 열면 같은 네트워크의 프린터·복합기를 찾아 모델명과 IP가 적힌 카드로 보여 줍니다. 다른 층이나 다른 대역에 있어 목록에 없으면 **IP로 추가**를 누릅니다.
2. **인쇄 연결**을 누르면 맞는 드라이버를 찾아 설치하고 프린터를 추가합니다. 이 PC에 있는 드라이버, Microsoft 업데이트, 제조사 범용 드라이버 순서로 찾고, 없으면 Windows 기본 드라이버(IPP 등)로 연결합니다.
3. 프린터 이름은 알아보기 쉬운 모델 이름으로 붙입니다. 같은 모델이 여러 대면 IP를 붙여 구분합니다. 기본 프린터가 없으면 방금 연결한 프린터를 기본으로 정합니다.
4. **테스트 인쇄**로 확인하고, **기본으로**를 눌러 기본 프린터를 바꿀 수 있습니다.

프린터 IP가 바뀌면 시리얼 번호·MAC 주소로 같은 프린터를 다시 찾아 **고치기** 한 번으로 새 주소를 보게 합니다.

### 프린터 정리

Windows가 네트워크 프린터를 저절로 잡으면서 생기는 지저분한 것들을 **문제 해결 → 프린터 정리**에서 찾아 줍니다. 누른 것만 바꿉니다.

- 같은 프린터가 두 번 이상 잡혀 있으면 → **하나만 남기기** (흑백·컬러처럼 일부러 나눠 쓰는 거라면 그대로 두면 됩니다)
- `SEC842519EA5279`처럼 장치 번호뿐인 이름 → 모델 이름으로 **이름 바꾸기**
- 가끔 '오프라인'이 되는 WSD 연결 → **IP 방식으로 바꾸기** (드라이버와 설정은 그대로)

### 문제 해결

인쇄 서비스(스풀러), 멈춘 인쇄 작업, 기본 프린터, 프린터마다의 응답을 확인하고, 고칠 수 있는 것은 **고치기**로 바로 고칩니다. 그래도 안 되면 학교·회사 보안 프로그램(NAC)이 막고 있는지 확인해 주세요. 기록 파일은 `C:\ProgramData\PrinterScanner\log.txt`에 있습니다.

### 이전 버전을 쓰던 PC

1.2부터는 포맷 대비(프린터 목록을 D 드라이브·USB에 저장해 두었다가 다시 연결하는 기능)도 없습니다. 예전 버전이 D 드라이브에 자동으로 저장해 둔 프린터 목록 파일(`프린터스캐너 백업\설정-PC이름.json`)은 새 버전을 처음 열 때 이 프로그램이 만든 것만 지웁니다. 직접 저장해 둔 목록 파일은 그대로 둡니다.

1.1부터는 프린터 연결만 하고, 스캔 받기 기능은 뺐습니다. 1.0.x에서 스캔 받기를 켰던 PC는 새 버전을 처음 열 때 그 설정(스캔 계정 `scan`, 폴더 공유, 방화벽 허용, 알림 영역 프로그램)을 이 프로그램이 만든 것만 골라 자동으로 지웁니다. 받은 스캔 파일과 폴더는 그대로 둡니다. 프로그램이 복합기 주소록에 넣었던 이 PC 항목이 있으면 알려 주니, 복합기에서 지우면 됩니다.

### 이 프로그램이 PC에 하는 일

| 무엇 | 왜 |
|---|---|
| 프린터 드라이버·프린터·프린터 포트 추가 | 인쇄 연결 |
| 기본 프린터 정하기 (없을 때, 또는 누를 때) | 바로 인쇄할 수 있게 |
| 프린터 이름 바꾸기·지우기·포트 바꾸기 (누를 때만) | 프린터 정리 |
| `C:\ProgramData\PrinterScanner` (연결한 프린터 기록·로그) | 주소가 바뀐 프린터를 다시 찾기 |
