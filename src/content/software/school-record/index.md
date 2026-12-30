---
name: School Record Helper
name_ko: 생활기록부 척척
tagline: 고등학교 생활기록부 특기사항을 쓰면서 기재요령에 맞는지 바로 확인하는 도구
tagline_en: Write Korean high school student records and check them against the official guidelines as you type
description_en: |-
  School Record Helper (생활기록부 척척) helps high school teachers in Korea write the comments in the school record (학교생활기록부). As you type, it marks words the 2026 guidelines do not allow, such as contest names, language test names and the name of your school, and shows the reason with the page number. It counts length the way NEIS does, 3 bytes for a Korean letter, and warns you when you go over.

  Homeroom, subject and club teachers each get their own lists. Drop in the Excel file you downloaded from NEIS, or fill in the blank form. Sentences repeated across students, classes or areas are pointed out, and one click gathers everything written about a student.

  Pick your school and it fills in the class list, subjects and school calendar from public NEIS data, so event dates can be checked. When a comment is ready, copy it and move to the next student, or save the whole class with the check results to Excel. Moving to another desk? Take your records along in a password-protected file and erase them from the old PC.

  Student names and comments stay on your PC. You can set a password to encrypt them. The app interface is in Korean.
category: classroom
platforms: [windows]
icon: ./icon.png
screenshots: [./main.png, ./table.png, ./person.png, ./roster.png, ./dark.png]
screenshot_titles: [쓰면서 바로 점검, 반 전체 한눈에, 한 학생 글 모아 보기, 엑셀 명단 넣기, 다크 모드]
screenshot_titles_en: [Checks as you type, The whole class at a glance, Everything about one student, Adding a class list, Dark theme]
requirements: [Windows 10·11 64비트]
requirements_en: ["Windows 10 or 11, 64-bit"]
order: 3.7
releases:
  - version: 1.5.0
    date: 2026-12-30
    channel: stable
    tag: school-record-v1.5.0
    notes:
      - "설정에 [다른 PC로 옮기기]를 넣었습니다. 자료를 비밀번호가 걸린 파일로 저장해 새 PC에서 열고, 이 PC의 자료는 지웁니다."
      - "첫 화면의 [쓰던 자료 가져오기]로 옮긴 파일을 엽니다. 새 PC에서도 같은 비밀번호로 바로 잠글 수 있습니다."
      - "칸에 적은 학생 이름과 글 일부가 이 PC의 자동 완성 기록(WebView2)에 암호화되지 않고 남던 문제를 고쳤습니다. 남아 있던 기록은 새 버전을 켤 때 지웁니다."
    notes_en:
      - "Added Move to another PC in Settings. Save your records to a password-protected file, open it on the new PC, then erase them from this one."
      - "Open the moved file from the first screen, and lock the new PC with the same password right away."
      - "Fixed student names and some text typed into fields being kept unencrypted in the WebView2 autofill history on the PC. The new version clears what was left when it starts."
    downloads:
      - type: portable
        filename: SchoolRecord_1.5.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/school-record-v1.5.0/SchoolRecord_1.5.0_x64.zip
        size: 4055611
        sha256: 2046aac3bc8f162a9ba007e50729c241bdbc89a9485e27f7eba086657153cb20
        arch: x64
      - type: portable
        lang: ko
        filename: SchoolRecord_1.5.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/school-record-v1.5.0/SchoolRecord_1.5.0_x64_ko.zip
        size: 4055631
        sha256: 9de6c63c14977b8201c6ad7e352f2e9d2bd82f0161c221870802d29e9976f57d
        arch: x64
  - version: 1.4.0
    date: 2026-12-30
    channel: stable
    tag: school-record-v1.4.0
    notes:
      - "첫 공개 버전입니다. 2026학년도 학교생활기록부 기재요령(고등학교)을 기준으로 점검하고 쪽수를 함께 알려 줍니다."
      - "담임, 교과, 동아리로 나누어 쓰고, 나이스에서 받은 명단 엑셀을 그대로 넣습니다."
      - "다른 반과 다른 영역까지 겹친 문장을 찾고, 한 학생의 글을 모아 봅니다."
      - "학교를 고르면 반, 과목, 학사일정을 나이스 공개 자료에서 가져옵니다."
      - "반 전체 글과 점검 결과를 엑셀로 저장하고, 새 학년이 되면 지난 글을 보관하고 새로 시작합니다."
    notes_en:
      - "First public release. Checks comments against the 2026 school record guidelines for high schools and shows the page number."
      - "Separate lists for homeroom, subjects and clubs, filled from the Excel files you download from NEIS."
      - "Finds sentences repeated in other classes and areas, and gathers everything written about one student."
      - "Pick your school to bring in its classes, subjects and calendar from public NEIS data."
      - "Save a whole class with the check results to Excel, and archive last year's records when a new school year starts."
    downloads:
      - type: portable
        filename: SchoolRecord_1.4.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/school-record-v1.4.0/SchoolRecord_1.4.0_x64.zip
        size: 4051633
        sha256: 0226157bdc0849a4f1cf3c66b40f1415d0008ccb5d496aaf65dadc2a15b23096
        arch: x64
      - type: portable
        lang: ko
        filename: SchoolRecord_1.4.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/school-record-v1.4.0/SchoolRecord_1.4.0_x64_ko.zip
        size: 4051653
        sha256: 84a1a4a630f7fc33bebe464e162c648fcb583e70dc3ddfbfa23b75ee31f729e9
        arch: x64
---

고등학교 학교생활기록부 특기사항을 쓰는 프로그램입니다. 글을 쓰면 교육부 「2026학년도 학교생활기록부 기재요령(고등학교)」에 맞지 않는 말을 바로 칠하고, 이유와 쪽수를 알려 줍니다. 다 쓴 글은 복사해서 나이스에 붙여 넣습니다.

### 점검

- 대회, 공인어학시험, 학교 이름, 기관 이름처럼 쓰면 안 되는 말
- 글자수(바이트). 공통과목은 1·2를 합쳐서 셉니다.
- 다른 학생, 다른 반, 다른 영역과 겹친 문장
- 영역마다 놓치기 쉬운 점을 기재요령 쪽수와 함께 안내

낱말과 형식을 찾아 주는 보조 기능입니다. 걸리지 않았다고 기재할 수 있다는 뜻은 아닙니다. 마지막에는 꼭 직접 확인해 주세요.

### 명단 넣기

나이스에서 받은 엑셀 파일을 창에 끌어다 놓으면 됩니다. 교과는 여러 반을 반마다 나누고, 동아리는 전체 명단에서 맡은 동아리만 고릅니다. 빈 양식을 받아 채워도 됩니다.

### 학교를 고르면

- 나이스 공개 자료에서 반과 과목을 눌러서 고릅니다.
- 글에 적은 행사 날짜를 학사일정과 견주고, 아직 쓰지 않은 우리 학년 행사를 보여 줍니다.
- 축제 이름을 글에 쓰면 알려 줍니다.

일반고, 자율고, 특목고, 특성화고, 마이스터고에서 쓸 수 있습니다. 공개 자료가 없는 학교는 반과 과목을 직접 적으면 됩니다.

### 정리와 보관

- 한 학생의 담임·교과·동아리 글을 한 창에 모아 봅니다.
- 반 전체를 엑셀로 저장하면 점검 결과와 기재요령 쪽수가 함께 들어갑니다.
- 새 학년이 되면 지난 글을 파일로 보관하고 새로 시작합니다.

### 자리를 옮길 때

1. 설정 › 비밀번호·백업의 **다른 PC로 옮기기**에서 비밀번호를 정해 파일로 저장합니다.
2. 새 PC에서 프로그램을 받아 켜고, 첫 화면의 **쓰던 자료 가져오기**로 파일을 엽니다.
3. 글이 모두 보이면 옛 PC에서 **이 PC에서 지우기**를 누릅니다. 명단, 글, 자동 백업을 모두 지웁니다.

### 설치와 실행

1. 다운로드한 ZIP의 압축을 풀고 **생활기록부 척척.exe**를 실행합니다. 따로 설치할 것은 없습니다.
2. WebView2 런타임이 필요합니다. Windows 11과 대부분의 Windows 10에 들어 있습니다. 없으면 받는 곳을 알려 줍니다.

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다.

### 개인정보

학생 이름과 쓴 글은 이 PC에만 저장하고 밖으로 보내지 않습니다. 인터넷은 새 버전 확인과 나이스 공개 자료(학교, 반, 시간표, 학사일정)를 받을 때만 씁니다. 여럿이 쓰는 PC라면 설정에서 비밀번호를 정해 주세요. 정하면 자료를 암호화합니다.

데이터 위치: `%APPDATA%\dev.hyot.ttobak\`
