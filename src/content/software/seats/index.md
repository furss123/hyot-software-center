---
name: Seat Picker
name_ko: 자리 뽑기
tagline: 명렬표로 교실 자리를 뽑고 한 명씩 공개하는 도구
tagline_en: Seat a class from its list and reveal the seats one by one
description_en: |-
  Seat Picker (자리 뽑기) draws a classroom seating chart. It starts with student numbers right away; add an Excel or CSV class list, or paste names, and each seat shows "No. Name" (or the name or number alone, your choice). Rules cover boy–girl partners, front-row students, students kept apart and last time's partners.

  Reveal the chart all at once, or one seat at a time: a spotlight sweeps the room and stops on a seat, the names spin and slow down, and partners are announced on their own, with sound and confetti for the classroom display.

  Drag seats to swap them, keep seats in place, mark empty seats with X, switch between the students' and the teacher's view, go full screen or save an image. Print on A4 in one of 20 designs, with the class list to the left or right of the chart. The same tool runs in the browser without installing. The app interface is in Korean.
category: classroom
platforms: [windows, web]
web: seats
icon: ./icon.png
screenshots: [./main.png, ./print.png, ./designs.png, ./show.png, ./start.png, ./fullscreen.png]
screenshot_titles: [자리 배치, 명렬표와 함께 인쇄, 인쇄 디자인, 한 명씩 공개, 처음 화면, 전체 화면]
screenshot_titles_en: [Seating chart, Printing with the class list, Print designs, One-by-one reveal, Start screen, Full screen]
requirements: [Windows 10·11 64비트]
requirements_en: [Windows 10 or 11, 64-bit]
order: 3
releases:
  - version: 1.4.1
    date: 2026-12-31
    channel: stable
    tag: seats-v1.4.1
    notes:
      - "명단처럼 칸에 적은 글이 이 PC의 자동 완성 기록에 따로 남던 것을 고쳤습니다. 전에 쌓인 기록은 새 버전을 처음 켤 때 지웁니다."
      - "명단과 자리, 설정은 그대로입니다."
    notes_en:
      - "Text you typed, such as class lists, was also being kept in an autofill record on this PC. It no longer is, and the old record is deleted the first time you open this version."
      - "Your class list, seats and settings stay as they are."
    downloads:
      - type: portable
        filename: SeatPicker_1.4.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.4.1/SeatPicker_1.4.1_x64.zip
        size: 6727769
        sha256: 5a962fd4cfaf8c0b79cc6ad10061d94b0261859a9afe4c76834c9f062c7fcf40
        arch: x64
      - type: portable
        lang: ko
        filename: SeatPicker_1.4.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.4.1/SeatPicker_1.4.1_x64_ko.zip
        size: 6727775
        sha256: 5c0cd0338c63af6484f0ed4352e8bd467d03eb35e92d40866c68d66028d84728
        arch: x64
  - version: 1.4.0
    date: 2026-12-24
    channel: stable
    tag: seats-v1.4.0
    notes:
      - "처음 켜면 학생 번호로 바로 시작합니다. 명단을 넣으면 자리에 '번호 이름'으로 바뀌고, 이미 뽑아 둔 자리는 그대로 남습니다."
      - "앉지 않을 자리 X 표시가 쉬워졌습니다. 뽑기 전에는 자리를 누르거나 끌어서 여러 칸을 표시하고, 다시 누르면 취소됩니다. 뽑은 뒤에는 자리 모서리의 ×나 오른쪽 클릭으로 표시합니다."
      - "인쇄할 때 학번과 이름이 적힌 명렬표를 배치도 왼쪽이나 오른쪽에 함께 넣을 수 있습니다."
      - "인쇄 디자인 20가지가 생겼습니다. 깔끔·세련·교실·재미 네 묶음에서 미리 보고 고릅니다. 학생 시점과 교사 시점을 2장으로 한 번에 뽑을 수도 있습니다."
      - "자리를 끌어서 서로 바꾸고, 되돌리기(Ctrl+Z)와 다시 하기(Ctrl+Y)를 쓸 수 있습니다. 명단에서 이름을 바로 고치거나 학생을 추가할 수 있습니다."
    notes_en:
      - "Starts with student numbers right away. Add a class list and seats change to 'No. Name', keeping the seats you already drew."
      - "Marking empty seats with X is easier. Before drawing, click a seat or drag across several, and click again to undo. After drawing, use the × in the corner of a seat or right-click it."
      - "Prints can include the class list, with student IDs and names, to the left or right of the chart."
      - "20 print designs in four groups (Clean, Modern, Classroom and Fun), with a live preview. You can also print the students' and teacher's views together on two pages."
      - "Drag seats to swap them, with undo (Ctrl+Z) and redo (Ctrl+Y). Edit names or add students right in the class list."
    downloads:
      - type: portable
        filename: SeatPicker_1.4.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.4.0/SeatPicker_1.4.0_x64.zip
        size: 6727407
        sha256: 9b028bc166eb747a477e96f66694664b35e61f88fa0b0359ad8f075b5ea751d1
        arch: x64
      - type: portable
        lang: ko
        filename: SeatPicker_1.4.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.4.0/SeatPicker_1.4.0_x64_ko.zip
        size: 6727413
        sha256: 52128669548178839524242443becc335eb35449a38d54cc640e51b247750183
        arch: x64
  - version: 1.3.0
    date: 2026-12-23
    channel: stable
    tag: seats-v1.3.0
    notes:
      - "hyot.dev 프로그램들과 색, 단추, 글자 모양을 맞춰 화면을 새로 다듬었습니다."
      - "왼쪽 아래에 설정이 생겼습니다. 테마를 자동·밝게·어둡게 중에 고를 수 있습니다."
      - "설정에 업데이트 항목이 생겼습니다. 지금 버전을 보고, [업데이트 확인]을 눌러 새 버전을 바로 받을 수 있습니다. 받는 동안 진행률이 보입니다."
    notes_en:
      - "Refreshed look. Colors, buttons and text now match the other hyot.dev apps."
      - "New Settings at the bottom left, where you can choose the Auto, Light or Dark theme."
      - "Settings now has an Updates section. It shows your version, and Check for updates fetches a new one right away, with download progress."
    downloads:
      - type: portable
        filename: SeatPicker_1.3.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.3.0/SeatPicker_1.3.0_x64.zip
        size: 4083692
        sha256: 967d2f826b39a7eccc1668e4d20dd505bc952ad360e4e399b974c4202415a2ae
        arch: x64
      - type: portable
        lang: ko
        filename: SeatPicker_1.3.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.3.0/SeatPicker_1.3.0_x64_ko.zip
        size: 4083698
        sha256: 725e6a563fd2c29b31923cac9fa8095192e138dbdfd5eb76390a485a751c4897
        arch: x64
  - version: 1.2.0
    date: 2026-12-18
    channel: stable
    tag: seats-v1.2.0
    notes:
      - "자리에 '번호 이름'으로 표시: 위 막대의 [자리 표시]에서 번호 이름·이름·번호 가운데 고르면 배치도, 한 명씩 공개, 저장한 이미지, 인쇄에 모두 같게 나옴"
      - 새 명렬표 양식(번호·이름·성별·앞자리)을 받아 적어 올리면 바로 읽음. 성별·앞자리는 칸에서 골라 넣을 수 있음
      - "처음 화면을 '양식 받기 → 파일 올리기' 두 단계로 정리. 이름 붙여넣기와 번호로 시작은 '다른 방법'으로 이동"
      - 학급 이름을 위 막대에서 바로 쓰고, 이미지·인쇄 단추에 글자를 붙임
      - 명단이 없을 때 쓸모없는 항목(따로 앉힐 학생, 학생·자리 수)을 숨김
    notes_en:
      - "Seats can show 'No. Name': pick Seat label above the chart (No. + name, Name or No.); it applies to the chart, the one-by-one reveal, saved images and prints"
      - A new class list template (No, Name, Gender, Front row) is read as soon as you upload it. Gender and front row are drop-downs
      - "The start screen is now two steps, get the template then upload it. Pasting names and starting with numbers moved under 'Other ways'"
      - Type the class name right in the top bar; Image and Print buttons now have labels
      - Items that do nothing without a class list (keep apart, student and seat counts) are hidden until you add one
    downloads:
      - type: portable
        filename: SeatPicker_1.2.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.2.0/SeatPicker_1.2.0_x64.zip
        size: 4074421
        sha256: 5fac432044054d128ce913f232b2be0af9bddf2c573d2524828a1f0ff8551abc
        arch: x64
      - type: portable
        lang: ko
        filename: SeatPicker_1.2.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.2.0/SeatPicker_1.2.0_x64_ko.zip
        size: 4074427
        sha256: 43d78ba7b1435b52a433da4d0bb2592a65e4feeecdc99475d0231b6d74f97082
        arch: x64
  - version: 1.1.0
    date: 2026-12-11
    channel: stable
    tag: seats-v1.1.0
    notes:
      - "앉지 않을 자리에 X 표시: 왼쪽 '교실 모양'에서 [앉지 않을 자리 X 표시]를 누른 뒤 자리를 누르면 X가 생기고, 다시 누르면 지워짐"
      - X 자리에는 학생을 뽑지 않음. 홀수 반이나 반마다 다른 교실 모양에 맞춰 빈자리를 직접 정할 수 있음
      - 저장한 이미지와 인쇄에도 X 표시
    notes_en:
      - "Mark seats with an X so no one sits there: click 'Mark unused seats with X' under Classroom, then click seats (click again to remove)"
      - X seats stay empty when seats are drawn, for odd-sized classes or rooms laid out differently
      - X marks also show on saved images and prints
    downloads:
      - type: portable
        filename: SeatPicker_1.1.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.1.0/SeatPicker_1.1.0_x64.zip
        size: 4083226
        sha256: dfd954eac88e112d23561a59a81557b25af4cbbd9976ee6ee5cc8271ad965e68
        arch: x64
      - type: portable
        lang: ko
        filename: SeatPicker_1.1.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.1.0/SeatPicker_1.1.0_x64_ko.zip
        size: 4083230
        sha256: 414b9a9b07eb7bebaed26e4b9e57f78fa198aaf3f9b801b560fba1926f83d4cc
        arch: x64
  - version: 1.0.2
    date: 2026-12-08
    channel: stable
    tag: seats-v1.0.2
    notes:
      - 새 버전이 나오면 뒤에서 미리 받아 두고 알려 줌. [다시 시작]을 누르면 바로 바뀌고, [나중에]를 누르면 프로그램을 닫을 때 바뀜
      - "'일주일 동안 보지 않기'를 체크하면 7일 동안 알리지 않음"
      - 자리를 뽑는 동안에는 알리지 않음
    notes_en:
      - New versions now download in the background. Click Restart to update right away, or Later to update when you close the app
      - Check "Don't show for a week" to pause update notices for 7 days
      - No update notices while seats are being drawn
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: SeatPicker_1.0.2_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.0.2/SeatPicker_1.0.2_x64-setup.exe
        size: 5639116
        sha256: 6832a580d61502f92465e74f9beb29dd2922512e249ffc0c11c850c7d4b6eacf
        arch: x64
      - type: portable
        filename: SeatPicker_1.0.2_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.0.2/SeatPicker_1.0.2_x64.zip
        size: 4073136
        sha256: 22cb783fa4cf5a4420b38b0f625f16d6a43b4b47cd2fee6016c1b1a9bf54fd6f
        arch: x64
  - version: 1.0.1
    date: 2026-12-01
    channel: stable
    tag: seats-v1.0.1
    notes:
      - 처음 화면 순서를 번호로 뽑기, 이름 붙여넣기, 엑셀 명렬표 넣기로 변경
      - 번호로 뽑기의 학생 수를 처음 화면에서 바로 정하고, 마지막 값 기억
    notes_en:
      - The start screen now offers numbers first, then pasted names, then an Excel class list
      - Set the class size right on the start screen; the last number is remembered
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: SeatPicker_1.0.1_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.0.1/SeatPicker_1.0.1_x64-setup.exe
        size: 5618091
        sha256: 2a42bf6430bac516e0a01b712e6e3851eb4adac44587f2a8be179501ee7ad632
        arch: x64
      - type: portable
        filename: SeatPicker_1.0.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.0.1/SeatPicker_1.0.1_x64.zip
        size: 4056348
        sha256: e1216943c45fb88899258a4c1f6c3e60303d5a1df102cea0256d053ea04ee88d
        arch: x64
  - version: 1.0.0
    date: 2026-12-01
    channel: stable
    tag: seats-v1.0.0
    notes:
      - 첫 버전
      - 한 명씩 공개 (스포트라이트, 짝 공개, 효과음)
      - 남녀 짝, 앞자리, 떨어뜨리기, 지난 짝 피하기
      - 엑셀·csv 명렬표, 전체 화면, 이미지 저장, 인쇄
    notes_en:
      - First release
      - One-by-one reveal with spotlight, partner reveal and sound
      - Boy–girl partners, front row, keep apart, avoid last partners
      - Excel and CSV class lists, full screen, image export, printing
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: SeatPicker_1.0.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.0.0/SeatPicker_1.0.0_x64-setup.exe
        size: 5618162
        sha256: e2a01482304d6a3d50d7f63e996f08f07008c1f510dcd2e8341944ef778e863a
        arch: x64
      - type: portable
        filename: SeatPicker_1.0.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/seats-v1.0.0/SeatPicker_1.0.0_x64.zip
        size: 4056457
        sha256: aca4a3d190b8838c11817e7f467c59780e767e147d736279026a954b02268bcc
        arch: x64
---

조건에 맞춰 교실 자리를 뽑습니다. 처음 열면 학생 번호로 바로 뽑을 수 있습니다. 명렬표를 올리거나 이름을 붙여넣으면 자리에 번호와 이름이 같이 나옵니다. 자리에는 ‘번호 이름’, 이름, 번호 가운데 보이는 방식을 고를 수 있습니다. 교실 모양과 조건은 왼쪽 단계를 따라 정합니다. [웹 버전](/ko/seats/)과 같은 기능을 인터넷 없이 씁니다.

### 한 명씩 공개

스포트라이트가 남은 자리를 훑다가 한 자리에 멈추고, 이름이 돌다가 느려지며 정해집니다. 짝은 따로 한 번 더 공개합니다. 다음 단추나 Space로 넘기고, 자동 진행과 모두 공개도 됩니다.

### 조건

- 남녀 짝, 앞자리, 떨어뜨리기, 지난 짝 피하기
- 자리 고정, 끌어서 두 자리 바꾸기, 되돌리기
- 앉지 않을 자리에 X 표시: 자리를 누르거나 여러 칸을 끌어서 표시하고, 다시 누르면 취소됩니다

### 인쇄

- 학번과 이름이 적힌 명렬표를 배치도 왼쪽이나 오른쪽에 함께 넣을 수 있습니다.
- 디자인 20가지를 깔끔·세련·교실·재미 묶음에서 미리 보고 고릅니다.
- 학생 시점, 교사 시점, 또는 둘 다 2장으로 인쇄합니다.

### 명단

- xlsx, xls, csv 명렬표. 제목 줄, 좌우 두 벌 양식, 학번, 전출 표시를 알아서 읽습니다.
- 이름을 붙여 넣거나 학생 수만 넣어도 됩니다.
- 앱 안의 [엑셀 양식 받기]로 번호·이름·성별·앞자리 양식을 받을 수 있습니다.

### 설치와 실행

1. 다운로드한 ZIP의 압축을 풀고 **SeatPicker.exe**를 실행합니다. 따로 설치할 것은 없습니다.
2. WebView2 런타임이 필요합니다. Windows 11과 대부분의 Windows 10에 들어 있습니다.

명단과 배치는 이 PC에만 저장합니다. 데이터 위치: `%LOCALAPPDATA%\dev.hyot.seats\`

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다.
