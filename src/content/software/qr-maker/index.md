---
name: QR Maker
name_ko: QR코드 만들기
tagline: 링크·와이파이·연락처 QR코드를 하나씩 또는 한꺼번에 만드는 도구
tagline_en: Make QR codes for links, Wi-Fi and contacts, one at a time or in bulk
description_en: |-
  QR Maker turns links, text, Wi-Fi details, contacts, phone numbers, text messages and emails into QR codes. Type the address as you would say it, such as hyot.dev, and https:// is added for you. Scanning a Wi-Fi code connects a phone without typing the password.

  To make many at once, copy a name column and a link column from your spreadsheet and paste them. Up to 300 codes are made, each with its name underneath, and saved together under those names.

  Choose the colors, the pattern and the corner style, put a logo in the middle, or add a line of text below. Every code is read back after it is drawn, and you are told if it may not scan, for example because the color is too faint.

  Save as PNG, JPG or SVG, copy the image into a document, or print on A4 with 1 to 30 codes per page and cutting lines. The codes hold the contents themselves, so they never expire. What you type stays on your device.

  Use it in the browser, or download the Windows program as a ZIP: unzip it and run QrMaker.exe, with nothing to install. The program works without an internet connection and saves straight into a folder. The web version is in Korean and English; the program is in Korean.
category: image
platforms: [windows, web]
web: qr
icon: ./icon.png
screenshots: [./main.png, ./many.png, ./print.png, ./wifi.png, ./dark.png]
screenshot_titles: [로고와 글자를 넣은 QR코드, 여러 개 한꺼번에, A4에 나누어 인쇄, 와이파이 QR코드, 다크 모드]
screenshot_titles_en: [A code with a logo and text, Many codes at once, Printing on A4, A Wi-Fi code, Dark theme]
requirements: [Windows 10·11 64비트, 웹 버전은 Chrome·Edge·Firefox·Safari 최신 버전]
requirements_en: ["Windows 10 or 11, 64-bit", "Web version: a current version of Chrome, Edge, Firefox or Safari"]
order: 2.7
releases:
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

링크, 글자, 와이파이, 연락처, 전화·문자, 이메일을 QR코드로 만듭니다. 브라우저에서 [바로 쓰거나](/ko/qr/), 같은 기능의 Windows 프로그램을 받아 인터넷 없이 씁니다. 주소는 `hyot.dev`처럼 적어도 `https://`를 붙여 줍니다. 와이파이 QR코드를 휴대폰으로 읽으면 비밀번호를 치지 않고 연결됩니다.

### 여러 개 한꺼번에

엑셀에서 이름 칸과 주소 칸을 함께 복사해 붙여 넣으면 300개까지 한 번에 만듭니다. QR코드 아래에 이름을 넣을 수 있고, 파일도 그 이름으로 저장합니다. 모둠별 패들렛, 학생별 설문지, 물품 번호표를 만들 때 편합니다.

### 모양

- QR 색과 배경색을 고르고, 배경을 투명하게 할 수 있습니다.
- 무늬는 네모·둥글게·점, 모서리 무늬는 네모·둥글게·원 가운데 고릅니다.
- 가운데에 학교 마크 같은 로고를 넣고, 아래에 한두 줄 글자를 넣습니다.
- 만든 그림을 바로 다시 읽어 보고, 색이 연하거나 해서 읽히지 않을 것 같으면 알려 줍니다.

### 저장과 인쇄

- PNG, JPG, SVG로 저장하거나 그림을 복사해 한글 문서에 바로 붙여 넣습니다.
- A4 한 장에 1개부터 30개까지 나누어 인쇄하고, 자르는 선을 넣을 수 있습니다. 같은 QR코드를 한 장 가득 뽑을 수도 있습니다.

내용이 QR코드 안에 그대로 들어 있어 사용 기한이 없습니다. 입력한 내용은 기기 밖으로 나가지 않습니다.

### 설치와 실행 (Windows 프로그램)

1. 다운로드한 ZIP의 압축을 풀고 **QR코드 만들기.exe**를 실행합니다. 따로 설치할 것은 없습니다.
2. WebView2 런타임이 필요합니다. Windows 11과 대부분의 Windows 10에 들어 있습니다.

모양 설정은 이 PC에만 저장합니다. 데이터 위치: `%LOCALAPPDATA%\dev.hyot.qr\`

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다.
