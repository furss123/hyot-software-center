---
name: Chaebi
name_ko: 채비
tagline: 일정·할 일·D-Day·메모를 한 화면에 모은 바탕화면 달력
tagline_en: A desktop calendar with events, to-dos, D-Days and notes in one window
description_en: |-
  Chaebi (채비, "getting ready") is a monthly calendar you keep open on your Windows desktop. Korean public holidays and substitute holidays are shown automatically, and events that span several days appear as one continuous bar. Events can have an end time and a short note, and can repeat every weekday (skipping public holidays), weekly, every two weeks, monthly or yearly. You can change or delete a single occurrence or the whole series. Events with a time bring up a small reminder in the corner of the screen, from the start time up to one hour before, and each event can have its own setting. A reminder can be put off for five minutes, and reminders wait while another program is in full screen. Reminders appear while Chaebi is open or in the tray. Press Ctrl+F to search events and to-dos and jump to the date. If you work at a school, you can connect it at the top of Settings to see its academic calendar from NEIS, Korea's education open data, in gray next to your own events. Only then are the school name, school codes and dates sent out.

  Each day has its own to-do list. Unfinished to-dos from earlier days can be moved to today with one click. D-Days are sorted by how soon they come, and those within seven days are highlighted. Notes support multiple tabs and pasted screenshots, and dragging a tab out of the notes panel opens it in its own window that can stay on top.

  Data is saved to a file on your PC and backed up automatically once a day. You can also save a backup file and load it on another PC. Choose a light, dark or blue theme, a text size from 80% to 150%, a clock style (standard, one line, analog or hidden) with 24-hour or AM/PM time, Sunday or Monday as the first day of the week, two event styles (bar or dot), and optional lunar dates. You can also make the window see-through so your wallpaper shows behind it. Drag the gaps between panels to resize the sidebar and the D-Day, to-do and notes panels, and drag a panel header to reorder them. You can choose which panels to show and place them on the left or right of the calendar, or hide them all and keep only the calendar. The app interface is in Korean.
category: classroom
platforms: [windows]
icon: ./icon.png
screenshots: [./main.png, ./event.png, ./settings.png, ./dark.png, ./blue.png]
screenshot_titles: [월간 달력과 사이드바, 일정 추가, 설정, 다크 테마, 블루 테마]
screenshot_titles_en: [Monthly calendar and sidebar, Adding an event, Settings, Dark theme, Blue theme]
requirements: [Windows 10·11 64비트]
requirements_en: [Windows 10 or 11, 64-bit]
order: 7
releases:
  - version: 2.13.0
    date: 2026-12-31
    channel: stable
    tag: chaebi-v2.13.0
    notes:
      - "학교 학사일정을 연결할 수 있어요. 설정 맨 위 [연결]에서 학교를 고르면 나이스 학사일정이 달력에 회색으로 보여요 (읽기만, 주 1회 새로 받기)"
      - "새로 설치해 처음 켜면 짧은 사용법 안내가 나와요. 이미 쓰고 있다면 설정의 [사용법 다시 보기]로 볼 수 있어요"
      - "일정, 할 일, 메모와 설정은 그대로예요"
    notes_en:
      - "You can connect your school: pick it with [연결] at the top of Settings and its academic calendar from NEIS appears in gray (read-only, refreshed weekly)"
      - "A short walkthrough appears the first time on a new install. If you already use Chaebi, open it with [사용법 다시 보기] in Settings"
      - "Your events, to-dos, memos and settings stay as they are"
    downloads:
      - type: portable
        filename: Chaebi_2.13.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.13.0/Chaebi_2.13.0_x64.zip
        size: 3741617
        sha256: 982caf777999038179d16860eac832f5227304a6923585b72e2017baaf2338a8
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.13.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.13.0/Chaebi_2.13.0_x64_ko.zip
        size: 3741617
        sha256: 68fd30617f0ea5e723833e66cecf9057d6d682b9914155f23e0e1efe59ea0702
        arch: x64
  - version: 2.12.3
    date: 2026-12-31
    channel: stable
    tag: chaebi-v2.12.3
    notes:
      - "일정, 할 일, 메모 이름 칸에 적은 글이 이 PC의 자동 완성 기록에 따로 남던 것을 고쳤어요. 전에 쌓인 기록은 새 버전을 처음 켤 때 지워요"
      - "일정, 할 일, 메모와 설정은 그대로예요"
    notes_en:
      - "Text typed into event, to-do and memo name fields was also being kept in an autofill record on this PC. It no longer is, and the old record is deleted the first time you open this version"
      - "Your events, to-dos, memos and settings stay as they are"
    downloads:
      - type: portable
        filename: Chaebi_2.12.3_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.12.3/Chaebi_2.12.3_x64.zip
        size: 3726652
        sha256: e00deb804516525d9a700046fbade66eb9ad018e6a83b7f0e3b044197ca8e967
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.12.3_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.12.3/Chaebi_2.12.3_x64_ko.zip
        size: 3726652
        sha256: 8b5c66dd6e87f4bb3df12ee61945247de7525428d32f2c3ce3f137d6edc88a01
        arch: x64
  - version: 2.12.2
    date: 2026-12-29
    channel: stable
    tag: chaebi-v2.12.2
    notes:
      - "모니터가 꺼졌다 켜지거나 컴퓨터를 켤 때 늦게 잡혀도, 창이 마지막에 있던 모니터로 돌아가요 (최대화한 창, 트레이에 숨긴 창 포함)"
      - "보조 모니터 없이 켜면 예전 크기로 뜨던 것을 고쳤어요. 마지막 크기와 최대화 상태를 그대로 써요"
      - "창을 옮기자마자 트레이로 보내면 자리가 남지 않던 것을 고쳤어요"
    notes_en:
      - "The window now returns to its last monitor even when a monitor wakes up or is detected late at startup (maximized and tray-hidden windows too)"
      - "Fixed: starting without the second monitor used an old size; the latest size and maximized state are now kept"
      - "Fixed: moving the window and sending it to the tray right away did not save its place"
    downloads:
      - type: portable
        filename: Chaebi_2.12.2_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.12.2/Chaebi_2.12.2_x64.zip
        size: 3726768
        sha256: 74d0dc991db913d774c0b17cc2808ac97a515051fb30a427ab081e6fa5bcb4e1
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.12.2_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.12.2/Chaebi_2.12.2_x64_ko.zip
        size: 3726768
        sha256: cb0e1a6f71d4f9bc930131093115e20a74096bbec81eeb8f5af47695fee5c56b
        arch: x64
  - version: 2.12.1
    date: 2026-12-29
    channel: stable
    tag: chaebi-v2.12.1
    notes:
      - "모니터 두 대를 쓸 때, 최대화한 창을 다른 모니터로 옮기면 다음에 켤 때 원래 모니터에 뜨던 것을 고쳤어요 (메모 분리 창도 같이)"
    notes_en:
      - "Fixed: with two monitors, a maximized window moved to the other monitor reopened on the old one (detached memo windows too)"
    downloads:
      - type: portable
        filename: Chaebi_2.12.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.12.1/Chaebi_2.12.1_x64.zip
        size: 3727587
        sha256: 6f01b0be6b98e51fac41d96d0ef471cb14b4c27bcd2f69f4340aca867d563a8e
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.12.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.12.1/Chaebi_2.12.1_x64_ko.zip
        size: 3727587
        sha256: 3ff4d1fb0d0c056a6b63b4b1e68b081b0fb712f54c139d144226d4cecd38a731
        arch: x64
  - version: 2.12.0
    date: 2026-12-24
    channel: stable
    tag: chaebi-v2.12.0
    notes:
      - "발표나 동영상이 전체 화면인 동안에는 일정 알림을 미뤘다가 끝난 뒤에 알려 줘요. 설정 › 알림에서 끌 수 있어요"
      - "알림에서 [5분 뒤 다시]를 누르면 5분쯤 뒤에 한 번 더 알려 줘요"
      - "일정에 끝나는 시각과 짧은 메모(장소·준비물)를 적을 수 있어요. 메모 내용으로도 검색돼요"
      - "평일 반복과 격주 반복이 생겼어요. 평일 반복은 공휴일을 건너뛰어요"
      - "시계 숫자 굵기, '날짜 크게' 시계, '채움' 일정 모양을 없앴어요. 쓰고 있었다면 기본 모양으로 바뀌어요"
      - "작은 창에서 글자를 크게 하면 카드가 창 아래로 잘리던 것을 고쳤어요"
      - "깨진 이모지가 섞이면 내용이 저장되지 않을 수 있던 것을 고쳤어요"
    notes_en:
      - "Reminders now wait while a presentation or video is in full screen, then appear when it ends. You can turn this off in Settings"
      - "A reminder can be put off for about five minutes"
      - "Events can have an end time and a short note, such as a place or things to bring. Search also looks in the notes"
      - "Events can repeat every weekday or every two weeks. Weekday events skip public holidays"
      - "Removed the clock weight setting, the big date clock and the fill event style. If you used one, it changes to the default"
      - "Fixed panels being cut off at the bottom of a small window with large text"
      - "Fixed a broken emoji being able to stop your data from being saved"
    downloads:
      - type: portable
        filename: Chaebi_2.12.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.12.0/Chaebi_2.12.0_x64.zip
        size: 3726941
        sha256: a5a9d93d11d0eeb7afd1e0764d157a30bcdfa1ac5ff8a015b64b45b893d5f7e3
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.12.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.12.0/Chaebi_2.12.0_x64_ko.zip
        size: 3726941
        sha256: 2e703d63702ed2b301476af978a2d554404237d6af3b3fd96986d299d5aefc03
        arch: x64
  - version: 2.11.0
    date: 2026-12-24
    channel: stable
    tag: chaebi-v2.11.0
    notes:
      - "시간을 정한 일정을 시작 전에 화면 오른쪽 아래 작은 창으로 알려 줘요. 처음에는 10분 전이고, 설정 › 알림에서 바꾸거나 끌 수 있어요. 일정마다 따로 정할 수도 있어요"
      - "위쪽 돋보기나 Ctrl+F로 일정과 할 일을 찾아요. 누르면 그 날짜로 가요"
      - "달력의 일정 모양을 막대·점·채움 중에서 골라요. 기본인 막대는 왼쪽 색 띠를 곧게 다듬었어요"
      - "창이 작거나 글자가 커서 '+N개'만 보이던 날에도 일정 제목이 하나는 보여요"
      - "글자 크기를 조절하는 동안 설정 창이 움직이지 않아요"
      - "다크·블루 테마의 일정 창에서 날짜·시간 고르기 아이콘이 거의 안 보이던 것을 고쳤어요"
      - "백업을 불러온 뒤 메모 칸에 예전 글이 남아 있던 것을 고쳤어요"
    notes_en:
      - "Events with a time now bring up a small reminder in the bottom-right corner before they start. The default is 10 minutes before; change it or turn it off in Settings, or set it for each event"
      - "Search events and to-dos with the magnifier at the top or Ctrl+F, and click a result to jump to its date"
      - "Choose how events look on the calendar: bar, dot or fill. The default bar now has a straight colored edge"
      - "Days that only showed a \"+N\" count on a small window or with large text now show at least one event title"
      - "The settings window no longer moves while you change the text size"
      - "Fixed the date and time picker icons being almost invisible in the event window in the dark and blue themes"
      - "Fixed the notes panel still showing the old text after loading a backup"
    downloads:
      - type: portable
        filename: Chaebi_2.11.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.11.0/Chaebi_2.11.0_x64.zip
        size: 3720922
        sha256: ce2259293231e15a8798f97e0e3b48e60a889c34f33543638fedbabe248048f6
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.11.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.11.0/Chaebi_2.11.0_x64_ko.zip
        size: 3720922
        sha256: d2cf82079ea0816a3bb82a26fefc78a03ca1b98e201b9150f7acefe630d28791
        arch: x64
  - version: 2.10.0
    date: 2026-12-24
    channel: stable
    tag: chaebi-v2.10.0
    notes:
      - "설정의 글자 크기를 투명도처럼 막대를 끌어 80~150% 사이에서 조절해요. 창이 작으면 화면이 넘치지 않는 만큼만 커져요"
      - "남에게 받은 백업 파일의 메모에 스크립트가 섞여 있어도 실행되지 않게 했어요"
      - "채비를 닫거나 PC가 갑자기 꺼질 때 마지막 저장이 빠지거나 저장 파일이 깨지지 않게 했어요"
    notes_en:
      - "Text size is now a slider from 80% to 150%, like transparency. On a small window it grows only as far as the layout fits"
      - "Scripts hidden in notes inside a backup file from someone else can no longer run"
      - "Closing Chaebi or losing power is much less likely to drop the last change or damage the data file"
    downloads:
      - type: portable
        filename: Chaebi_2.10.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.10.0/Chaebi_2.10.0_x64.zip
        size: 3706989
        sha256: 39da2471216ddc8dcaf4afc2e52f12523aebe4c641c023ba70d2d82ce769615f
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.10.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.10.0/Chaebi_2.10.0_x64_ko.zip
        size: 3706989
        sha256: ff2f136f79c3d316b1b1efc56866abfced47ddefb79a287d18c1c5503015f2cb
        arch: x64
  - version: 2.9.2
    date: 2026-12-23
    channel: stable
    tag: chaebi-v2.9.2
    notes:
      - "설정 맨 아래에 업데이트 항목이 생겼어요. 지금 버전을 보고, [업데이트 확인]을 눌러 새 버전을 바로 받을 수 있어요"
    notes_en:
      - "Settings now ends with an Updates section. It shows your version, and Check for updates fetches a new one right away"
    downloads:
      - type: portable
        filename: Chaebi_2.9.2_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.9.2/Chaebi_2.9.2_x64.zip
        size: 3706240
        sha256: fce883ef82969b537f205d96cda67ad1043dd473bc2aa4c9c4a3d9d447ae623b
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.9.2_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.9.2/Chaebi_2.9.2_x64_ko.zip
        size: 3706240
        sha256: 3a1f46c2b2887adb9661532251f00526698edef9a5268d3d0c12002be63afa24
        arch: x64
  - version: 2.9.1
    date: 2026-12-23
    channel: stable
    tag: chaebi-v2.9.1
    notes:
      - "채비를 켜 둔 채 PC를 꺼도, 받아 둔 새 버전을 다음에 켤 때 먼저 바꾸고 열어요"
      - "새 버전을 이어서 받지 못하면 홈페이지에서 받을 수 있게 알려 줘요"
    notes_en:
      - "If you shut down the PC with Chaebi still open, the downloaded update is applied the next time it starts"
      - "If an update can't be downloaded repeatedly, Chaebi points you to the website"
    downloads:
      - type: portable
        filename: Chaebi_2.9.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.9.1/Chaebi_2.9.1_x64.zip
        size: 3704176
        sha256: acfe2f08e4b15d79002168e3df991ecb93bedb92b1408c8af0e92c18d9505577
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.9.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.9.1/Chaebi_2.9.1_x64_ko.zip
        size: 3704176
        sha256: 3bdf027fef19e46829390b24a2a6d938f6108668e53edefd4d45e8c35472b545
        arch: x64
  - version: 2.9.0
    date: 2026-12-18
    channel: stable
    tag: chaebi-v2.9.0
    notes:
      - 라이트·다크·블루 테마 색을 다듬었어요. 달력 일정 막대 왼쪽에 일정 색 띠가 생겨 색이 더 잘 구분돼요
      - 다크·블루 테마에서 지난달·다음달 날짜 칸을 어둡게 해서 이번 달과 바로 구분돼요
      - 다크·블루 테마에서 테마·글자 크기 같은 선택 단추의 고른 칸이 또렷하게 보여요
      - 블루 테마의 일정 창에서 고른 색이 잘 안 보이던 것을 고쳤어요
    notes_en:
      - Refined the light, dark and blue themes. Event bars now have a colored edge so colors are easier to tell apart
      - In the dark and blue themes, days outside the current month are shaded darker
      - In the dark and blue themes, the selected option in choice buttons such as theme and text size stands out clearly
      - Fixed the selected color being hard to see in the event window in the blue theme
    downloads:
      - type: portable
        filename: Chaebi_2.9.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.9.0/Chaebi_2.9.0_x64.zip
        size: 3702738
        sha256: 3e9e9f5307bb312562876d206d00e2a79a72439098ede7e93872cf451d7ff7c0
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.9.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.9.0/Chaebi_2.9.0_x64_ko.zip
        size: 3702738
        sha256: 48392b8e65953511b74a4ee28e7a7cd51e72107e64537aa46620e0484efb6186
        arch: x64
  - version: 2.8.0
    date: 2026-12-18
    channel: stable
    tag: chaebi-v2.8.0
    notes:
      - 반복 일정을 넣을 수 있어요. 매주(같은 요일)·매월(같은 날)·매년(생일·기념일)을 고르고, 끝나는 날을 정하거나 계속 반복해요
      - 반복 일정을 고치거나 지울 때 '이 일정만'과 '모두' 중에서 골라요. 지운 일정은 알림의 되돌리기로 다시 살려요
      - 매월 31일처럼 그 날이 없는 달에는 그달 마지막 날에, 2월 29일은 평년에 2월 28일에 보여요
    notes_en:
      - Repeating events - weekly (same weekday), monthly (same date) or yearly (birthdays and anniversaries), with an optional end date
      - When you edit or delete a repeating event, choose this event only or all events. Deleted events can be restored with Undo
      - Monthly events on the 29th to 31st fall on the last day of shorter months, and February 29 falls on February 28 in common years
    downloads:
      - type: portable
        filename: Chaebi_2.8.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.8.0/Chaebi_2.8.0_x64.zip
        size: 3707038
        sha256: 9b30307cc1f9cde695127920b09156bf4aedebb1ca5796cad550c988fa5cdcba
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.8.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.8.0/Chaebi_2.8.0_x64_ko.zip
        size: 3707038
        sha256: 27912aa672aa2fe71679c9e56d0df35a1e32194b70fffe97d2fc84d4d7dd2831
        arch: x64
  - version: 2.7.1
    date: 2026-12-18
    channel: stable
    tag: chaebi-v2.7.1
    notes:
      - 설정에서 카드를 모두 꺼 둔 상태에서도 '달력 왼쪽·오른쪽'을 미리 골라 둘 수 있어요
      - 설정 카드 항목의 불필요한 안내 문구를 지웠어요
    notes_en:
      - You can now pick Calendar left or right in Settings even while every panel is turned off
      - Removed unnecessary hint text from the panels settings
    downloads:
      - type: portable
        filename: Chaebi_2.7.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.7.1/Chaebi_2.7.1_x64.zip
        size: 3704658
        sha256: 1be30a890ea52a4dacd66c07acd66a01c0d8450baa526e747bea51dfc1d3232e
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.7.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.7.1/Chaebi_2.7.1_x64_ko.zip
        size: 3704658
        sha256: 14bba0757eb0af70c16ba1ae2f6cce79ba8b9a07462f5d58f61b896221f8b7f4
        arch: x64
  - version: 2.7.0
    date: 2026-12-18
    channel: stable
    tag: chaebi-v2.7.0
    notes:
      - 맨 위 시계 모양을 고를 수 있어요. 기본·한 줄·날짜 크게·아날로그·숨김 중에 고르고 초·요일·연도·음력 표시와 숫자 굵기도 정해요
      - 지운 할 일·일정·D-Day를 알림의 되돌리기 단추로 다시 살려요
      - 날짜별 자동 백업을 최근 7일치 남겨요. 백업 불러오기를 누르면 그 폴더가 열려요
      - PageUp·PageDown 키나 달력 위 마우스 휠로 달을 넘기고, Home 키로 오늘로 가요
      - 시계 초가 정확히 1초마다 바뀌어요
    notes_en:
      - "Choose the clock style at the top: standard, one line, big date, analog or hidden, with seconds, weekday, year, lunar date and digit weight options"
      - Deleted to-dos, events and D-Days can be brought back with Undo in the notice
      - Daily automatic backups are kept for the last 7 days, and Load backup opens that folder
      - Move between months with Page Up, Page Down or the mouse wheel over the calendar, and press Home for today
      - The clock now ticks exactly on each second
    downloads:
      - type: portable
        filename: Chaebi_2.7.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.7.0/Chaebi_2.7.0_x64.zip
        size: 3704503
        sha256: fa72e38871d422e5f1edf2d5f83f9d5f882306ea9b8a57c78b454a5cb68214a0
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.7.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.7.0/Chaebi_2.7.0_x64_ko.zip
        size: 3704503
        sha256: 5f676ee2566e7cc260eb3b4f0aeecbc1859858fdaa7db893b1e3fbda7aa30dfb
        arch: x64
  - version: 2.6.2
    date: 2026-12-18
    channel: stable
    tag: chaebi-v2.6.2
    notes:
      - 달력 칸 구분선을 아주 조금 더 두껍게 해서 칸이 더 또렷하게 나뉘어 보여요
    notes_en:
      - Calendar cell borders are slightly thicker, so the cells are easier to tell apart
    downloads:
      - type: portable
        filename: Chaebi_2.6.2_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.6.2/Chaebi_2.6.2_x64.zip
        size: 3693741
        sha256: 91e3ee2a84cd54f3d650b9ad2d8e32a6ce58bae3d334f8c0178e33f7f44a99db
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.6.2_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.6.2/Chaebi_2.6.2_x64_ko.zip
        size: 3693741
        sha256: c0fe21ae84373257afb696fb6d7836329a1d9051a0d5f19d74196b57bab0a236
        arch: x64
  - version: 2.6.1
    date: 2026-12-18
    channel: stable
    tag: chaebi-v2.6.1
    notes:
      - 맨 위 시계의 날짜·구분선을 숫자와 세로 가운데로 다시 맞춤
      - 달력 칸 구분선을 라이트·다크·블루 모두 또렷하게 하고 요일 줄에 옅은 바탕을 넣음
      - 오른쪽 위 X를 누르면 끝나지 않고 트레이 아이콘으로 감. 트레이 아이콘을 왼쪽 클릭하면 열리고, 오른쪽 클릭 메뉴에서 열기·끝내기를 고름
    notes_en:
      - The date and divider next to the clock are vertically centered on the digits again
      - Calendar cell borders are clearer in the light, dark and blue themes, and the weekday row has a soft tint
      - The X button now sends the window to the tray icon instead of quitting. Left-click the tray icon to open it; right-click for Open and Quit
    downloads:
      - type: portable
        filename: Chaebi_2.6.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.6.1/Chaebi_2.6.1_x64.zip
        size: 3701085
        sha256: 140319a632fe06897a129888d501b5afc5e89977847221c854005eb08dc7e7d7
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.6.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.6.1/Chaebi_2.6.1_x64_ko.zip
        size: 3701085
        sha256: becf2154759362c1769912ff0e3feb2e1027170a042dc2794582a235323f59d8
        arch: x64
  - version: 2.6.0
    date: 2026-12-18
    channel: stable
    tag: chaebi-v2.6.0
    notes:
      - 설정 › 카드에서 보일 카드(D-Day·오늘 일정·메모)를 고르고, 카드 칸을 달력 왼쪽이나 오른쪽에 둘 수 있게 함. 카드를 모두 끄면 달력만 보임
      - 직접 바꾼 카드 순서에서 끌다가 Esc를 누르면 기본 순서로 돌아가던 문제 고침
    notes_en:
      - In Settings › Cards, choose which panels to show (D-Day, today and notes) and place them on the left or right of the calendar. Turn them all off to see only the calendar
      - Fixed a custom panel order resetting to the default when Esc was pressed while dragging a panel
    downloads:
      - type: portable
        filename: Chaebi_2.6.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.6.0/Chaebi_2.6.0_x64.zip
        size: 3659492
        sha256: 64d1fe8b63c1a5780c771a35598626913bf09399bb8d8cfcd71c29af97c7d74e
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.6.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.6.0/Chaebi_2.6.0_x64_ko.zip
        size: 3659492
        sha256: 810db55d037df502d882006a793a956780d0693c1e7da44099cfb5c2573f9a92
        arch: x64
  - version: 2.5.1
    date: 2026-12-17
    channel: stable
    tag: chaebi-v2.5.1
    notes:
      - 맨 위 시계(시각·구분선·날짜)를 왼쪽 칸 폭의 가운데로 옮기고, 날짜 두 줄을 시각과 세로 가운데로 맞춤
    notes_en:
      - The clock at the top (time, divider and date) is now centered across the left column, and the two date lines are vertically centered against the time
    downloads:
      - type: portable
        filename: Chaebi_2.5.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.5.1/Chaebi_2.5.1_x64.zip
        size: 3658795
        sha256: aa49e60e961a48c7170141617bf551df2cf296e65320f354deb6965fbcac5da3
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.5.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.5.1/Chaebi_2.5.1_x64_ko.zip
        size: 3658795
        sha256: 51d2de746bf374dc6fedb7c347a4a408b1a85b5cd1109204fe9f9ab9f6d2fd4f
        arch: x64
  - version: 2.5.0
    date: 2026-12-17
    channel: stable
    tag: chaebi-v2.5.0
    notes:
      - 왼쪽 카드(D-Day·할 일·메모)의 위아래 순서를 끌어서 바꿀 수 있게 함. 카드 머리글의 빈 곳이나 마우스를 올리면 나타나는 위쪽 가운데 손잡이를 잡고 끌면 다른 카드가 비켜서고, Esc로 취소하고, 손잡이를 두 번 클릭하면 기본 순서로 돌아감
    notes_en:
      - You can now reorder the left cards (D-Day, to-dos, notes) by dragging. Drag an empty part of a card header, or the handle that appears at the top center on hover. The other cards slide out of the way, Esc cancels, and double-clicking the handle restores the default order
    downloads:
      - type: portable
        filename: Chaebi_2.5.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.5.0/Chaebi_2.5.0_x64.zip
        size: 3658708
        sha256: ad4a3888850c33676448fa7dd2829a235ef4b6606150c55abae709042eceabf3
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.5.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.5.0/Chaebi_2.5.0_x64_ko.zip
        size: 3658708
        sha256: 781279def804e8976a51747df3d9c900df0623ddb5c60cdcdbf6cd437fabf3dc
        arch: x64
  - version: 2.4.2
    date: 2026-12-17
    channel: stable
    tag: chaebi-v2.4.2
    notes:
      - 설정의 데이터 항목에서 불필요한 설명 문구를 없앰
    notes_en:
      - Removed an unnecessary description from the Data section in Settings
    downloads:
      - type: portable
        filename: Chaebi_2.4.2_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.4.2/Chaebi_2.4.2_x64.zip
        size: 3657602
        sha256: 6991597c110253296bd3bfaf08b303e282ac342848da8d9bd427063f8e576149
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.4.2_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.4.2/Chaebi_2.4.2_x64_ko.zip
        size: 3657602
        sha256: 8329fb71d09dbfd1bd71eb41a20e795a73bcc49cbd55c0722db7a05052335183
        arch: x64
  - version: 2.4.1
    date: 2026-12-17
    channel: stable
    tag: chaebi-v2.4.1
    notes:
      - 맨 위 시계를 새로 배치함. 시각을 크게, 그 옆에 날짜(월·일)와 요일을 두 줄로 묶어 같은 기준선에 맞추고 구분선을 둠. 날짜 글자는 시각 숫자 높이에 맞춤
      - 12시간 표기에서는 오전·오후와 초를 시각 옆에 쌓아 숫자 높이에 맞춤
    notes_en:
      - The clock at the top is laid out again. The time stays large, with the date and weekday stacked in two lines next to it on the same baseline and a thin divider between them. The date text is sized to the height of the clock digits
      - With the AM/PM clock, AM/PM and seconds are stacked beside the time at the height of the digits
    downloads:
      - type: portable
        filename: Chaebi_2.4.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.4.1/Chaebi_2.4.1_x64.zip
        size: 3657703
        sha256: 84bdecf7c16ee6a97fd55a1b8aa62ba0a4508e520c0554eefae5932fe1b33a1a
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.4.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.4.1/Chaebi_2.4.1_x64_ko.zip
        size: 3657703
        sha256: 24c912403a9ab6681e5772c07e60863a67237048ff628a4f95baaeac030e0a32
        arch: x64
  - version: 2.3.2
    date: 2026-12-10
    channel: stable
    tag: chaebi-v2.3.2
    notes:
      - 앱 아이콘 뒤의 어두운 네모 배경을 없애 투명하게 바꿈. 작업 표시줄·바탕화면·시작 메뉴에서 달력 모양만 보임
    notes_en:
      - The app icon no longer has a dark square behind it. The taskbar, desktop and Start menu now show only the calendar shape
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Chaebi_2.3.2_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.3.2/Chaebi_2.3.2_x64-setup.exe
        size: 5154534
        sha256: f94c5cdd7da0ad933ef07545d96a3ef0a3ca7416a09e7e31b59bacb06c84cccb
        arch: x64
      - type: installer
        label: 오프라인 설치 파일 (WebView2 포함)
        label_en: Offline installer (includes WebView2)
        filename: Chaebi_2.3.2_x64-offline-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.3.2/Chaebi_2.3.2_x64-offline-setup.exe
        size: 301963840
        sha256: 2d122e4fb98054d94b892dbe36cd7cadef9c02bf6274c145e71d28151792b179
        arch: x64
      - type: portable
        filename: Chaebi_2.3.2_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.3.2/Chaebi_2.3.2_x64.zip
        size: 3650241
        sha256: 4c6eecbc08b8ee3c88de4186044e533f6c77dbe9d82375cc54826841073c163b
        arch: x64
      - type: portable
        lang: ko
        filename: Chaebi_2.3.2_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.3.2/Chaebi_2.3.2_x64_ko.zip
        size: 3650241
        sha256: 62f6382caa1bf436c448c2104bf373ca754941c35444b61f41563626243b8567
        arch: x64
  - version: 2.3.1
    date: 2026-12-09
    channel: stable
    tag: chaebi-v2.3.1
    notes:
      - 투명도를 올렸을 때 글자 가장자리가 번져 보이던 것을 고침. 글자는 늘 또렷하게, 대신 흐린 보조 글자(날짜·시간 등)가 투명할수록 진해져서 바탕화면 위에서도 잘 읽힘
    notes_en:
      - Text no longer looks blurry around the edges at higher transparency. Text stays sharp, and lighter secondary text such as dates and times gets stronger as transparency goes up so it stays readable on the desktop
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Chaebi_2.3.1_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.3.1/Chaebi_2.3.1_x64-setup.exe
        size: 5155010
        sha256: 4e9eddea10a50c3e25e01edad707aa48573d0a1f0598cc85393abb99fc7ad7d1
        arch: x64
      - type: installer
        label: 오프라인 설치 파일 (WebView2 포함)
        label_en: Offline installer (includes WebView2)
        filename: Chaebi_2.3.1_x64-offline-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.3.1/Chaebi_2.3.1_x64-offline-setup.exe
        size: 301964602
        sha256: 1bcb833b23be2c551872384a3701caac8c157a87ae08b8b40c399933afc218fa
        arch: x64
      - type: portable
        filename: Chaebi_2.3.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.3.1/Chaebi_2.3.1_x64.zip
        size: 3650393
        sha256: 5706b6016e20a2c31f82d9881d8a4c1c0f9ae4a68aa9021bcdb6fc31929b5d4f
        arch: x64
  - version: 2.3.0
    date: 2026-12-09
    channel: stable
    tag: chaebi-v2.3.0
    notes:
      - 설정 › 화면에 투명도(0~90%) 추가. 창 바탕과 칸만 옅어지고 글자·일정은 그대로라 바탕화면 위에 띄워 두기 좋음. 메모 창도 같이 바뀜
      - 블루 테마 추가 - 깊은 파랑 바탕에 유리 같은 반투명 칸 (테마는 시스템·라이트·다크·블루)
      - 맨 위 날짜와 월 제목이 시계보다 커 보이던 것을 고침. 한글 높이를 시각 숫자 높이에 맞춤
      - 켤 때 잠깐 다른 테마로 번쩍이지 않고 처음부터 고른 테마·투명도로 뜸
    notes_en:
      - Added Transparency (0-90%) under Settings > Display. Only the window background and panels fade; text and events stay solid, so it sits nicely on the desktop. Detached note windows follow too
      - Added a Blue theme with a deep blue background and glass-like panels (themes are now System, Light, Dark and Blue)
      - The date and month title at the top no longer look bigger than the clock. Korean text now matches the height of the clock digits
      - The app now opens in your chosen theme and transparency without briefly flashing a different look
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Chaebi_2.3.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.3.0/Chaebi_2.3.0_x64-setup.exe
        size: 5154476
        sha256: f4f7c417336cb9d04e5b31e2d96d86d8de35eca249f29519efa65ff77df83f26
        arch: x64
      - type: installer
        label: 오프라인 설치 파일 (WebView2 포함)
        label_en: Offline installer (includes WebView2)
        filename: Chaebi_2.3.0_x64-offline-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.3.0/Chaebi_2.3.0_x64-offline-setup.exe
        size: 301965357
        sha256: 3a6344b7df9d59a21dd3861206a2a7b777b4419395db476df50bc54f8a0d2bce
        arch: x64
      - type: portable
        filename: Chaebi_2.3.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.3.0/Chaebi_2.3.0_x64.zip
        size: 3650544
        sha256: 02f48556fe2f03312a3729221cb8e9e5a55949890ec6a4f32d4d338258b405fb
        arch: x64
  - version: 2.2.0
    date: 2026-12-08
    channel: stable
    tag: chaebi-v2.2.0
    notes:
      - Windows를 시작할 때 창이 마지막 위치·크기로 뜨도록 보강. 모니터 구성마다 따로 기억하고, 보조 모니터가 늦게 켜져도 원래 자리로 옮김
      - 메모 탭을 끌어 순서를 바꾸고, 메모 칸 밖으로 끌어내면 놓은 자리에 메모 창이 열림
      - "맨 위 시계는 시각을 왼쪽에, 날짜를 '12월 8일 (화)'처럼 같은 크기로 오른쪽에 표시. 월 이동은 가운데로 옮기고 월 제목을 누르면 오늘로 감"
      - 설정 추가 - 시계(24시간/오전·오후, 초 표시), 한 주의 시작(일요일/월요일), 음력 날짜 표시
      - 전체 글자 크기를 읽기 편하게 다듬음
      - 처음 설치하면 Windows 시작할 때 자동 실행이 켜짐 (설정에서 끌 수 있음)
    notes_en:
      - The window now reliably opens at its last position and size when Windows starts. Positions are remembered per monitor setup, and the window moves back if a second monitor turns on late
      - Drag note tabs to reorder them, or drag a tab out of the notes panel to open it in its own window where you drop it
      - The clock shows the time on the left and the date, such as "12월 8일 (화)", at the same size on the right. Month navigation is centered, and clicking the month title goes back to today
      - New settings - 24-hour or AM/PM clock, show seconds, week starts on Sunday or Monday, lunar dates
      - Text sizes across the app are tuned for easier reading
      - Start with Windows is turned on for new installs (you can turn it off in Settings)
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Chaebi_2.2.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.2.0/Chaebi_2.2.0_x64-setup.exe
        size: 5153188
        sha256: de4d9e8fa1a6b055883d42d1fa3bad933e5d2938fdfdb520d3d86bee1d6c739c
        arch: x64
      - type: installer
        label: 오프라인 설치 파일 (WebView2 포함)
        label_en: Offline installer (includes WebView2)
        filename: Chaebi_2.2.0_x64-offline-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.2.0/Chaebi_2.2.0_x64-offline-setup.exe
        size: 301964298
        sha256: 446a893f424071f0a810ad48f086e8db053c5b99cddffbc4c32e213a617b936c
        arch: x64
      - type: portable
        filename: Chaebi_2.2.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.2.0/Chaebi_2.2.0_x64.zip
        size: 3649505
        sha256: 961d01a83e4ad6d85fbc9766df43673d00f226e242b70d0ac73da64f8ecd9193
        arch: x64
  - version: 2.1.7
    date: 2026-12-08
    channel: stable
    tag: chaebi-v2.1.7
    notes:
      - 새 버전이 나오면 뒤에서 미리 받아 두고 알려 줌. [다시 시작]을 누르면 바로 바뀌고, [나중에]를 누르면 프로그램을 닫을 때 바뀜
      - "'일주일 동안 보지 않기'를 체크하면 7일 동안 알리지 않음"
      - 설치 없이 쓰는 포터블(zip) 파일 추가
    notes_en:
      - New versions now download in the background. Click Restart to update right away, or Later to update when you close the app
      - Check "Don't show for a week" to pause update notices for 7 days
      - Added a portable zip that runs without installing
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Chaebi_2.1.7_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.1.7/Chaebi_2.1.7_x64-setup.exe
        size: 5144997
        sha256: a4eb7bbbc89e002cd1101556d4778c366449e43a0fb8b117bab9846964657d42
        arch: x64
      - type: installer
        label: 오프라인 설치 파일 (WebView2 포함)
        label_en: Offline installer (includes WebView2)
        filename: Chaebi_2.1.7_x64-offline-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.1.7/Chaebi_2.1.7_x64-offline-setup.exe
        size: 301955353
        sha256: d995cf1347b66e86b641a3dc8d70b93d98f836537dc1fb53c1ea6dc836d2f4e7
        arch: x64
      - type: portable
        filename: Chaebi_2.1.7_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.1.7/Chaebi_2.1.7_x64.zip
        size: 3631782
        sha256: 552775e18bef090541cac6d6d55341533c288f289c6f3e083ad8951c1f55bac2
        arch: x64
  - version: 2.1.6
    date: 2026-12-01
    channel: stable
    tag: chaebi-v2.1.6
    notes:
      - Windows를 시작할 때 마지막으로 둔 위치와 크기(최대화 포함)로 창이 뜨도록 수정
      - 창을 옮기거나 크기를 바꾸면 바로 저장해, 앱을 닫지 않고 컴퓨터를 꺼도 위치와 크기 유지 (떼어 낸 메모 창 포함)
    notes_en:
      - The window now opens at its last position and size (including maximized) when Windows starts
      - Position and size are saved as soon as you move or resize a window, so they are kept even if the PC is turned off with the app still open (detached notes too)
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Chaebi_2.1.6_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.1.6/Chaebi_2.1.6_x64-setup.exe
        size: 5124910
        sha256: c9398803888f30e199570263c7f0a70cab4addf647a562be294f7f810f7e44c7
        arch: x64
      - type: installer
        label: 오프라인 설치 파일 (WebView2 포함)
        label_en: Offline installer (includes WebView2)
        filename: Chaebi_2.1.6_x64-offline-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.1.6/Chaebi_2.1.6_x64-offline-setup.exe
        size: 301561639
        sha256: 50b403568d3358aab97a5b5b90fb0aff906e0a4b64157992ca23dd3dabda64ef
        arch: x64
  - version: 2.1.5
    date: 2026-11-30
    channel: stable
    tag: chaebi-v2.1.5
    notes:
      - 카드 사이 빈틈을 마우스로 끌어 왼쪽 칸 너비와 D-Day·할 일·메모 칸 높이 조절
      - 빈틈을 두 번 클릭하면 원래 크기로 돌아가고, 정한 크기는 다음에 켤 때도 유지
    notes_en:
      - Drag the gaps between panels to resize the sidebar and the D-Day, to-do and notes panels
      - Double-click a gap to restore the default size; your sizes are kept the next time you open the app
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Chaebi_2.1.5_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.1.5/Chaebi_2.1.5_x64-setup.exe
        size: 5122907
        sha256: 052c6fdac1f1754964f33e3cb7cd281020d16d00978a245b65babd308a543ac0
        arch: x64
      - type: installer
        label: 오프라인 설치 파일 (WebView2 포함)
        label_en: Offline installer (includes WebView2)
        filename: Chaebi_2.1.5_x64-offline-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.1.5/Chaebi_2.1.5_x64-offline-setup.exe
        size: 301558445
        sha256: 4bc1fa0f66a8c5310592a2c6962d078983cba8076ae5360e3777e22f9b1def3a
        arch: x64
  - version: 2.1.4
    date: 2026-11-30
    channel: stable
    tag: chaebi-v2.1.4
    notes:
      - 1~9월과 10~12월로 달을 넘길 때 이전·다음 달 단추와 오늘 단추가 움직이던 문제 수정
    notes_en:
      - The previous/next month and Today buttons no longer shift between one- and two-digit months
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Chaebi_2.1.4_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.1.4/Chaebi_2.1.4_x64-setup.exe
        size: 5121680
        sha256: cd114cc765410b09d69dcedeb95fee33d68d64a5c92113d112fd8c6641a44b8d
        arch: x64
      - type: installer
        label: 오프라인 설치 파일 (WebView2 포함)
        label_en: Offline installer (includes WebView2)
        filename: Chaebi_2.1.4_x64-offline-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.1.4/Chaebi_2.1.4_x64-offline-setup.exe
        size: 301562157
        sha256: e35efa4763b5014582b553998f55b57fb876ce5f75f2d288943cfe3af93db4f2
        arch: x64
  - version: 2.1.3
    date: 2026-11-30
    channel: stable
    tag: chaebi-v2.1.3
    notes:
      - 2026년부터 공휴일이 된 노동절(5월 1일)·제헌절(7월 17일)을 빨간 날로 표시하고 대체공휴일도 계산
      - 다크 모드의 지우기 확인 단추와 흐린 글자를 더 잘 보이게 조정
      - 가장 작은 창 크기에서 왼쪽 메모 칸 아래가 잘리던 문제 수정
      - 새 일정 창의 날짜 표시 오류와 시간 정하기 줄바꿈 수정
      - 설정 위 확인 창에서 Esc를 누르면 두 창이 함께 닫히던 문제 수정
      - 다른 해의 D-Day에 연도 표시, 새 메모 이름이 겹치던 문제 수정
      - 업데이트·종료할 때 떼어낸 메모가 메인 창으로 돌아가던 경우 방지
      - 위쪽 연월 글자를 시계 숫자와 같은 크기로 조정
    notes_en:
      - Labor Day (May 1) and Constitution Day (July 17), public holidays from 2026, are shown as holidays with substitute holidays
      - Clearer delete confirmation button and secondary text in dark mode
      - Fixed the notes panel being cut off at the smallest window size
      - Fixed a date display error and a wrapped time label in the new event dialog
      - Esc now closes only the topmost dialog
      - D-Days in other years show the year, and new notes no longer get duplicate names
      - Detached notes stay detached when the app is updated or closed
      - The month title now matches the clock size
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Chaebi_2.1.3_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.1.3/Chaebi_2.1.3_x64-setup.exe
        size: 5121735
        sha256: c50087bcec74efea035890a16aec34d6c41bbbc50daa92e706ca73602910cc03
        arch: x64
      - type: installer
        label: 오프라인 설치 파일 (WebView2 포함)
        label_en: Offline installer (includes WebView2)
        filename: Chaebi_2.1.3_x64-offline-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.1.3/Chaebi_2.1.3_x64-offline-setup.exe
        size: 301561406
        sha256: 83d3d89f49e6e7bfd9d94ce057c5413d9c54b9cd41bcb2c7990af232eaa4ebbc
        arch: x64
  - version: 2.1.2
    date: 2026-11-30
    channel: stable
    tag: chaebi-v2.1.2
    notes:
      - 프로그램 이름을 모두 '채비'로 통일 (시작 메뉴, 프로그램 목록, 설치 폴더, 자동 실행)
      - 예전 이름(HyoT Calendar)으로 설치된 버전은 설치할 때 자동으로 정리하고 일정·메모·자동 실행 설정은 그대로 유지
      - WebView2 런타임이 없는 PC에서는 설치 프로그램이 WebView2부터 설치
      - 인터넷 없이 설치할 수 있는 오프라인 설치 파일(WebView2 포함) 추가
    notes_en:
      - The app is now named Chaebi everywhere (Start menu, installed apps, install folder, startup)
      - Older installs named HyoT Calendar are removed during setup; events, notes and the startup setting are kept
      - On PCs without the WebView2 Runtime, the installer installs it first
      - New offline installer that includes WebView2 and needs no internet connection
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Chaebi_2.1.2_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.1.2/Chaebi_2.1.2_x64-setup.exe
        size: 5120509
        sha256: 138df0ef23c9c63541497da3f251954c2c95cfa719e5e0e4b3895dc8843fb908
        arch: x64
      - type: installer
        label: 오프라인 설치 파일 (WebView2 포함)
        label_en: Offline installer (includes WebView2)
        filename: Chaebi_2.1.2_x64-offline-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.1.2/Chaebi_2.1.2_x64-offline-setup.exe
        size: 301564186
        sha256: e7394e061fb11dea344f39f428f652f0517e18b255faef8c8c809d98937d5f8f
        arch: x64
  - version: 2.1.1
    date: 2026-11-30
    channel: stable
    tag: chaebi-v2.1.1
    notes:
      - 설정 창 아래 hyot.dev 링크를 다른 HyoT 프로그램과 같은 모양으로 변경
    notes_en:
      - The hyot.dev link at the bottom of Settings now matches other HyoT apps
    downloads:
      - type: installer
        filename: Chaebi_2.1.1_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.1.1/Chaebi_2.1.1_x64-setup.exe
        size: 3384888
        sha256: 36895bc62e7098b5c37ff769928abb04ba2170ca1f4f3333a71aff4f1904f71a
        arch: x64
  - version: 2.1.0
    date: 2026-11-26
    channel: stable
    tag: chaebi-v2.1.0
    notes:
      - hyot.dev 첫 공개 버전
      - 월간 달력, 한국 공휴일·대체공휴일, 여러 날 일정 막대 표시
      - 날짜별 할 일, 지난 할 일을 오늘로 가져오기, D-Day, 여러 탭 메모와 메모 분리 창
      - 라이트·다크 테마, 글자 크기, 자동 실행, 매일 자동 백업과 백업 파일 저장·불러오기
    notes_en:
      - First release on hyot.dev
      - Monthly calendar with Korean public and substitute holidays and multi-day event bars
      - Daily to-dos with carry-over to today, D-Days, tabbed notes and detachable note windows
      - Light and dark themes, text size, start at sign-in, daily automatic backup and backup files
    downloads:
      - type: installer
        filename: Chaebi_2.1.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/chaebi-v2.1.0/Chaebi_2.1.0_x64-setup.exe
        size: 3384850
        sha256: 58966ccaa9dd655a9dbf9955be7415c3367c7dc656ceffff4807a1d7181772b1
        arch: x64
---

채비는 바탕화면에 띄워 두고 쓰는 달력입니다. 한 달 일정과 오늘 할 일, 다가오는 D-Day, 메모를 한 화면에서 확인합니다.

### 달력과 일정

- 한국 공휴일과 대체공휴일을 자동으로 표시합니다.
- 날짜를 두 번 클릭하거나 ＋ 버튼으로 일정을 추가합니다. 색은 6가지입니다. 시작·끝나는 시각과 장소·준비물 같은 짧은 메모를 적을 수 있습니다.
- 여러 날에 걸친 일정은 이어진 막대로 표시합니다. 달력에 보이는 일정 모양은 막대와 점 중에서 고릅니다.
- 평일·매주·격주·매월·매년 반복하는 일정을 만들고 끝나는 날을 정할 수 있습니다. 평일 반복은 공휴일을 건너뜁니다. 고치거나 지울 때 그 날만 바꿀지 모두 바꿀지 고릅니다.
- 시간을 정한 일정은 시작 전에 화면 오른쪽 아래 작은 창으로 알려 줍니다. 정시부터 1시간 전까지 고를 수 있고, 일정마다 따로 정하거나 끌 수 있습니다. 채비가 켜져 있거나 트레이에 있을 때 알립니다.
- 알림은 5분 뒤로 미룰 수 있습니다. 발표나 동영상이 전체 화면이면 끝난 뒤에 알립니다. 설정에서 끌 수 있습니다.
- 위쪽 돋보기나 Ctrl+F로 일정과 할 일을 찾고, 누르면 그 날짜로 이동합니다.
- 학교에 계시면 설정 맨 위에서 학교를 연결해, 나이스에 올라온 학사일정을 달력에 함께 볼 수 있습니다. 직접 넣은 일정과 구분되게 회색으로 보이고, 읽기만 하며 일주일에 한 번 새로 받습니다.

### 할 일과 D-Day

- 날짜마다 할 일 목록이 있습니다. 끝내지 못한 지난 할 일은 한 번에 오늘로 가져옵니다.
- D-Day는 가까운 순서로 정렬하고, 7일 이내는 빨간색으로 강조합니다.

### 메모

- 탭을 여러 개 만들 수 있고, 화면 캡처를 붙여 넣을 수 있습니다.
- 탭을 끌어 순서를 바꿉니다. 메모 칸 밖으로 끌어내면 놓은 자리에 별도 창으로 열리고, 항상 맨 위에 고정할 수 있습니다. 다시 실행하면 같은 자리에 열립니다.

### 화면

- 카드 사이 빈틈을 마우스로 끌어 카드 칸 너비와 D-Day·오늘 일정·메모 칸 높이를 조절합니다. 두 번 클릭하면 원래 크기로 돌아갑니다.
- 카드 세 장(D-Day·오늘 일정·메모)은 머리글을 끌어 위아래 순서를 바꿀 수 있습니다. 순서는 PC에 기억하고, 손잡이를 두 번 클릭하면 기본 순서로 돌아갑니다.
- 설정 › 카드에서 보일 카드만 고르고, 카드 칸을 달력 왼쪽이나 오른쪽에 둘 수 있습니다. 카드를 모두 끄면 달력만 보입니다.
- 오른쪽 위 X를 누르면 앱이 끝나지 않고 트레이 아이콘으로 내려갑니다. 트레이 아이콘을 왼쪽 클릭하면 다시 열리고, 오른쪽 클릭 메뉴에서 끝낼 수 있습니다.
- 창 위치와 크기를 모니터 구성마다 기억해, 다시 켜거나 Windows를 시작할 때 같은 자리에 같은 크기로 뜹니다.
- 라이트·다크·블루 테마를 고르고, 글자 크기를 80~150% 사이에서 조절할 수 있습니다.
- 투명도를 올리면 창 바탕과 칸만 옅어져 바탕화면이 비쳐 보입니다. 글자와 일정은 그대로입니다.
- 맨 위에는 큰 시각과 그 옆에 날짜·요일이 두 줄로 놓입니다. 토요일은 파랑, 일요일과 공휴일은 빨강으로 요일을 표시합니다.
- 시계는 24시간·오전/오후 표기와 초 표시를, 달력은 한 주의 시작 요일(일요일·월요일)과 음력 날짜 표시를 설정에서 고릅니다.

### 데이터

- 내용은 PC의 파일에 저장하고, 하루에 한 번 자동으로 백업합니다.
- 설정에서 백업 파일을 저장해 다른 PC에서 불러올 수 있습니다.
- 데이터 위치: `%APPDATA%\dev.hyot.calendar\`
- 학사일정을 쓰는 경우에만, 학교를 찾거나 일정을 받을 때 학교 이름·번호와 날짜를 보냅니다. 학교 찾기는 HyoT 중계 서버를 거치고 일정은 나이스 교육정보 개방 포털에 직접 요청합니다. 직접 넣은 일정·할 일·메모는 보내지 않습니다.

### 설치와 실행

1. 다운로드한 ZIP의 압축을 풀고 **Chaebi.exe**를 실행합니다. 따로 설치할 것은 없습니다. 압축은 계속 둘 폴더(예: 문서)에 풀어 두세요.
2. 처음 실행하면 Windows를 시작할 때 자동으로 실행됩니다. 원하지 않으면 설정에서 **자동 실행**을 끕니다. 처음 한 번은 짧은 사용법 안내가 나옵니다.
3. WebView2 런타임이 필요합니다. Windows 11과 대부분의 Windows 10에 들어 있습니다.
4. 이미 설치해서 쓰고 있다면 새로 받을 필요 없이 프로그램 안에서 자동으로 업데이트됩니다. 이전 버전(1.x)의 일정과 메모는 처음 실행할 때 가져옵니다.

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다.
