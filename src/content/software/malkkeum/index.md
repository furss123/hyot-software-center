---
name: Malkkeum
name_ko: 말끔
tagline: 포맷하지 않고 Windows를 처음 설치한 상태처럼 정리하는 도구
tagline_en: Reset Windows to a freshly installed state without reformatting
description_en: |-
  Malkkeum (말끔, "neat and clean") brings a PC back to the state it was in right after Windows was installed, without reformatting. Check the programs you want to keep, and it removes every other program, your personal files and usage history.

  Programs you keep stay installed with their settings, so there is nothing to reinstall. Drivers, manufacturer utilities and Windows components such as .NET, Visual C++ and Edge are never touched. Work programs such as Hancom Office, Microsoft Office, printers, browsers and Korean school security modules are kept by default.

  Choose Remove everything (like a reformat) or Programs only (keep your files). Other drives such as D: and cloud folders such as OneDrive are left alone unless you turn them on. The ZIP contains a single self-contained executable, so no .NET installation is needed. The app interface is in Korean.
category: system
platforms: [windows]
icon: ./icon.png
screenshots: [./main.png, ./programs.png, ./files.png, ./confirm.png, ./done.png, ./dark.png]
screenshot_titles: [초기화 방식, 남길 프로그램 선택, 지울 파일과 기록, 확인, 완료, 다크 모드]
screenshot_titles_en: [Reset mode, Choosing programs to keep, Files and history to remove, Review, Finished, Dark theme]
requirements: [Windows 10·11 64비트, 관리자 권한]
requirements_en: [Windows 10 or 11, 64-bit, Administrator rights]
order: 8
releases:
  - version: 1.4.1
    date: 2026-12-24
    channel: stable
    tag: malkkeum-v1.4.1
    notes:
      - "'모두 지우기'에서 Office가 비정상 종료되면 남는 잠금 파일(~$성적.xlsx 등)을 찾아 지웁니다. 문서 이름과 사용자 이름이 남던 파일입니다. 지금 열어 둔 문서와 꺼 둔 위치는 그대로 둡니다."
      - "사용 기록을 지울 때 문서 이름이 남는 Office 알림 기록도 지웁니다. 관리자 권한이 필요하며, 보안·시스템 같은 다른 Windows 기록은 그대로 둡니다."
      - "이름이 ~$로 시작하는 일반 문서가 지울 목록에 나오지 않고 남던 문제를 고쳤습니다."
    notes_en:
      - "Erase everything now finds and deletes lock files that Office leaves behind after a crash (such as ~$grades.xlsx). They contain the document name and your user name. Documents that are open and locations you turned off are left alone."
      - "Clearing usage history now includes the Office alert log, which keeps document names. This needs administrator rights. Other Windows logs such as Security and System are left as they are."
      - "Fixed ordinary documents whose names start with ~$ not being listed for deletion and staying on the PC."
    downloads:
      - type: portable
        filename: Malkkeum-1.4.1-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.4.1/Malkkeum-1.4.1-win-x64.zip
        size: 44033297
        sha256: 1aee950a79a979a0eda2e9d91210445eee4f4931da1608fb5394f331cbf8c777
        arch: x64
      - type: portable
        lang: ko
        filename: Malkkeum_1.4.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.4.1/Malkkeum_1.4.1_x64_ko.zip
        size: 44033293
        sha256: e68aacac6f5fba584f693c05afa7bb7bf8ecefb4b343095561c2aad72bccac71
        arch: x64
  - version: 1.4.0
    date: 2026-12-24
    channel: stable
    tag: malkkeum-v1.4.0
    notes:
      - "사용 중이거나 권한이 막혀 지워지지 않던 파일도 지웁니다. 파일을 쓰고 있는 프로그램을 끄고, 그래도 안 되면 PC를 다시 시작할 때 지웁니다."
      - "정리가 끝나면 지운 항목을 다시 찾아 남은 흔적이 있는지 확인합니다. 남은 것이 있으면 완료 화면에 보여 줍니다."
      - "지우는 기록이 늘었습니다. 파일 검색 색인, 프로그램 실행 기록, 웹 캐시, 오류 보고서, 여러 프로그램의 최근 파일 목록, 메일 서명, 계정 사진까지 지웁니다."
      - "카카오톡을 제거해도 대화와 계정 정보가 PC에 남던 문제를 고쳤습니다. 카카오톡을 남길 때도 로그아웃하고 대화를 지우며, 시작하기 전에 알려 줍니다."
      - "사용 기록을 지우는 동안 작업 표시줄이 잠시 사라졌다가 다시 나타납니다."
    notes_en:
      - "Files that are in use or blocked by permissions are now removed too. Malkkeum closes the program using the file, and if that is not enough, removes it at the next restart."
      - "After cleaning, Malkkeum searches again for everything it removed and shows anything that is left on the final screen."
      - "More records are cleared, including the file search index, program launch records, web cache, error reports, recent-file lists of many programs, mail signatures and the account picture."
      - "Fixed KakaoTalk chats and account details staying on the PC after KakaoTalk was removed. If you keep KakaoTalk, it is signed out and its chats are deleted, and you are told before you start."
      - "The taskbar disappears for a moment while usage history is being cleared, then comes back."
    downloads:
      - type: portable
        filename: Malkkeum-1.4.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.4.0/Malkkeum-1.4.0-win-x64.zip
        size: 44031172
        sha256: 4b7485e49c0a3220b1440f4520aff31336a0cff3bef767badbe97b38bfd967eb
        arch: x64
      - type: portable
        lang: ko
        filename: Malkkeum_1.4.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.4.0/Malkkeum_1.4.0_x64_ko.zip
        size: 44031168
        sha256: 29eec6e8d1cda5c65d643963c0caf96af0d245130902968958c74edc46ee6aef
        arch: x64
  - version: 1.3.0
    date: 2026-12-23
    channel: stable
    tag: malkkeum-v1.3.0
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
        filename: Malkkeum-1.3.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.3.0/Malkkeum-1.3.0-win-x64.zip
        size: 43997303
        sha256: 32f878d08cfcb313bae6dbf3cf5fea5f486ea8656f360a4767da42e15db3e6b6
        arch: x64
      - type: portable
        lang: ko
        filename: Malkkeum_1.3.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.3.0/Malkkeum_1.3.0_x64_ko.zip
        size: 43997299
        sha256: 3fba6fccb0c4231b584b6a630438e3f829f2b8d5690a297ced6f812f3c2b07fc
        arch: x64
  - version: 1.2.0
    date: 2026-12-23
    channel: stable
    tag: malkkeum-v1.2.0
    notes:
      - "'모두 지우기'에 항목 3개 추가: 블루투스 기기 연결 해제(키보드·마우스는 유지), 한글·Office에 저장된 작성자 이름과 연락처, 복원 지점"
      - "Outlook 메일함, IE 모드 기록, Office 자동 복구본도 지웁니다. PC에만 있는 Outlook 메일 파일이 있으면 확인 화면에서 미리 알려 줍니다."
      - "PC가 Microsoft 계정에 연결되어 있으면 결과 화면에서 연결을 끊는 방법을 알려 줍니다."
      - "Windows 명령을 항상 Windows 폴더의 원본으로 실행합니다. 같은 이름의 다른 파일이 대신 실행될 수 없습니다."
      - "자동 업데이트를 두 번 이어서 받지 못하면, 홈페이지에서 직접 받을 수 있게 새 버전을 알려 줍니다."
    notes_en:
      - "Three new items in Remove everything: disconnect Bluetooth devices (keyboards and mice stay), author name and contact details saved in Hangul and Office, and restore points"
      - "Outlook mailboxes, IE mode data and Office autorecover files are removed too. If an Outlook mail file exists only on this PC, the review screen warns you first."
      - "If the PC is linked to a Microsoft account, the result screen explains how to unlink it."
      - "Windows commands always run from the Windows folder, so another file with the same name can never run instead."
      - "If a new version cannot be downloaded twice in a row, the app now tells you so you can get it from the website."
    downloads:
      - type: portable
        filename: Malkkeum-1.2.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.2.0/Malkkeum-1.2.0-win-x64.zip
        size: 44005073
        sha256: c13595c36c8ce275d967a077cd0b178fd572f0e12b12725946af4f5bd62b06d6
        arch: x64
      - type: portable
        lang: ko
        filename: Malkkeum_1.2.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.2.0/Malkkeum_1.2.0_x64_ko.zip
        size: 43990168
        sha256: d45a9bf3adcad8ca27455f5b1a010359a7dffb446b1d922584a2a29540a3b12d
        arch: x64
  - version: 1.1.3
    date: 2026-12-18
    channel: stable
    tag: malkkeum-v1.1.3
    notes:
      - "'모두 지우기'에 '프로그램 로그인' 항목 추가: 실행 중인 프로그램을 닫고 로그인 정보와 쿨메신저 쪽지를 지움 (쿨메신저 쪽지는 따로 백업하지 않으니 확인 화면에서 알려 줌)"
      - "'모두 지우기'에서 숨김 파일과 폴더도 지움"
      - "스토어 밖에서 설치한 앱(MSIX)도 프로그램 목록에 나오고, 앱에 서명한 회사로 업무용·개인용을 나눔"
      - "메모장에 열어 둔 탭 기록도 지움"
      - "자동 업데이트가 받아 둔 새 버전 파일을 바꾸기 직전에 한 번 더 확인함. 받아 둔 뒤 내용이 바뀌었으면 적용하지 않음"
    notes_en:
      - "New \"Program sign-ins\" item in Remove everything: closes running programs and removes sign-in data and CoolMessenger messages (CoolMessenger messages are not backed up, so the review screen warns you)"
      - "Remove everything also removes hidden files and folders"
      - "Apps installed outside the Store (MSIX) now appear in the program list and are sorted as work or personal by the company that signed them"
      - "Notepad tab history is removed too"
      - "Auto-update checks the downloaded new version once more right before replacing the program. If it changed after downloading, it is not applied."
    downloads:
      - type: portable
        filename: Malkkeum-1.1.3-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.1.3/Malkkeum-1.1.3-win-x64.zip
        size: 43990895
        sha256: df622a9fab750b1353302ed916cf08d1d1c479afe15eb74658a3de03649b8048
        arch: x64
      - type: portable
        lang: ko
        filename: Malkkeum_1.1.3_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.1.3/Malkkeum_1.1.3_x64_ko.zip
        size: 43990891
        sha256: 34f19e882abe78d6a1e5bfd735712b96e00182e43a315841148e12f76dea128f
        arch: x64
  - version: 1.1.1
    date: 2026-12-08
    channel: stable
    tag: malkkeum-v1.1.1
    notes:
      - 새 버전이 나오면 뒤에서 미리 받아 두고 알려 줌. [다시 시작]을 누르면 바로 바뀌고, [나중에]를 누르면 프로그램을 닫을 때 바뀜
      - "'일주일 동안 보지 않기'를 체크하면 7일 동안 알리지 않음"
    notes_en:
      - New versions now download in the background. Click Restart to update right away, or Later to update when you close the app
      - Check "Don't show for a week" to pause update notices for 7 days
    downloads:
      - type: portable
        filename: Malkkeum-1.1.1-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.1.1/Malkkeum-1.1.1-win-x64.zip
        size: 43988163
        sha256: db4d8d161cdd00534a2a6f3e5e171130038d611b7dfdc7c2b58986a7b35b9196
        arch: x64
      - type: portable
        lang: ko
        filename: Malkkeum_1.1.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.1.1/Malkkeum_1.1.1_x64_ko.zip
        size: 43988159
        sha256: 086113a6950732267c60405d99940de89597d559557e2815fcb98565d9b739a8
        arch: x64
  - version: 1.1.0
    date: 2026-12-02
    channel: stable
    tag: malkkeum-v1.1.0
    notes:
      - 정리를 시작하면 제거 창이 뜨지 않습니다. 끝날 때까지 누를 것이 없습니다.
      - 자동 제거를 지원하지 않거나, 실패하거나, 창을 띄우고 멈춘 프로그램은 강제로 지웁니다. 설치 폴더, 앱 목록 등록, 바로 가기, 서비스, 자동 실행까지 지웁니다.
      - Chrome, Office, Visual Studio, MSI로 설치된 프로그램도 창 없이 지웁니다.
      - 강제로 지울 때도 드라이버, 공용 폴더, 남길 프로그램이 함께 쓰는 폴더, 브라우저 사용자 데이터는 건드리지 않습니다.
    notes_en:
      - Cleanup no longer opens uninstall windows. Nothing to click until it finishes.
      - Programs without a silent uninstaller, or whose uninstaller fails or stops at a window, are force-removed, including the install folder, the Apps list entry, shortcuts, services and startup entries.
      - Chrome, Office, Visual Studio and MSI-installed programs are also removed without windows.
      - Forced removal never touches drivers, shared folders, folders used by programs you keep, or browser user data.
    downloads:
      - type: portable
        filename: Malkkeum-1.1.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.1.0/Malkkeum-1.1.0-win-x64.zip
        size: 43978809
        sha256: 213784e7878bd94ee7bc9daf35be051ee9c166ac55ded0ad3414be321cb7202b
        arch: x64
  - version: 1.0.2
    date: 2026-11-30
    channel: stable
    tag: malkkeum-v1.0.2
    notes:
      - 설치 위치가 AppData 폴더 자체로 적힌 프로그램을 지울 때 AppData 전체가 삭제될 수 있던 문제를 막았습니다.
      - 임시 폴더(TEMP) 설정이 사용자 폴더나 드라이브 맨 위로 잘못 잡힌 PC에서는 임시 파일을 비우지 않습니다.
    notes_en:
      - A program whose install location is recorded as the AppData folder itself can no longer cause all of AppData to be deleted.
      - Temp files are not cleared on PCs whose TEMP setting points to the user folder or a drive root.
    downloads:
      - type: portable
        filename: Malkkeum-1.0.2-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.0.2/Malkkeum-1.0.2-win-x64.zip
        size: 43966583
        sha256: 31346d58b498dbe3793df259dc0f4a3393a1c172c2f6e0558d9b0e6ff92c9cde
        arch: x64
  - version: 1.0.1
    date: 2026-11-30
    channel: stable
    tag: malkkeum-v1.0.1
    notes:
      - 왼쪽 아래 hyot.dev를 누르면 홈페이지가 열립니다.
    notes_en:
      - Click hyot.dev in the bottom-left corner to open the homepage.
    downloads:
      - type: portable
        filename: Malkkeum-1.0.1-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.0.1/Malkkeum-1.0.1-win-x64.zip
        size: 43966122
        sha256: 31bc786d109bbbeee3147e1bb0e70ce8a7864fdb4b4f9d1644d3e2b367129bd4
        arch: x64
  - version: 1.0.0
    date: 2026-11-27
    channel: stable
    tag: malkkeum-v1.0.0
    notes:
      - 첫 공개 버전
      - 남길 프로그램만 고르면 나머지 프로그램, 내 파일, 사용 기록을 삭제합니다.
      - 드라이버와 Windows 구성 요소는 건드리지 않습니다.
    notes_en:
      - First public release
      - Pick the programs to keep; everything else, your files and usage history are removed.
      - Drivers and Windows components are never touched.
    downloads:
      - type: portable
        filename: Malkkeum-1.0.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/malkkeum-v1.0.0/Malkkeum-1.0.0-win-x64.zip
        size: 43963051
        sha256: 73625885b38b3ca94ec10896fab7119c51760cd94bdf6b82ba4bae7e4fa0d052
        arch: x64
---

말끔은 Windows를 다시 설치하지 않고도 **처음 설치한 상태처럼** 정리하는 프로그램입니다. 남길 프로그램만 체크하면 나머지 프로그램, 내 파일, 사용 기록을 삭제합니다. 남긴 프로그램은 설정까지 그대로 남아서 다시 설치할 필요가 없습니다.

### 다섯 단계로 정리

1. **방식** — `모두 지우기`(포맷처럼 프로그램, 내 파일, 기록 삭제) 또는 `프로그램만 정리`(내 파일은 유지)를 고릅니다.
2. **남길 프로그램** — 체크한 프로그램은 남기고 나머지는 제거합니다. 이름 검색과 `전체 / 제거 / 남김` 거르기로 빨리 찾을 수 있습니다.
3. **파일과 기록** — 지울 위치와 함께 정리할 항목(브라우저, 사용 기록, 시작 프로그램, 배경 화면, 임시 파일)을 켜고 끕니다.
4. **확인** — 처리할 내용을 한 화면에서 확인하고 동의한 뒤 시작합니다.
5. **완료** — 결과를 확인하고 PC를 다시 시작합니다.

### 지우는 것과 남기는 것

| 지움 | 남김 |
|---|---|
| 체크하지 않은 프로그램과 남은 데이터 폴더 | 드라이버(그래픽, 사운드, 네트워크, 터치패드, 펜), 제조사 프로그램 |
| 바탕화면, 문서, 다운로드, 사진, 동영상, 음악의 파일 | .NET, Visual C++, Java, Edge 같은 Windows 구성 요소 |
| 사용자 폴더와 C 드라이브에 직접 만든 폴더 | 남길 프로그램, 설치 폴더와 설정 |
| 웹 브라우저 데이터, 최근 문서, 임시 파일, 휴지통 | 남길 프로그램을 가리키는 바로 가기 |
| 남길 프로그램의 로그인, 쿨메신저 쪽지, 카카오톡 대화 | 오피스 서식, 한글 상용구, 사용자 사전 |
| 파일 검색 색인, 프로그램 실행 기록, 웹 캐시, Office 알림 기록과 잠금 파일, 메일 서명, 계정 사진 | 저장된 비밀번호, Wi-Fi, 인증서, 스티커 메모 |
| 지운 프로그램의 자동 실행, 깨진 바로 가기 | D 드라이브 같은 다른 드라이브, OneDrive (기본 꺼짐) |

한컴오피스, Microsoft Office, 프린터, 브라우저, 학교 보안 모듈(알약, Genian, Wizvera 등)은 처음부터 남기도록 체크되어 있습니다.

### 끝까지 지우고 다시 확인

- 사용 중이거나 권한이 막힌 파일은 그 파일을 쓰고 있는 프로그램을 끄고 지웁니다. 그래도 안 되면 PC를 다시 시작할 때 지웁니다.
- 정리가 끝나면 지운 항목을 처음부터 다시 찾아봅니다. 남은 것이 있으면 완료 화면에 보여 줍니다.
- 사용 기록을 지우는 동안 작업 표시줄이 잠시 사라졌다가 다시 나타납니다.

### 안전하게

- 드라이버와 Windows 구성 요소는 목록에서 고를 수도 없습니다. `보기`로 확인만 할 수 있습니다.
- 보안·네트워크 프로그램의 체크를 풀면 학교 인터넷이나 업무 사이트를 쓰지 못할 수 있다고 알려 줍니다.
- 남길 프로그램이 설치된 폴더, Windows 시스템 파일, 백신의 랜섬웨어 감시용 파일은 지우지 않습니다.
- 열려 있는 문서가 있으면 저장하고 닫으라고 먼저 알려 줍니다.
- 같은 회사 프로그램 하나만 지울 때도 남길 프로그램이 함께 쓰는 데이터 폴더는 남깁니다.
- 프로그램을 강제로 지울 때도 드라이버, 공용 폴더, 브라우저 사용자 데이터는 건드리지 않습니다.
- Office 알림 기록을 뺀 Windows 이벤트 기록과 백신의 검사 기록은 지우지 않습니다. 여기에 문서 이름이 남아 있을 수 있습니다.
- 처리한 내용은 `%LOCALAPPDATA%\Malkkeum\기록` 폴더에 남습니다.

### 설치와 실행

1. 다운로드한 ZIP의 압축을 풀고 **Malkkeum.exe**를 실행합니다. 따로 설치할 것은 없습니다.
2. 관리자 권한을 묻는 창에서 **예**를 누릅니다.
3. 삭제한 파일은 휴지통에 남지 않습니다. **필요한 파일은 먼저 USB에 옮긴 뒤** 시작하세요. 자리를 옮기며 파일을 챙길 때는 [짐싸](/ko/software/jimssa/)를 함께 쓰면 편합니다.
4. 시작하면 끝날 때까지 누를 것이 없습니다. 제거 창은 뜨지 않고, 자동 제거를 지원하지 않는 프로그램은 강제로 지웁니다.

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다. 백신이 실행을 막으면 예외로 등록한 뒤 다시 실행합니다.

Windows 자체가 고장 났다면 말끔 대신 `설정 > 시스템 > 복구 > PC 초기화`를 쓰세요.
