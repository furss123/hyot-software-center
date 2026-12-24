---
name: Drive Checkup
name_ko: 드라이브 검진
tagline: 하드디스크·SSD·USB의 상태와 속도를 한눈에 점검하는 도구
tagline_en: Check the health and speed of hard drives, SSDs and USB drives at a glance
description_en: |-
  Drive Checkup shows every drive connected to the PC as a card: healthy, needs attention, or back up now, along with temperature, remaining life and free space. Click a card to see the reason in plain words and what to do about it.

  It looks at the drive's own diagnostics (S.M.A.R.T.), bad sectors, remaining life, temperature, file system damage, disk errors recorded by Windows in the last 30 days, and whether a slow cable or port is holding the drive back. The one-minute checkup also reads 400 spots across each drive. Many external SSDs show their temperature and life too, depending on the USB chip inside.

  The speed test measures large and small files, tells you whether each result is fast, normal or slow for that kind of drive, and places the drive on a scale from USB 2.0 to fifth-generation NVMe. If a slow port is holding it back, it says so. A long write test shows how much you can write before the drive slows down. Three deeper tests are available: read the whole drive to find unreadable or slow areas, check the file system, and fill the free space to catch USB drives that lie about their capacity. Results can be saved as a report, and the history shows how each drive has changed.

  The checkup, full read test and file system check only read; they never repair or delete anything. The speed, long write and capacity tests write temporary files and remove them, and are not run on a drive whose file system is damaged. The ZIP contains a single self-contained executable, so no .NET installation is needed. The app interface is in Korean.
category: system
platforms: [windows]
icon: ./icon.png
screenshots: [./main.png, ./result.png, ./speed.png, ./sustain.png, ./deep.png, ./info.png, ./history.png, ./dark.png]
screenshot_titles: [한눈에 보기, 검진 결과, 속도, 오래 쓰기, 정밀 검사, 상세 정보, 지난 기록, 다크 모드]
screenshot_titles_en: [Overview, Checkup result, Speed, Long write test, Full read test, Details, History, Dark theme]
requirements: [Windows 10·11 64비트, 관리자 권한(거절하면 볼 수 있는 것만)]
requirements_en: ['Windows 10 or 11, 64-bit', Administrator rights (limited view without them)]
order: 9.5
releases:
  - version: 1.1.0
    date: 2026-12-24
    channel: stable
    tag: drive-checkup-v1.1.0
    notes:
      - "속도 화면을 새로 만들었습니다. 같은 종류의 드라이브보다 빠른지 느린지, USB 2.0부터 NVMe 5세대 가운데 어디쯤인지 바로 보입니다."
      - "느린 단자 때문에 제 속도를 못 내는 드라이브를 알려 주고, 지난 측정보다 크게 느려졌는지도 비교합니다."
      - "큰 파일을 계속 쓸 때 언제 느려지는지 보는 오래 쓰기 측정과, 온도·수명·속도가 바뀐 그래프를 더했습니다."
      - "고친 것: C:에서 잰 속도가 D:에도 보이던 문제, 10Gbps SSD를 5Gbps 단자에 꽂아도 정상이라고 하던 문제, NVMe의 자료 손상 오류가 늘어도 백업하라고 하지 않던 문제, 도중에 멈춘 읽기 검사를 전체를 읽었다고 적던 문제"
    notes_en:
      - "New speed screen: see at once whether the drive is fast or slow for its kind, and where it stands from USB 2.0 to fifth-generation NVMe."
      - "Points out drives held back by a slow port, and compares each result with earlier ones."
      - "Adds a long write test that shows when a drive slows down, and charts of temperature, life and speed over time."
      - "Fixed: a speed measured on C: was also shown for D:, a 10Gbps SSD on a 5Gbps port was called normal, growing NVMe data errors did not lead to a backup warning, and a stopped read test was described as a full one."
    downloads:
      - type: portable
        filename: DriveCheckup-1.1.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/drive-checkup-v1.1.0/DriveCheckup-1.1.0-win-x64.zip
        size: 43973288
        sha256: e0e0305179e3051931b036c997b1df516cd2cecaa8ea34d6087cd2e4d69838ea
        arch: x64
      - type: portable
        lang: ko
        filename: DriveCheckup_1.1.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/drive-checkup-v1.1.0/DriveCheckup_1.1.0_x64_ko.zip
        size: 43973302
        sha256: fbef07bd8f947d7d5e52cf4326a37402627262d14c7e9efcbc882fa210f76f57
        arch: x64
  - version: 1.0.0
    date: 2026-12-24
    channel: stable
    tag: drive-checkup-v1.0.0
    notes:
      - "첫 공개. 연결된 드라이브를 모두 카드로 보여 주고 건강함·주의·백업 필요를 바로 알려 줍니다."
      - "불량 섹터, 남은 수명, 온도, 파일 시스템 손상, Windows 오류 기록, 케이블과 단자 속도를 확인합니다."
      - "속도 측정, 전체 읽기 검사, 파일 시스템 검사, 용량을 속인 USB를 찾는 실제 용량 검사를 할 수 있습니다."
      - "결과서로 저장할 수 있고, 드라이브마다 지난 기록이 쌓입니다."
    notes_en:
      - "First release. Shows every connected drive as a card: healthy, needs attention, or back up now."
      - "Checks bad sectors, remaining life, temperature, file system damage, Windows disk errors, and cable and port speed."
      - "Includes a speed test, a full read test, a file system check, and a capacity test that catches fake USB drives."
      - "Save the result as a report, and see how each drive has changed over time."
    downloads:
      - type: portable
        filename: DriveCheckup-1.0.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/drive-checkup-v1.0.0/DriveCheckup-1.0.0-win-x64.zip
        size: 43956948
        sha256: 7e0adfc626227ccfea751ca1c30d5450bc13cc85ce8b86f7ff5adc7dde0f7823
        arch: x64
      - type: portable
        lang: ko
        filename: DriveCheckup_1.0.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/drive-checkup-v1.0.0/DriveCheckup_1.0.0_x64_ko.zip
        size: 43956962
        sha256: ffb650e28d8dca3333d6c368695b8ded57b28186a80c6598a11220c421cdb4e6
        arch: x64
---

드라이브 검진은 PC에 연결된 하드디스크, SSD, 외장하드, USB 메모리를 모두 카드로 보여 주고, **건강한지·주의할지·지금 백업해야 할지**를 바로 알려 주는 프로그램입니다. 카드를 누르면 까닭과 해결 방법을 쉬운 말로 볼 수 있습니다.

### 확인하는 것

| 항목 | 내용 |
|---|---|
| 자가 진단 | 드라이브가 스스로 알리는 고장 신호(S.M.A.R.T.) |
| 불량 섹터 | 읽지 못하는 곳, 예비 자리로 바꿔 쓴 곳. 지난 검진보다 늘었는지도 비교 |
| 수명·온도 | SSD의 남은 수명과 지금까지 쓴 양, 온도 |
| 파일 시스템 | Windows가 손상되었다고 표시한 드라이브 |
| Windows 오류 기록 | 최근 30일 동안 읽지 못했거나 응답이 끊긴 기록 |
| 연결 속도 | 느린 USB 단자, SATA 케이블 오류, 제 속도로 연결되지 않은 드라이브 |
| 읽기 시험 | `모두 검진`을 누르면 드라이브마다 곳곳 400곳을 읽어 봄 (보통 1분 안) |

### 속도

큰 파일과 작은 파일을 읽고 쓰는 속도를 재고, 결과를 바로 알아볼 수 있게 보여 줍니다.

- **빠름·보통·느림**: 같은 종류의 드라이브와 견준 결과를 숫자 옆에 보여 줍니다.
- **내 드라이브의 위치**: USB 2.0, 하드디스크, SATA SSD부터 NVMe 5세대까지 일곱 단계 가운데 어디쯤인지 막대로 보여 줍니다.
- **느린 까닭**: 드라이브보다 느린 단자에 꽂혀 있으면 어디에 꽂아야 하는지 알려 줍니다.
- **지난 측정과 비교**: 같은 단자에서 잰 지난 기록보다 크게 느려졌으면 알려 줍니다.
- **오래 쓰기**: 20·50·100GB를 계속 써서, 어느 만큼 쓰면 느려지는지 그래프로 보여 줍니다.

시험 파일은 끝나면 지웁니다. 속도 측정은 최대 6GB, 오래 쓰기는 고른 만큼 씁니다. 빠르고 느린 기준은 널리 쓰는 제품의 공개된 속도로 잡은 어림값입니다.

### 정밀 검사

- **읽기 검사**: 드라이브를 처음부터 끝까지 읽어 못 읽는 곳과 느린 곳을 지도로 보여 줍니다. 1TB 하드디스크는 2시간쯤 걸립니다.
- **파일 시스템 검사**: Windows 검사 도구(chkdsk)를 고치는 옵션 없이 돌립니다.
- **실제 용량 검사**: 빈 공간을 채웠다가 다시 읽어, 용량을 속인 USB인지 확인합니다.

### 상세 정보와 기록

모델, 일련번호, 펌웨어, 연결 방식, 파티션, S.M.A.R.T. 값을 모두 볼 수 있고 한 번에 복사할 수 있습니다. 드라이브마다 기록이 쌓여 온도, 남은 수명, 불량 섹터, 쓴 양, 속도가 어떻게 바뀌었는지 그래프로 볼 수 있습니다. `결과서 저장`을 누르면 인쇄하거나 보낼 수 있는 문서로 저장합니다. 결과서에는 PC 이름과 드라이브 일련번호가 들어가니, 남에게 보낼 때 확인하세요.

### 안전하게

- 종합 검진, 읽기 검사, 파일 시스템 검사는 **읽기만** 합니다. 고치거나 지우지 않습니다.
- 파일 시스템이 손상된 드라이브에는 속도 측정, 오래 쓰기, 용량 검사도 하지 않거나 읽기만 합니다.
- 용량을 속인 USB는 검사하는 동안 들어 있던 파일이 망가질 수 있습니다. 실제 용량 검사 전에 중요한 파일을 옮기세요.
- 기록은 이 PC의 `%LOCALAPPDATA%\DriveCheckup`에만 저장합니다.

### 설치와 실행

1. 다운로드한 ZIP의 압축을 풀고 **드라이브 검진.exe**(영문판은 `DriveCheckup.exe`)를 실행합니다. 따로 설치할 것은 없습니다.
2. 관리자 권한을 묻는 창에서 **예**를 누릅니다. 드라이브의 자가 진단 정보를 읽는 데 필요합니다. 거절하면 볼 수 있는 것만 보여 줍니다.
3. `모두 검진`을 누릅니다.

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다. 백신이 실행을 막으면 예외로 등록한 뒤 다시 실행합니다.

USB 메모리와 메모리 카드는 대부분 온도와 수명을 알려 주지 않습니다. 외장 SSD와 외장하드도 안에 든 연결 칩에 따라 보이지 않을 수 있습니다. 건강하다고 나와도 갑자기 고장 날 수 있으니, 중요한 파일은 늘 백업해 두세요.
