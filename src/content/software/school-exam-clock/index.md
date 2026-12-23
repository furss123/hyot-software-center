---
name: School Exam Clock
name_ko: 학교 시험용 시계
tagline: 표준시 시계 옆에 지금 교시·과목과 남은 시간을 크게 띄우는 시험용 시계
tagline_en: An exam clock that shows the current period, subject and time left next to Korea Standard Time
merged_into: jeonggak
category: classroom
platforms: [windows]
order: 3.6
releases:
  - version: 1.2.0
    date: 2026-12-23
    channel: stable
    tag: jeonggak-v1.2.0
    notes:
      - "학교 시험용 시계를 정각에 합침. 아래 막대의 '시계 | 시험'(Ctrl+1, Ctrl+2)으로 화면을 바꿈"
      - "쓰던 학교 시험용 시계는 자동 업데이트로 정각이 되고, 넣어 둔 시간표와 설정을 이어받아 시험 화면으로 열림"
      - "마지막에 쓰던 화면으로 열림. 화면을 바꿔도 전체 화면과 맞춰 둔 표준시는 그대로 이어짐"
      - "프로그램을 켜 둔 채 PC를 꺼도, 받아 둔 새 버전을 다음에 켤 때 먼저 바꾸고 엶"
    notes_en:
      - "School Exam Clock is now part of Jeonggak. Switch between Clock and Exam from the toolbar (Ctrl+1, Ctrl+2)"
      - "Existing copies of School Exam Clock update into Jeonggak, keep the timetable and settings, and open on the exam screen"
      - "Opens on the screen you used last. Full screen and the synchronized time carry over when you switch"
      - "If you shut down the PC with the app still open, the downloaded update is applied the next time it starts"
    downloads:
      - type: portable
        filename: Jeonggak_1.2.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jeonggak-v1.2.0/Jeonggak_1.2.0_x64.zip
        size: 4061566
        sha256: b9168117f7672d5c8270c6f0603f5b0f8de2892c9e7bb58339c17c781becba70
        arch: x64
  - version: 1.0.2
    date: 2026-12-08
    channel: stable
    tag: school-exam-clock-v1.0.2
    notes:
      - 새 버전이 나오면 뒤에서 미리 받아 두고 알려 줌. [다시 시작]을 누르면 바로 바뀌고, [나중에]를 누르면 프로그램을 닫을 때 바뀜
      - "'일주일 동안 보지 않기'를 체크하면 7일 동안 알리지 않음"
      - 시험 화면에는 띄우지 않고 설정 창에서만 알림
    notes_en:
      - New versions now download in the background. Click Restart to update right away, or Later to update when you close the app
      - Check "Don't show for a week" to pause update notices for 7 days
      - Update notices appear only in Settings, never on the exam screen
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: SchoolExamClock_1.0.2_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/school-exam-clock-v1.0.2/SchoolExamClock_1.0.2_x64-setup.exe
        size: 5455194
        sha256: 0ecc64d52768696872784adfc8af416fa649595921697ea5446b6edc2f4e0b0e
        arch: x64
      - type: portable
        filename: SchoolExamClock_1.0.2_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/school-exam-clock-v1.0.2/SchoolExamClock_1.0.2_x64.zip
        size: 3914819
        sha256: 6469374efad3c1592406c16afde007d094fb0695424cf63cb1d5ce637cba1de4
        arch: x64
      - type: portable
        lang: ko
        filename: SchoolExamClock_1.0.2_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/school-exam-clock-v1.0.2/SchoolExamClock_1.0.2_x64_ko.zip
        size: 3921321
        sha256: 268dc7dece4b8b9fe7e613a2505e39be8f21107eb62f60e98325ea8938d7b9d5
        arch: x64
  - version: 1.0.1
    date: 2026-12-03
    channel: stable
    tag: school-exam-clock-v1.0.1
    notes:
      - 다음 시험 시간표에서 긴 과목 이름이 잘리지 않게
    notes_en:
      - Long subject names in the next exam day's timetable are no longer cut off
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: SchoolExamClock_1.0.1_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/school-exam-clock-v1.0.1/SchoolExamClock_1.0.1_x64-setup.exe
        size: 5435686
        sha256: 8a7a287d7daddf7e09425d438d57a29f9ad09e138cba19161ef3f3ba4df435bd
        arch: x64
      - type: portable
        filename: SchoolExamClock_1.0.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/school-exam-clock-v1.0.1/SchoolExamClock_1.0.1_x64.zip
        size: 3897188
        sha256: c93c54cf9495f6a21e190a1387b6cc0b57d787da8ad7e3082dfe670813bccfde
        arch: x64
  - version: 1.0.0
    date: 2026-12-03
    channel: stable
    tag: school-exam-clock-v1.0.0
    notes:
      - 첫 버전
      - 표준시 시계 옆에 지금 교시·과목·시각과 종료까지 남은 시간
      - 엑셀 양식 · 붙여 넣기로 시험 시간표 넣기
      - 시험이 끝나면 다음 시험 날 시간표
    notes_en:
      - First release
      - Current period, subject, exam time and the time left, next to Korea Standard Time
      - Enter the timetable with an Excel template or by pasting a table
      - After the day's exams, the next exam day's timetable
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: SchoolExamClock_1.0.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/school-exam-clock-v1.0.0/SchoolExamClock_1.0.0_x64-setup.exe
        size: 5435866
        sha256: 0cecb618942518b8f18da3b13f55383178d5018fb1c42dd102f39e2ca1c3ed3e
        arch: x64
      - type: portable
        filename: SchoolExamClock_1.0.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/school-exam-clock-v1.0.0/SchoolExamClock_1.0.0_x64.zip
        size: 3896894
        sha256: f28ec4133c8bffe1d946059811a4cfca6d5730161131e2ed1e15fcc9aa6fde97
        arch: x64
---

정각에 합쳐진 프로그램입니다. 이미 쓰는 PC가 정각 1.2.0으로 자동 업데이트하도록 이 파일과 1.2.0 항목을 그대로 둡니다. 1.2.0부터는 정각의 업데이트를 따릅니다.
