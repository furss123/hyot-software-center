---
name: Printer Auto Connect
name_ko: 프린터 자동 연결
tagline: 포맷한 PC에 학교·회사 프린터 드라이버를 알아서 깔고 깔끔하게 연결해 주는 도구
tagline_en: Installs the right driver and connects school or office network printers on a freshly formatted PC, neatly
description_en: |-
  Printer Auto Connect handles the chore that comes after formatting a school or office PC: installing printer drivers and connecting the network printers.

  It finds printers and multifunction copiers on the same network and shows each one as a card with its model and IP address. "Connect printing" finds a matching driver (one already on the PC, Microsoft Update or the manufacturer's universal driver) and adds the printer under its model name, adding the IP only when the same model appears more than once. If no model driver is available it uses a driver built into Windows (IPP, PCL6 or PostScript). If no default printer is set, the new printer becomes the default.

  Printer cleanup finds the mess Windows leaves behind: the same printer added twice, names that are only a device ID such as "SEC842519EA5279", and WSD connections that keep going offline. Each one can be fixed with one click (keep one, rename to the model, or switch to an IP connection), and nothing changes until you press the button. When a printer's IP address changes, the app finds it again by serial number or MAC address and repoints it.

  The printer list is saved automatically to a "프린터스캐너 백업" folder on drive D (or a USB drive). After formatting, open the app and reconnect every printer in one go. The same list file can be given to colleagues; it contains no passwords.

  The troubleshooting page checks the print spooler, stuck jobs, the default printer and each printer's response, and fixes what it can. Version 1.1 removed the scan-to-PC feature; on PCs where 1.0.x had set it up, the first run of 1.1 removes the scan account, share, firewall rules and tray program it created and leaves received files in place. The app interface is in Korean.
category: system
platforms: [windows]
icon: ./icon.png
screenshots: [./devices.png, ./fix.png, ./backup.png, ./dark.png]
screenshot_titles: [같은 네트워크의 프린터·복합기, 문제 해결과 프린터 정리, 포맷 대비, 다크 모드]
screenshot_titles_en: [Printers and copiers on the network, Troubleshooting and printer cleanup, Backup for formatting, Dark theme]
requirements: [Windows 10·11 64비트, 프린터·복합기와 같은 네트워크, 관리자 권한]
requirements_en: [Windows 10 or 11, 64-bit, Same network as the printers and copiers, Administrator rights]
order: 6.5
releases:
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

PC를 포맷하고 나면 프린터 드라이버를 찾아 깔고 프린터를 하나하나 다시 연결해야 합니다. 이 프로그램은 그 일을 알아서 해 줍니다. 압축을 풀고 `PrinterScanner.exe`를 실행하세요(설치 없음, 관리자 권한을 물으면 **예**).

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

### 포맷 대비

- 연결한 프린터 목록을 D 드라이브(없으면 USB)의 `프린터스캐너 백업` 폴더에 자동으로 저장합니다.
- 포맷한 뒤 프로그램을 열면 저장된 목록을 찾아 **한 번에 연결하기**로 돌려놓습니다.
- **파일로 저장**한 목록을 동료에게 주면, 동료 PC에서도 같은 프린터를 한 번에 연결할 수 있습니다(비밀번호 같은 개인 정보는 들어 있지 않음).

### 문제 해결

인쇄 서비스(스풀러), 멈춘 인쇄 작업, 기본 프린터, 프린터마다의 응답을 확인하고, 고칠 수 있는 것은 **고치기**로 바로 고칩니다. 그래도 안 되면 학교·회사 보안 프로그램(NAC)이 막고 있는지 확인해 주세요. 기록 파일은 `C:\ProgramData\PrinterScanner\log.txt`에 있습니다.

### 1.0.x를 쓰던 PC

1.1부터는 프린터 연결만 하고, 스캔 받기 기능은 뺐습니다. 1.0.x에서 스캔 받기를 켰던 PC는 새 버전을 처음 열 때 그 설정(스캔 계정 `scan`, 폴더 공유, 방화벽 허용, 알림 영역 프로그램)을 이 프로그램이 만든 것만 골라 자동으로 지웁니다. 받은 스캔 파일과 폴더는 그대로 둡니다. 프로그램이 복합기 주소록에 넣었던 이 PC 항목이 있으면 알려 주니, 복합기에서 지우면 됩니다.

### 이 프로그램이 PC에 하는 일

| 무엇 | 왜 |
|---|---|
| 프린터 드라이버·프린터·프린터 포트 추가 | 인쇄 연결 |
| 기본 프린터 정하기 (없을 때, 또는 누를 때) | 바로 인쇄할 수 있게 |
| 프린터 이름 바꾸기·지우기·포트 바꾸기 (누를 때만) | 프린터 정리 |
| `C:\ProgramData\PrinterScanner` (설정·기록), D 드라이브 `프린터스캐너 백업` | 포맷 대비 |
