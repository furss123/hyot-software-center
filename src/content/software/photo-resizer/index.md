---
name: Photo Resizer
name_ko: 사진 용량 줄이기
tagline: 학생 증명사진을 나이스 기준 200KB 이하로 한꺼번에 줄이고 형식·크기·이름을 바꾸는 도구
tagline_en: Shrink a batch of student ID photos under 200 KB and change their format, size and file names
description_en: |-
  Photo Resizer shrinks a whole class of student ID photos in one go, so they fit the 200 KB limit for uploading to NEIS, Korea's school records system. Drop in photos or a whole folder, including iPhone HEIC photos, or paste copied photos with Ctrl+V, and every photo is brought under the target size: quality is lowered a little first, and the pixel size only if that is not enough. Each photo keeps the highest quality that still fits, and a JPG already under the target is left as it is, with only its camera data removed.

  Save as JPG, JPEG, PNG, WebP, BMP, GIF or TIFF, or keep each photo's own format. Crop to a 3×4 ID shape, a 3.5×4.5 passport shape or a square; click a photo to move the crop, zoom in or rotate it, with an oval guide for the face. Set a maximum width and height if you need one.

  Rename every photo at once: keep the original names, or number them from a starting number such as 10101, with optional text in front.

  Download everything as one ZIP file, or save straight into a folder in Chrome and Edge without overwriting files already there. If you close the window before saving converted photos, it asks first. Photos are processed only on your computer and are never uploaded, and converted photos carry no location or other camera data.

  Use it in the browser, or download the Windows program as a ZIP: unzip it and run PhotoResizer.exe, with nothing to install. The program works without an internet connection and saves straight into any folder. The web version is in Korean and English; the program is in Korean.
category: image
platforms: [windows, web]
web: photo
icon: ./icon.png
screenshots: [./main.png, ./adjust.png, ./start.png, ./dark.png]
screenshot_titles: [용량을 줄인 증명사진, 얼굴 위치 맞추기, 처음 화면, 다크 모드]
screenshot_titles_en: [ID photos under 200 KB, Adjusting the crop, Start screen, Dark theme]
requirements: [Windows 10·11 64비트, 웹 버전은 Chrome·Edge·Firefox·Safari 최신 버전]
requirements_en: ["Windows 10 or 11, 64-bit", "Web version: a current version of Chrome, Edge, Firefox or Safari"]
order: 2.5
releases:
  - version: 1.1.1
    date: 2026-12-31
    channel: stable
    tag: photo-resizer-v1.1.1
    notes:
      - "칸에 적은 글이 이 PC의 자동 완성 기록에 따로 남던 것을 고쳤습니다. 전에 쌓인 기록은 새 버전을 처음 켤 때 지웁니다."
    notes_en:
      - "Text you typed was also being kept in an autofill record on this PC. It no longer is, and the old record is deleted the first time you open this version."
    downloads:
      - type: portable
        filename: PhotoResizer_1.1.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/photo-resizer-v1.1.1/PhotoResizer_1.1.1_x64.zip
        size: 4549500
        sha256: 00c1ed9f4e70fbcb72e0035850b31728dbf12f1ec1b7e12e93469f9cd8d86b13
        arch: x64
      - type: portable
        lang: ko
        filename: PhotoResizer_1.1.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/photo-resizer-v1.1.1/PhotoResizer_1.1.1_x64_ko.zip
        size: 4549518
        sha256: 0586bfb695270cb0ce8f82555723039e4444be6a5323ecbb3c9f08daf5c98d3c
        arch: x64
  - version: 1.1.0
    date: 2026-12-23
    channel: stable
    tag: photo-resizer-v1.1.0
    notes:
      - "hyot.dev 프로그램들과 색, 단추, 글자 모양을 맞춰 화면을 새로 다듬었습니다."
      - "오른쪽 아래에 설정이 생겼습니다. 테마를 자동·밝게·어둡게 중에 고를 수 있습니다."
      - "설정에 업데이트 항목이 생겼습니다. 지금 버전을 보고, [업데이트 확인]을 눌러 새 버전을 바로 받을 수 있습니다. 받는 동안 진행률이 보입니다."
    notes_en:
      - "Refreshed look. Colors, buttons and text now match the other hyot.dev apps."
      - "New Settings at the bottom right, where you can choose the Auto, Light or Dark theme."
      - "Settings now has an Updates section. It shows your version, and Check for updates fetches a new one right away, with download progress."
    downloads:
      - type: portable
        filename: PhotoResizer_1.1.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/photo-resizer-v1.1.0/PhotoResizer_1.1.0_x64.zip
        size: 4549040
        sha256: 55e161c1c7b7ab119e7f58d8fdf17f3f7e8b503c1a65ce75eb26a955b69dd982
        arch: x64
      - type: portable
        lang: ko
        filename: PhotoResizer_1.1.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/photo-resizer-v1.1.0/PhotoResizer_1.1.0_x64_ko.zip
        size: 4549058
        sha256: 349962ee87498f555ca606c36988bb30f4f5dfcb98a6361c275cebdb1da530c2
        arch: x64
  - version: 1.0.5
    date: 2026-12-17
    channel: stable
    tag: photo-resizer-v1.0.5
    notes:
      - 시작 화면에서 사진 넣는 칸과 설정 칸이 창 높이만큼 채워져, 아래에 빈 공간이 길게 남지 않음. 안내 글은 창 맨 아래에 놓임
    notes_en:
      - On the start screen, the photo area and the settings panel now fill the window height, so no long empty space is left below. The notice sits at the bottom of the window
    downloads:
      - type: portable
        filename: PhotoResizer_1.0.5_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/photo-resizer-v1.0.5/PhotoResizer_1.0.5_x64.zip
        size: 4541156
        sha256: d1adc443dd6b9990fc9176faca7460f87d3e189d98babdff373b33176f9090a6
        arch: x64
      - type: portable
        lang: ko
        filename: PhotoResizer_1.0.5_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/photo-resizer-v1.0.5/PhotoResizer_1.0.5_x64_ko.zip
        size: 4541174
        sha256: 02bd4a3104f34cbaf88ee74ef00e74efc04352783ce3eb27073dec56dea1cf53
        arch: x64
  - version: 1.0.4
    date: 2026-12-14
    channel: stable
    tag: photo-resizer-v1.0.4
    notes:
      - 변환해 놓고 저장하지 않은 채 창을 닫으려 하면 먼저 물어봄. 저장한 뒤에는 묻지 않고 바로 닫힘
      - 파일 탐색기에서 복사한 사진이나 화면 캡처를 Ctrl+V로 붙여 넣을 수 있음
      - 저장 창과 폴더 고르기 창이 마지막으로 저장한 폴더에서 열림
      - 저장하지 않은 사진이 있는 동안에는 새 버전 알림을 띄우지 않음
    notes_en:
      - Closing the window with converted photos that have not been saved now asks first. After saving, it closes right away
      - Photos copied in File Explorer, or a screenshot, can be pasted with Ctrl+V
      - The save and folder dialogs open in the folder you last saved to
      - The new-version notice stays hidden while there are unsaved photos
    downloads:
      - type: portable
        filename: PhotoResizer_1.0.4_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/photo-resizer-v1.0.4/PhotoResizer_1.0.4_x64.zip
        size: 4547583
        sha256: 8f9d08b2246832be53cdfc3ebfcdf3357a844845aba449d944cf61cfd434653d
        arch: x64
  - version: 1.0.3
    date: 2026-12-14
    channel: stable
    tag: photo-resizer-v1.0.3
    notes:
      - 설정 칸 안의 스크롤을 없애 스크롤 막대가 하나만 생김. 설정 칸이 창보다 길면 페이지와 함께 움직이다가 변환·저장 단추가 보이는 곳에서 멈춤
      - 저장 단추를 자리가 있으면 나란히 놓아 설정 칸이 짧아짐
      - 사진이 늘어 스크롤 막대가 생겨도 화면이 옆으로 밀리지 않음
      - 위치 맞추기 창이 열려 있는 동안 뒤 화면이 스크롤되지 않음
    notes_en:
      - The settings panel no longer has a scroll bar of its own, so there is only one. When the panel is taller than the window, it moves with the page and stops where the Convert and Save buttons are in view
      - Save buttons sit side by side when there is room, so the settings panel is shorter
      - The layout no longer shifts sideways when the scroll bar appears
      - The page behind the framing window no longer scrolls while it is open
    downloads:
      - type: portable
        filename: PhotoResizer_1.0.3_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/photo-resizer-v1.0.3/PhotoResizer_1.0.3_x64.zip
        size: 4543897
        sha256: c61d711734017a65b45b3d8f61bd8f22564b45de11c0c55a53bd690fe37c1c2d
        arch: x64
  - version: 1.0.2
    date: 2026-12-11
    channel: stable
    tag: photo-resizer-v1.0.2
    notes:
      - 변환하지 못한 사진이 있어도 나머지는 바로 저장할 수 있고, [다시 시도] 단추로 다시 변환함
      - 읽을 수 없는 파일은 깨진 사진 그림으로 표시하고, 결과 안내에서도 따로 알려 줌
      - 변환한 사진마다 크기(픽셀)를 보여 줌
      - 투명한 곳이 없는 사진은 PNG로 더 크고 선명하게 저장하고, WebP 저장이 빨라짐
      - 창이 좁아도 설정 칸과 변환 단추가 사진 옆에 보이고, 위치 맞추기 창에서 틀 아래가 잘리던 문제를 고침
      - 목표 용량·크기 제한 칸에 범위를 벗어난 값을 넣으면 실제로 쓰는 값으로 고쳐 보여 줌
    notes_en:
      - Photos that fail to convert no longer block saving the rest, and a Retry button converts them again
      - Unreadable files show a broken-photo icon and are counted separately in the summary
      - Each converted photo shows its new size in pixels
      - Photos without transparency come out larger and sharper as PNG, and saving as WebP is faster
      - Settings and the Convert button stay beside the photos in narrow windows, and the crop frame is no longer cut off in short windows
      - Out-of-range values in the target size and size limit boxes are corrected to the value actually used
    downloads:
      - type: portable
        filename: PhotoResizer_1.0.2_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/photo-resizer-v1.0.2/PhotoResizer_1.0.2_x64.zip
        size: 4543848
        sha256: 3f192a64c2c4b2add810fb201b7ca36a419dd7365ea4eb326e5f8ed0162192d9
        arch: x64
  - version: 1.0.1
    date: 2026-12-11
    channel: stable
    tag: photo-resizer-v1.0.1
    notes:
      - 설정 칸을 짧게 정리. 명렬표로 이름 바꾸기와 저장 형식 설명을 뺌(원래 이름·번호 매기기는 그대로)
      - 프로그램 맨 위 제목 줄을 빼서 사진 칸을 넓힘
      - 폴더에 저장한 뒤 안내에 전체 경로 대신 폴더 이름만 보임
      - 이미 목표 용량보다 작은 JPG는 다시 저장하지 않고 원본 화질 그대로 둠(촬영 정보만 뺌)
      - 줄여야 하는 사진은 목표 용량 안에서 가장 높은 화질로 저장. 자르거나 돌린 작은 사진도 더 선명해짐
    notes_en:
      - A shorter settings panel. Renaming from a class list and the format notes are gone (original names and numbering stay)
      - The title bar at the top of the program is gone, leaving more room for photos
      - After saving to a folder, the message shows only the folder name instead of the full path
      - A JPG already under the target size is no longer saved again, so it keeps its original quality (only its camera data is removed)
      - Photos are saved at the highest quality that fits the target, so small photos you crop or rotate come out sharper
    downloads:
      - type: portable
        filename: PhotoResizer_1.0.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/photo-resizer-v1.0.1/PhotoResizer_1.0.1_x64.zip
        size: 4542798
        sha256: c6b0e1f4d074c1701dfbeb0afea41ec32dc337d3bfcdaaa01c091551b24daa75
        arch: x64
  - version: 1.0.0
    date: 2026-12-11
    channel: stable
    tag: photo-resizer-v1.0.0
    notes:
      - 첫 공개. 여러 장의 사진을 목표 용량(나이스 200KB 등) 이하로 한꺼번에 줄임
      - JPG, JPEG, PNG, WebP, BMP, GIF, TIFF로 저장. 아이폰 사진(HEIC)도 읽음
      - 증명사진 비율로 자르기, 사진마다 위치·확대·회전 맞추기, 최대 크기 지정
      - 원래 이름, 번호 매기기, 명렬표 붙여넣기로 파일 이름을 한 번에 바꿈
      - ZIP으로 한 번에 받거나 폴더에 바로 저장. 같은 이름의 파일은 덮어쓰지 않음
      - 설치 없이 쓰는 Windows 프로그램(ZIP)도 함께 공개
    notes_en:
      - First release. Shrink many photos under a target size (such as 200 KB for NEIS) at once
      - Save as JPG, JPEG, PNG, WebP, BMP, GIF or TIFF. Reads iPhone photos (HEIC)
      - Crop to ID shapes, adjust the crop, zoom and rotation per photo, and set a maximum size
      - Rename all photos by keeping their names, numbering them or pasting a class list
      - Download as one ZIP or save straight into a folder, never overwriting files with the same name
      - Also available as a Windows program (ZIP) that needs no installation
    downloads:
      - type: portable
        filename: PhotoResizer_1.0.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/photo-resizer-v1.0.0/PhotoResizer_1.0.0_x64.zip
        size: 4538412
        sha256: d2a271c2dc8f2788a4aec0ee57b8abfe5ebf942ae60244c1cdfab3c40da9c1fe
        arch: x64
---

학생들이 낸 증명사진을 나이스에 올릴 수 있게 한꺼번에 줄입니다. 사진을 끌어다 놓거나 폴더째 넣고(복사한 사진은 Ctrl+V로 붙여 넣어도 됩니다) **변환하기**를 누르면, 모든 사진이 목표 용량(기본 200KB) 이하가 됩니다. 먼저 화질을 조금씩 낮추고, 그래도 크면 사진 크기(픽셀)를 줄이며, 목표 용량 안에서 가장 높은 화질을 고릅니다. 이미 목표보다 작은 JPG는 다시 저장하지 않고 원본 그대로 둡니다(촬영 정보만 뺌). 브라우저에서 [바로 쓰거나](/ko/photo/), 같은 기능의 Windows 프로그램을 받아 인터넷 없이 씁니다.

### 저장 형식

- JPG, JPEG, PNG, WebP, BMP, GIF, TIFF 중에서 고르거나 사진마다 원래 형식을 그대로 둡니다.
- 아이폰에서 찍은 HEIC 사진도 읽어서 원하는 형식으로 바꿉니다.
- 투명한 PNG를 JPG로 바꾸면 배경을 흰색으로 채웁니다.

### 모양과 크기

- 3×4 증명사진, 3.5×4.5 여권 사진, 1:1 정사각형으로 자릅니다.
- 사진을 누르면 자를 위치, 확대, 회전을 사진마다 맞출 수 있습니다. 얼굴 자리를 점선으로 보여 줍니다.
- 최대 가로·세로(픽셀)를 정하면 비율을 지키며 줄입니다.

### 파일 이름

- **원래 이름**: 확장자만 바뀝니다.
- **번호 매기기**: 10101, 10102…처럼 시작 번호부터 차례로 붙입니다. 앞에 붙일 글자도 정할 수 있습니다.

### 저장

- 변환한 사진을 ZIP 파일 하나로 받거나, 고른 폴더에 바로 저장합니다(웹 버전은 Chrome·Edge). 폴더에 같은 이름의 파일이 있으면 덮어쓰지 않고 번호를 붙여 따로 저장합니다.
- 사진마다 따로 받을 수도 있습니다.
- 변환한 사진을 저장하지 않은 채 창을 닫으려 하면 먼저 물어봅니다.
- Windows 프로그램은 마지막으로 저장한 폴더에서 저장 창을 엽니다.

### 설치와 실행 (Windows 프로그램)

1. 다운로드한 ZIP의 압축을 풀고 **PhotoResizer.exe**를 실행합니다. 따로 설치할 것은 없습니다.
2. WebView2 런타임이 필요합니다. Windows 11과 대부분의 Windows 10에 들어 있습니다.

사진은 이 컴퓨터 안에서만 처리되며 어디에도 올라가지 않습니다. 변환한 사진에는 촬영 위치 같은 정보(EXIF)가 남지 않습니다. 프로그램 설정은 이 PC에만 저장합니다. 데이터 위치: `%LOCALAPPDATA%\dev.hyot.photo\`

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다.
