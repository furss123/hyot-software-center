---
name: QR Maker
name_ko: QR코드 만들기
tagline: QR코드와 바코드를 하나씩 또는 엑셀 명단으로 한꺼번에 만들고, 라벨지에 인쇄하고, 읽기까지 하는 도구
tagline_en: Make QR codes and barcodes one at a time or from a spreadsheet, print them on labels, and read them
description_en: |-
  QR Maker turns links, text, Wi-Fi details, contacts, phone numbers, text messages, emails, calendar events and map places into QR codes. Type the address as you would say it, such as hyot.dev, and https:// is added for you. Scanning a Wi-Fi code connects a phone without typing the password. It also makes barcodes: Code 128, Code 39 and EAN-13.

  To make many at once, open an Excel or CSV file or paste from your spreadsheet. It makes up to 1,000 links, contact cards, numbered tags or barcodes, each saved under its own name. Give a row its own color or logo, search the results, and select any code to edit or remove just that one. The list can be saved as an Excel file with the pictures in it.

  Start from a ready-made design or choose the colors, gradient, pattern and corners yourself. Add a logo, a line of text or a “Scan me” frame, and save the design to use again. Every code is read back after it is drawn, and you are told if it may not scan.

  Save as PNG, JPG or SVG, copy the image into a document, or print straight away or to a PDF. Print 1 to 30 codes per A4 page, or on label sheets with 8 to 65 labels, with a title and a note beside each code. The codes hold the contents themselves, so they never expire.

  It also reads QR codes and barcodes from pictures, PDFs and your camera, many at a time, and saves what it read as an Excel file. The Windows program can read a code anywhere on your screen. What you type and what you read stay on your device.

  Use it in the browser, or download the Windows program as a ZIP: unzip it and run QrMaker.exe, with nothing to install. The program works without an internet connection and saves straight into a folder. Both are in English and Korean.
category: image
platforms: [windows, web]
web: qr
icon: ./icon.png
screenshots: [./main.png, ./many.png, ./print.png, ./read.png, ./wifi.png, ./dark.png]
screenshot_titles: [로고와 글자를 넣은 QR코드, 엑셀 명단으로 한꺼번에, 라벨지에 인쇄, 사진 속 QR코드 읽기, 테두리를 두른 와이파이 QR코드, 다크 모드]
screenshot_titles_en: [A code with a logo and text, Many codes from a spreadsheet, Printing on label sheets, Reading codes in a photo, A Wi-Fi code with a frame, Dark theme]
requirements: [Windows 10·11 64비트, 웹 버전은 Chrome·Edge·Firefox·Safari 최신 버전]
requirements_en: ["Windows 10 or 11, 64-bit", "Web version: a current version of Chrome, Edge, Firefox or Safari"]
order: 2.7
releases:
  - version: 1.2.1
    date: 2026-12-31
    channel: stable
    tag: qr-maker-v1.2.1
    notes:
      - "Windows 프로그램에서 칸에 적은 글이 이 PC의 자동 완성 기록에 따로 남던 것을 고쳤습니다. 전에 쌓인 기록은 새 버전을 처음 켤 때 지웁니다."
      - "저장한 모양과 최근 목록, 설정은 그대로입니다."
    notes_en:
      - "In the Windows program, text you typed was also being kept in an autofill record on this PC. It no longer is, and the old record is deleted the first time you open this version."
      - "Saved designs, the recent list and settings stay as they are."
    downloads:
      - type: portable
        filename: QrMaker_1.2.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/qr-maker-v1.2.1/QrMaker_1.2.1_x64.zip
        size: 5120981
        sha256: da57779000311791a82123b0760662c320474df5751374dfd5fd2d9f703b25b1
        arch: x64
      - type: portable
        lang: ko
        filename: QrMaker_1.2.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/qr-maker-v1.2.1/QrMaker_1.2.1_x64_ko.zip
        size: 5121003
        sha256: 91196e4a39e30028ba9818e287b6e9fc6320eba7fc0e5c37728486471a8865a9
        arch: x64
  - version: 1.2.0
    date: 2026-12-24
    channel: stable
    tag: qr-maker-v1.2.0
    notes:
      - "바코드(Code 128, Code 39, EAN-13)를 하나씩 또는 명단으로 한꺼번에 만듭니다."
      - "한 번에 1,000개까지 만들고, 이름이나 내용으로 찾고, 문제 있는 것만 모아 봅니다. 고치거나 뺀 것은 되돌릴 수 있습니다."
      - "표에 '색' 칸을 넣거나 로고 그림을 여러 개 고르면 줄마다 색과 로고를 다르게 만듭니다."
      - "인쇄할 모습 그대로 PDF로, 명단과 그림을 함께 엑셀 파일로 저장합니다."
      - "카메라와 PDF, 여러 그림에서 QR코드와 바코드를 읽고, 읽은 것을 엑셀로 저장합니다."
      - "Windows 프로그램에서 화면에 떠 있는 QR코드를 끌어서 골라 바로 읽습니다."
      - "라벨지 치수에 이름을 붙여 저장하고, 저장한 모양을 파일로 내보내 다른 컴퓨터에서 씁니다."
      - "모양 화면을 짧게 정리했습니다. 거의 쓰지 않는 와이파이 보안 방식 WEP는 뺐습니다."
    notes_en:
      - "Make barcodes (Code 128, Code 39 and EAN-13), one at a time or from a list."
      - "Make up to 1,000 at once, search them, and show only the ones with problems. Edits and removals can be undone."
      - "Give each row its own color with a color column, or its own logo by choosing several pictures."
      - "Save the print layout as a PDF, or the list with its pictures as an Excel file."
      - "Read QR codes and barcodes from your camera, PDFs and several pictures, and save the results as an Excel file."
      - "In the Windows program, drag over any part of the screen to read the code there."
      - "Save label sizes under a name, and export saved designs to use on another computer."
      - "The design panel is shorter. WEP, an old Wi-Fi security type that is rarely used, was removed."
    downloads:
      - type: portable
        filename: QrMaker_1.2.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/qr-maker-v1.2.0/QrMaker_1.2.0_x64.zip
        size: 5118271
        sha256: 5e6a63f93e56b33885bdf484955c97f4dd0f507638cf694ae1ac1c7af8dfc132
        arch: x64
      - type: portable
        lang: ko
        filename: QrMaker_1.2.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/qr-maker-v1.2.0/QrMaker_1.2.0_x64_ko.zip
        size: 5118293
        sha256: 46c06167b6951f9b633abb0058186fded31f7057828030c521b150874707ac8e
        arch: x64
  - version: 1.1.0
    date: 2026-12-24
    channel: stable
    tag: qr-maker-v1.1.0
    notes:
      - "엑셀·CSV 파일을 바로 열고, 명단으로 연락처 QR코드를, 시작 번호로 번호표를 한꺼번에 만듭니다. 만든 것은 하나씩 고치거나 뺄 수 있습니다."
      - "일정과 지도 위치 QR코드를 만듭니다."
      - "견본 9가지, 그라데이션, \"찍어 보세요\" 테두리를 넣었습니다. 고른 모양은 로고까지 이름을 붙여 저장합니다."
      - "라벨지(8~65칸)에 맞춰 인쇄하고, 제목과 안내 글을 함께 넣습니다."
      - "사진이나 화면 캡처 속 QR코드를 읽습니다."
      - "최근에 만든 20개를 다시 불러옵니다. 와이파이 비밀번호는 기억하지 않습니다."
      - "Windows 프로그램에 영어 화면이 생겼습니다. 설정에서 바꿉니다."
    notes_en:
      - "Open Excel and CSV files directly, turn a list into contact codes, and make numbered tags. Edit or remove any single code."
      - "New code types: calendar events and map places."
      - "Nine ready-made designs, gradients and a “Scan me” frame. Save a design with its logo to use again."
      - "Print on label sheets with 8 to 65 labels, with a title and a note."
      - "Read QR codes from photos and screenshots."
      - "Reload the last 20 codes you made. Wi-Fi passwords are never kept."
      - "The Windows program is now in English too. Change the language in Settings."
    downloads:
      - type: portable
        filename: QrMaker_1.1.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/qr-maker-v1.1.0/QrMaker_1.1.0_x64.zip
        size: 4453348
        sha256: 1d799097c957ef0f581dc14cdabfa7acd9aba59ccaeb1c61bfa6bfa52db450d4
        arch: x64
      - type: portable
        lang: ko
        filename: QrMaker_1.1.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/qr-maker-v1.1.0/QrMaker_1.1.0_x64_ko.zip
        size: 4453370
        sha256: 105a3386d8ca1020a9045de5316f3b1d7c1be992b7a03b213d368fe22721e13d
        arch: x64
  - version: 1.0.0
    date: 2026-12-24
    channel: stable
    tag: qr-maker-v1.0.0
    notes:
      - "첫 버전입니다. 링크·글자·와이파이·연락처·전화·문자·이메일을 QR코드로 만듭니다."
      - "엑셀에서 복사해 붙여 넣으면 300개까지 한꺼번에 만들고, 이름을 넣어 저장합니다."
      - "색·무늬·모서리를 고르고 가운데 로고와 아래 글자를 넣습니다. 만든 그림은 바로 다시 읽어 확인합니다."
      - "PNG·JPG·SVG로 저장하거나 복사하고, A4 한 장에 1~30개씩 나누어 인쇄합니다."
    notes_en:
      - "First release. Turns links, text, Wi-Fi details, contacts, phone numbers, text messages and emails into QR codes."
      - "Paste from a spreadsheet to make up to 300 codes at once, saved under their names."
      - "Choose colors, pattern and corners, and add a logo or a line of text. Every code is read back to check that it scans."
      - "Save as PNG, JPG or SVG, copy the image, or print 1 to 30 codes per A4 page."
    downloads:
      - type: portable
        filename: QrMaker_1.0.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/qr-maker-v1.0.0/QrMaker_1.0.0_x64.zip
        size: 3917130
        sha256: 84235f0d1ba096878357abca04265d782c09aa58e35e93d3f6610976a58eb9d7
        arch: x64
      - type: portable
        lang: ko
        filename: QrMaker_1.0.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/qr-maker-v1.0.0/QrMaker_1.0.0_x64_ko.zip
        size: 3917152
        sha256: 6592c060f8549ca48b7944b6a5d853b1edb29c761348f53683e47a11fcb181cb
        arch: x64
---

링크, 글자, 와이파이, 연락처, 전화·문자, 이메일, 일정, 지도 위치를 QR코드로 만들고, 비품이나 책에 붙일 바코드(Code 128, Code 39, EAN-13)도 만듭니다. 브라우저에서 [바로 쓰거나](/ko/qr/), 같은 기능의 Windows 프로그램을 받아 인터넷 없이 씁니다. 주소는 `hyot.dev`처럼 적어도 `https://`를 붙여 줍니다. 와이파이 QR코드를 휴대폰으로 읽으면 비밀번호를 치지 않고 연결됩니다.

### 여러 개 한꺼번에

- **링크·글자**: 엑셀·CSV 파일을 열거나, 이름 칸과 주소 칸을 함께 복사해 붙여 넣으면 1,000개까지 한 번에 만듭니다.
- **연락처**: 이름·전화·이메일이 적힌 명단으로 사람마다 연락처 QR코드를 만듭니다.
- **번호표**: 앞 글자와 시작 번호, 개수를 넣으면 `물품-001`부터 차례로 만듭니다. 주소 끝에 번호를 붙일 수도 있습니다.

코드 종류를 바코드로 바꾸면 같은 명단으로 바코드를 만듭니다. 표에 '색' 칸을 넣거나 이름이 같은 로고 그림을 고르면 줄마다 색과 로고가 달라집니다.

만든 것을 누르면 그것만 고치거나 뺍니다. 이름이나 내용으로 찾고, 문제 있는 것만 모아 볼 수 있습니다. 파일은 각각의 이름으로 저장하며, 명단과 그림을 함께 넣은 엑셀 파일로도 저장합니다.

### 모양

- 견본 9가지에서 고르거나 색, 그라데이션, 무늬, 모서리를 직접 고릅니다. 배경을 투명하게 할 수도 있습니다.
- 가운데 로고, 아래 글자, "찍어 보세요" 테두리를 넣습니다.
- 마음에 드는 모양은 로고까지 이름을 붙여 저장해 두고 다시 씁니다. 파일로 내보내 다른 컴퓨터에서 가져올 수 있습니다.
- 만든 그림을 바로 다시 읽어 보고, 색이 연하거나 해서 읽히지 않을 것 같으면 알려 줍니다.

### 저장과 인쇄

- PNG, JPG, SVG로 저장하거나 그림을 복사해 한글 문서에 바로 붙여 넣습니다.
- A4 한 장에 1개부터 30개까지 나누어 인쇄하고, 자르는 선을 넣을 수 있습니다.
- 8~65칸 라벨지 규격에 맞춰 인쇄합니다. 없는 규격은 치수를 직접 넣어 이름을 붙여 두고, 쓰다 남은 라벨지는 시작 칸을 정합니다.
- 제목과 안내 글을 함께 넣을 수 있습니다.
- 인쇄할 모습 그대로 PDF로 저장합니다.

### 읽기

- 그림과 PDF를 여러 개 넣으면 안에 든 QR코드와 바코드를 모두 읽습니다. 화면 캡처는 붙여 넣습니다.
- 카메라에 차례로 비추면 이어서 읽어 목록으로 모읍니다.
- Windows 프로그램에서는 화면에 떠 있는 QR코드를 끌어서 골라 바로 읽습니다.
- 읽은 내용은 복사하거나 엑셀로 저장하고, 새 모양의 QR코드로 다시 만들 수도 있습니다.

내용이 QR코드 안에 그대로 들어 있어 사용 기한이 없습니다. 입력한 내용과 읽은 그림·PDF·카메라 화면은 기기 밖으로 나가지 않습니다.

### 설치와 실행 (Windows 프로그램)

1. 다운로드한 ZIP의 압축을 풀고 **QR코드 만들기.exe**를 실행합니다. 따로 설치할 것은 없습니다.
2. WebView2 런타임이 필요합니다. Windows 11과 대부분의 Windows 10에 들어 있습니다.

저장한 모양과 최근에 만든 20개는 이 PC에만 저장합니다. 와이파이 비밀번호는 저장하지 않으며, 최근 목록은 '이 기기에 기억하기'를 끄면 지워집니다. 데이터 위치: `%LOCALAPPDATA%\dev.hyot.qr\`

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다.
