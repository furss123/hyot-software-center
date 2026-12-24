---
name: Cheokcheok
name_ko: 척척
tagline: 도면을 누르면 수량산출서와 내역서가 만들어지는 건축 물량 산출 도구
tagline_en: Click a drawing to build quantity takeoffs and cost estimates
description_en: |-
  Cheokcheok measures areas, lengths, walls and counts on DWG, DXF and PDF drawings and turns them into quantity takeoff and estimate workbooks with live formulas. AutoCAD is not required.

  Click inside a room and it follows the wall lines to find the area, treating door openings as closed. Drag the found outline to adjust it, split a room in two, or move drawing lines to another layer. Results can also be exported as a new DWG or DXF, with one layer per item.

  The ZIP contains a single self-contained executable, so no .NET installation is needed. The app interface is in Korean and updates itself when a new version is released.
category: etc
platforms: [windows]
icon: ./icon.png
requirements: [Windows 10·11 64비트]
requirements_en: ['Windows 10 or 11, 64-bit']
order: 11
unlisted: true
releases:
  - version: 1.3.1
    date: 2026-12-24
    channel: stable
    tag: cheokcheok-v1.3.1
    notes:
      - "첫 배포입니다. DWG·DXF·PDF 도면에서 면적, 길이, 벽, 개수를 재고 수량산출서와 내역서를 엑셀로 만듭니다."
      - "공간 찾기는 벽체와 문·창 레이어의 선만 보고, 문 자리는 닫힌 선으로 봅니다. 찾은 선은 끌어서 고치고 둘로 나눌 수 있습니다."
      - "도면 선을 골라 다른 레이어로 옮길 수 있고, CAD로 내보내면 새 도면에 들어갑니다."
      - "새 버전이 나오면 자동으로 받아 두고 알려 줍니다. … 메뉴의 업데이트 확인으로 바로 확인할 수도 있습니다."
    notes_en:
      - "First release. Measures areas, lengths, walls and counts on DWG, DXF and PDF drawings and builds Excel takeoffs and estimates."
      - "Room finding follows only wall, door and window layers and treats door openings as closed. Drag the outline to adjust it, or split a room in two."
      - "Move drawing lines to another layer; the change is included when you export to CAD."
      - "New versions are downloaded automatically. You can also check from the menu."
    downloads:
      - type: portable
        filename: Cheokcheok-1.3.1-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/cheokcheok-v1.3.1/Cheokcheok-1.3.1-win-x64.zip
        size: 53894533
        sha256: 7e19ce79425f8137d66398cec9c1140b1b9a26e9573f437664b4a31149a99dcb
        arch: x64
      - type: portable
        lang: ko
        filename: Cheokcheok_1.3.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/cheokcheok-v1.3.1/Cheokcheok_1.3.1_x64_ko.zip
        size: 53894525
        sha256: a149219a393d0bac46b067d18c6cfeda835aeb27ed8c63045e0147b34eea6c8a
        arch: x64
---

척척은 AutoCAD 도면(DWG, DXF)과 PDF 도면에서 면적·길이·개수를 재고, **수량산출서와 내역서**를 엑셀과 CAD 파일로 만드는 프로그램입니다. AutoCAD가 없어도 됩니다.

### 재기

- **공간 찾기**: 방 안쪽을 한 번 누르면 벽선을 따라 넓이와 둘레를 찾습니다. 벽체와 문·창 레이어의 선만 보고, 문 자리는 닫힌 선으로 봅니다.
- **찾은 선 고치기**: 선과 꼭짓점을 끌면 산출식의 값이 바로 바뀝니다. 붙어 나온 방은 두 점을 찍어 둘로 나눕니다.
- **도면 글자 읽기**: `A=2.8m2`, `L=3.2m, H=1.67m` 같은 글자를 누르면 산출식에 들어갑니다.
- **개수**: 같은 블록을 화면 안에서 한 번에 셉니다.
- **선 정리**: 필요 없는 선을 감추거나, 선을 골라 다른 레이어로 옮깁니다.

### 만들기

| 결과 | 내용 |
|---|---|
| 수량산출서 | 구분, 부위, 산출식, 개소와 합계. 수식이 살아 있는 엑셀 |
| 내역서 | 자재비·노무비·경비, 간접공사비, 단위절사, 부가세 |
| CAD 도면 | 잰 선과 값, 수량 집계표를 품목별 레이어로 넣은 새 DWG·DXF |
| 정산·기성·발주 | 당초와 변경의 증감, 회차별 청구 금액, 할증과 박스 수를 넣은 발주량 |

도면이 바뀌면 새 도면으로 교체해 바뀐 선을 색으로 보고, 다시 재야 할 줄만 확인할 수 있습니다.

### AI 연결

Claude 데스크톱 앱이나 구글 Antigravity에 연결하면, 열어 둔 도면을 말로 시켜 잴 수 있습니다. 연결했을 때만 도면에서 읽은 글자, 치수, 그림이 그 AI에 전해집니다.

### 설치와 실행

1. 다운로드한 ZIP의 압축을 풀고 **척척.exe**(영문판은 `Cheokcheok.exe`)를 실행합니다. 따로 설치할 것은 없습니다.
2. 도면 파일을 창에 끌어다 놓습니다.
3. 오른쪽 `+ 품목 추가`로 품목을 만들고 방 안쪽을 누릅니다.

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다.

새 버전이 나오면 뒤에서 받아 두고 알려 줍니다. 압축 파일 안에서 바로 열지 말고, 압축을 푼 폴더에서 실행해야 자동으로 바뀝니다.

원래 도면 파일은 바꾸지 않습니다. 잰 값은 도면의 표시와 함께 확인한 뒤 제출하세요.
