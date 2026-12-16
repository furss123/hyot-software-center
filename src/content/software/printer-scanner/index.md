---
name: Printer & Scanner Auto Connect
name_ko: 프린터&스캐너 자동 연결
tagline: 포맷한 PC에 학교·회사 프린터 연결과 스캔 받기를 한 번에 맞춰 주는 도구
tagline_en: Set up network printers and scan-to-PC on a freshly formatted school or office PC in one go
description_en: |-
  Printer & Scanner Auto Connect handles the two chores that come after formatting a school or office PC: connecting the printers and getting scans from the copier into a folder on the PC.

  It finds printers and multifunction copiers on the same network and shows each one as a card with its model and IP address. "Connect printing" finds a matching driver (one already on the PC, Microsoft Update or the manufacturer's universal driver) and adds the printer. If none is available it uses a driver built into Windows (IPP, PCL6 or PostScript).

  "Connect scanning" prepares the PC so that pressing Scan on the copier drops the file into a folder on this PC: a scan folder, a hidden local account that is not an administrator, a folder share, a firewall rule allowing only the copiers you connected, and the SMB signing setting most copiers need on recent Windows 11. On Kyocera copiers (Command Center RX) it then adds this PC to the copier's address book by itself and has the copier test the connection, so nobody has to operate the copier. Type the name to show in the address book; if the copier's admin password was changed, the app asks for it and does not save it. For other copiers it shows the values to enter and how. Older copiers can send by FTP instead.

  Settings are backed up automatically to a "프린터스캐너 백업" folder on drive D (or a USB drive). After formatting, open the app and restore everything in one click; the scan account keeps the same name and password, so the copier address book still works. A printer list can also be saved for colleagues.

  The troubleshooting page checks the print spooler, stuck jobs, the default printer, each printer's response and every part of scan receiving, and fixes what it can. Turning scanning off removes the account, share, firewall rules and the address book entries this app added, and leaves received files in place. The app interface is in Korean.
category: system
platforms: [windows]
icon: ./icon.png
screenshots: [./devices.png, ./register.png, ./adminpw.png, ./prepare.png, ./scan.png, ./backup.png, ./fix.png, ./dark.png]
screenshot_titles: [같은 네트워크의 프린터·복합기, 복합기 주소록에 자동 등록, 관리자 비밀번호가 바뀐 복합기, 스캔 받을 PC 준비, 스캔 폴더, 포맷 대비, 문제 해결, 다크 모드]
screenshot_titles_en: [Printers and copiers on the network, Added to the copier address book, Copier with a changed admin password, Preparing the PC for scans, Scan folder, Backup for formatting, Troubleshooting, Dark theme]
requirements: [Windows 10·11 64비트, 프린터·복합기와 같은 네트워크, 관리자 권한]
requirements_en: [Windows 10 or 11, 64-bit, Same network as the printers and copiers, Administrator rights]
order: 6.5
releases:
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

PC를 포맷하고 나면 프린터를 하나하나 다시 연결하고, 복합기 스캔이 PC로 오도록 공유 폴더와 계정을 다시 만들어야 합니다. 이 프로그램은 그 두 가지를 한 번에 해 줍니다. 압축을 풀고 `PrinterScanner.exe`를 실행하세요(설치 없음, 관리자 권한을 물으면 **예**).

### 프린터 연결

1. 프로그램을 열면 같은 네트워크의 프린터·복합기를 찾아 모델명과 IP가 적힌 카드로 보여 줍니다. 목록에 없으면 **IP로 추가**를 누릅니다.
2. **인쇄 연결**을 누르면 맞는 드라이버를 찾아 설치하고 프린터를 추가합니다. 이 PC에 있는 드라이버, Microsoft 업데이트, 제조사 범용 드라이버 순서로 찾고, 없으면 Windows 기본 드라이버(IPP 등)로 연결합니다.
3. 연결한 뒤 **테스트 인쇄**로 확인하고, **기본으로**를 눌러 기본 프린터로 정할 수 있습니다.

### 스캔 받기 (복합기 → 이 PC 폴더)

복합기에서 스캔 버튼을 누르면 이 PC의 `스캔` 폴더로 파일이 오게 합니다. 복합기 카드에서 **스캔 연결**을 누르세요.

1. **PC 준비**: 받을 폴더, 스캔 전용 계정(로그인 화면에 안 보이고 관리자도 아님), 폴더 공유, 방화벽 허용(연결한 복합기 IP만), 복합기 호환 설정을 한 번에 맞춥니다.
2. **복합기에 등록**: 복합기 주소록에 보일 이름(예: 홍길동, 3학년 교무실)을 넣고 **복합기에 등록하기**를 누릅니다. 프로그램이 복합기 웹 설정에 들어가 주소록에 이 PC를 넣고, 복합기가 이 PC 폴더에 실제로 들어오는지까지 확인합니다. 복합기는 만지지 않아도 됩니다.
3. **스캔해서 확인**: 복합기에서 [스캔(보내기)] → [주소록]에서 방금 넣은 이름을 고르고 시작을 누르면, 파일이 들어오는 것을 바로 보여 줍니다.

- 자동 등록은 지금 **교세라 복합기**(Command Center RX)에서 됩니다. 다른 회사 복합기는 주소록에 넣을 값(호스트·경로·사용자·비밀번호)과 넣는 방법을 보여 줍니다. 다른 회사도 차례로 늘려 갈 예정입니다.
- 처음 설정된 관리자 비밀번호를 먼저 써 봅니다. 바뀌어 있으면 관리자 비밀번호를 묻고, 입력한 비밀번호는 저장하지 않습니다.
- 복합기 주소록에서는 이 프로그램이 넣은 이 PC 항목만 고치거나 지웁니다. 다른 사람의 항목은 건드리지 않습니다.
- 공유 폴더 방식이 안 되는 오래된 복합기는 FTP로 받을 수 있습니다. 이때는 알림 영역의 작은 프로그램이 받습니다.
- 스캔이 들어오면 화면 오른쪽 아래에 알림이 뜨고, 알림을 누르면 파일이 열립니다.

### 포맷 대비

- 연결한 프린터와 스캔 받기 설정을 D 드라이브(없으면 USB)의 `프린터스캐너 백업` 폴더에 자동으로 저장합니다.
- 포맷한 뒤 프로그램을 열면 저장된 설정을 찾아 **되살리기** 한 번으로 돌려놓습니다. 스캔 계정의 이름·비밀번호가 예전과 같아서 복합기 주소록은 그대로 씁니다.
- PC 이름이나 IP가 바뀌었으면 복합기 카드의 **스캔 설정**에서 다시 등록하면 새 주소로 고쳐집니다.
- **동료에게 줄 프린터 목록**을 파일로 저장해 주면, 동료가 같은 프린터를 한 번에 연결할 수 있습니다(비밀번호는 들어 있지 않음).

### 문제 해결

인쇄 서비스(스풀러), 멈춘 인쇄 작업, 기본 프린터, 프린터마다의 응답과 스캔 받기에 필요한 PC 설정을 확인하고, 고칠 수 있는 것은 **고치기**로 바로 고칩니다. 그래도 안 되면 백신의 방화벽이나 학교·회사 보안 프로그램(NAC)이 막고 있는지 확인해 주세요. 기록 파일(`C:\ProgramData\PrinterScanner\log.txt`)에는 비밀번호를 남기지 않습니다.

### 이 프로그램이 PC에 하는 일

| 무엇 | 왜 |
|---|---|
| 프린터 드라이버·프린터 추가 | 인쇄 연결 |
| 로컬 계정 `scan` (로그인 화면에 안 보임, 관리자 아님) | 복합기가 PC 폴더에 들어올 때 쓰는 계정 |
| 바탕화면 `스캔` 폴더 공유 | 복합기가 파일을 놓는 곳 |
| 방화벽 허용 (연결한 복합기 IP만) | 복합기 → PC 파일 공유(445)·FTP |
| SMB 서명 필수 끄기 | Windows 11 새 버전에서 복합기 대부분이 연결하지 못하는 문제 |
| 알림 영역 프로그램 (로그인할 때 자동 시작) | 스캔이 들어오면 알림, FTP로 받기 |
| 복합기 주소록에 이 PC 항목 하나 (자동 등록한 경우) | 복합기에서 스캔할 때 이 PC를 고를 수 있게 |

**스캔 폴더 → 스캔 받기 모두 끄기**를 누르면 계정·공유·방화벽 허용·자동 시작과, 이 프로그램이 복합기 주소록에 넣은 항목을 모두 지웁니다. 받은 파일은 남습니다.
