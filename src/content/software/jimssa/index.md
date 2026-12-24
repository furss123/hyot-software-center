---
name: Jimssa
name_ko: 짐싸
tagline: 자리를 옮길 때 내 파일은 USB로 챙기고 PC의 개인 정보는 삭제하는 도구
tagline_en: Pack your files onto a USB drive and wipe your traces before handing over a PC
description_en: |-
  Jimssa (짐싸, "pack up") is for the day you hand your PC over to someone else, such as a teacher changing desks at the end of the school year. It copies or moves your files to a USB drive and removes what you leave behind.

  It finds files on the Desktop, Documents (including KakaoTalk downloads), Downloads, Pictures, Videos, Music and folders you created on your drives, hidden files included, and sorts them by type. It can also log you out of every website and desktop app, clear CoolMessenger message history after backing it up, remove every program that is not needed for work without uninstall windows (forcing removal when a program has no silent uninstaller) while keeping work programs such as Hancom Office, Microsoft Office and Korean school security modules, back up and delete certificates (GPKI, NPKI), unpair personal Bluetooth phones and earbuds, and clear recent-file lists, clipboard and notification history, unsaved Notepad tabs, Office autorecover files, document author details, temp files and startup entries. Files that are locked or blocked by permissions are removed as well, and Jimssa searches again at the end to show whether anything is left. Free space can be overwritten so deleted files cannot be recovered.

  On the new PC, "Restore to this PC" copies the backup back to the same places (Desktop, Documents, drive folders, GPKI and NPKI certificate folders) without overwriting anything already there.

  Files are deleted from the PC only after the backup has been read back and compared with the original. Apart from the Office alert log, Windows event logs and security software logs are not cleared. The ZIP contains a single self-contained executable, so no .NET installation is needed. The app interface is in Korean.
category: system
platforms: [windows]
icon: ./icon.png
screenshots: [./main.png, ./files.png, ./privacy.png, ./programs.png, ./done.png, ./restore.png, ./dark.png]
screenshot_titles: [정리 방식과 저장 위치, 가져갈 파일, 삭제할 개인 정보, 개인 프로그램 선택, 완료, 새 PC로 가져오기, 다크 모드]
screenshot_titles_en: [Mode and destination, Files to take, Personal data to remove, Choosing personal programs, Finished, Restoring on a new PC, Dark theme]
requirements: [Windows 10·11 64비트, USB 메모리 또는 외장 하드]
requirements_en: [Windows 10 or 11, 64-bit, USB drive or external disk]
order: 6
releases:
  - version: 1.2.2
    date: 2026-12-24
    channel: stable
    tag: jimssa-v1.2.2
    notes:
      - "Office가 비정상 종료되면 남는 잠금 파일(~$성적.xlsx 등)을 찾아 지웁니다. 문서 이름과 사용자 이름이 남던 파일입니다. 지금 열어 둔 문서와 제외한 폴더는 그대로 둡니다."
      - "문서 이름이 남는 Office 알림 기록을 지웁니다. 관리자 권한이 필요하며, 보안·시스템 같은 다른 Windows 기록은 그대로 둡니다."
      - "이름이 ~$로 시작하는 일반 문서가 백업 목록에서 빠지고 폴더를 정리할 때 함께 지워질 수 있던 문제를 고쳤습니다."
    notes_en:
      - "Lock files that Office leaves behind after a crash (such as ~$grades.xlsx) are now found and deleted. They contain the document name and your user name. Documents that are open and folders you excluded are left alone."
      - "The Office alert log, which keeps document names, is now cleared. This needs administrator rights. Other Windows logs such as Security and System are left as they are."
      - "Fixed ordinary documents whose names start with ~$ being left out of the backup and possibly deleted when their folder was cleaned up."
    downloads:
      - type: portable
        filename: Jimssa-1.2.2-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.2.2/Jimssa-1.2.2-win-x64.zip
        size: 43970441
        sha256: 603d212c33c564eee337c29a53ce4545cc20592d6ad57adedc5da7e2b22e8482
        arch: x64
      - type: portable
        lang: ko
        filename: Jimssa_1.2.2_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.2.2/Jimssa_1.2.2_x64_ko.zip
        size: 43970469
        sha256: d7b28536729e99d2af001dfa014f39d3a1735e34b4d46af1e03520739d0a34bf
        arch: x64
  - version: 1.2.1
    date: 2026-12-24
    channel: stable
    tag: jimssa-v1.2.1
    notes:
      - "PC에 남겨 두는 업무 프로그램의 서식 위치, 저장 폴더 설정까지 지울 수 있던 문제를 고쳤습니다."
      - "학교 업무용 보고서 프로그램과 보안 프로그램의 데이터 폴더를 주인 없는 데이터로 보고 지울 수 있던 문제를 고쳤습니다."
      - "검색 색인을 지운 뒤 Windows가 색인을 새로 만들게 합니다. 다음 사람이 시작 메뉴와 파일 검색을 쓰지 못할 수 있던 문제를 막습니다."
      - "알림과 클립보드 기록이 덜 지워질 수 있던 문제를 고쳤습니다."
      - "복구 방지 중에 PC가 꺼지면 남던 임시 폴더를 다음 실행 때 지웁니다."
    notes_en:
      - "Fixed template and save-folder settings of the work programs you keep possibly being deleted."
      - "Fixed data folders of school report and security programs possibly being treated as leftovers and deleted."
      - "Windows now rebuilds the search index after it is cleared, so the next person does not lose Start menu and file search."
      - "Fixed notifications and clipboard history sometimes not being fully cleared."
      - "A temporary folder left behind when the PC loses power during Recovery protection is now removed the next time Jimssa runs."
    downloads:
      - type: portable
        filename: Jimssa-1.2.1-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.2.1/Jimssa-1.2.1-win-x64.zip
        size: 43968580
        sha256: 2d4350eb41e1e0319f6af6d785381306394c91548acc523b41ec3a4d169a5449
        arch: x64
      - type: portable
        lang: ko
        filename: Jimssa_1.2.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.2.1/Jimssa_1.2.1_x64_ko.zip
        size: 43968608
        sha256: b265bde7b89d91fbc182839ddd05107bee2f41716c620429940ada1c03d731ee
        arch: x64
  - version: 1.2.0
    date: 2026-12-24
    channel: stable
    tag: jimssa-v1.2.0
    notes:
      - "사용 중이거나 권한이 막힌 파일도 끝까지 지웁니다. 잡고 있는 프로그램을 끄고, 그래도 안 되면 PC를 다시 시작할 때 지웁니다."
      - "정리가 끝나면 고른 항목을 처음부터 다시 찾아 남은 흔적이 있는지 확인하고, 남은 것이 있으면 어디에 있는지 보여 줍니다."
      - "지우는 기록이 늘었습니다. 웹 캐시, 활동 기록, 검색 색인, 실행 기록, 오피스와 한글의 임시 사본, 여러 프로그램의 최근 파일 목록, 이미 지운 프로그램이 남긴 데이터 폴더까지 지웁니다."
      - "'복구 방지'가 생겼습니다. 지운 파일을 복구 프로그램으로 되살리지 못하게 빈 공간을 덮어씁니다. 하드 디스크는 몇 시간 걸릴 수 있고, 중간에 멈출 수 있습니다."
      - "일을 마치고 창을 닫으면 짐싸의 기록과 프로그램 파일도 지웁니다."
      - "백업한 파일을 다시 읽어 원본과 비교한 뒤에만 PC에서 지웁니다. 즐겨찾기, 쪽지, 메일을 백업하지 못하면 지우지 않고 알려 줍니다."
      - "일부 파일과 폴더를 알리지 않고 빠뜨리던 문제를 고쳤습니다. 이름이 기호로 시작하는 파일, 사용자 폴더와 드라이브 맨 위에 둔 파일을 함께 옮기고, 자동으로 넣지 않은 폴더는 확인 화면에 이유와 함께 보여 줍니다."
      - "중간에 멈춘 백업은 다시 실행하면 같은 폴더에 이어서 합니다."
    notes_en:
      - "Files that are in use or blocked by permissions are now removed too. Jimssa closes the program holding the file, and if that is not enough, removes it at the next restart."
      - "After cleaning, Jimssa searches again for everything you chose and shows where anything is left."
      - "More records are cleared, including the web cache, activity history, search index, launch records, temporary copies from Microsoft Office and Hancom Office, recent-file lists of many programs, and data folders left by programs that were already removed."
      - "New Recovery protection overwrites free space so deleted files cannot be brought back with recovery tools. It can take hours on a hard disk and can be stopped at any time."
      - "When you close the window after finishing, Jimssa also removes its own records and program file."
      - "Files are deleted from the PC only after the backup has been read back and compared with the original. Bookmarks, messages and mail that could not be backed up are kept, and you are told about them."
      - "Fixed files and folders being skipped without notice. Files whose names start with a symbol and files placed directly in the user folder or at the top of a drive are now included, and folders left out automatically are listed with the reason before you start."
      - "A backup that was interrupted now continues in the same folder."
    downloads:
      - type: portable
        filename: Jimssa-1.2.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.2.0/Jimssa-1.2.0-win-x64.zip
        size: 43966933
        sha256: 920d139199250de97ceadfc2a99f99fc731c30ebc93ecb507cbe2662613dfc5f
        arch: x64
      - type: portable
        lang: ko
        filename: Jimssa_1.2.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.2.0/Jimssa_1.2.0_x64_ko.zip
        size: 43966961
        sha256: 07b618aa3bf08cf1da2ff11652aef510474a5c1c874cbe70c2db320fca64a4bd
        arch: x64
  - version: 1.1.0
    date: 2026-12-23
    channel: stable
    tag: jimssa-v1.1.0
    notes:
      - "hyot.dev 프로그램들과 색, 단추, 글자 모양을 맞춰 화면을 새로 다듬었습니다."
      - "왼쪽 아래 '테마' 자리에 설정이 생겼습니다. 테마(자동·밝게·어둡게)와 업데이트를 여기서 봅니다."
      - "설정에 업데이트 항목이 생겼습니다. 지금 버전을 보고, [업데이트 확인]을 눌러 새 버전을 바로 받을 수 있습니다. 받는 동안 진행률이 보입니다."
    notes_en:
      - "Refreshed look. Colors, buttons and text now match the other hyot.dev apps."
      - "Settings replaces the Theme link at the bottom left and holds the theme (Auto, Light, Dark) and updates."
      - "Settings now has an Updates section. It shows your version, and Check for updates fetches a new one right away, with download progress."
    downloads:
      - type: portable
        filename: Jimssa-1.1.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.1.0/Jimssa-1.1.0-win-x64.zip
        size: 43926391
        sha256: e2331601e53c5c14fc13ac0b970ed74e701c4a5ddcd32ed429f62fb18b6c9900
        arch: x64
      - type: portable
        lang: ko
        filename: Jimssa_1.1.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.1.0/Jimssa_1.1.0_x64_ko.zip
        size: 43926419
        sha256: 8973b0e3f75aeb83e4d1c9ab4be55e795b22adc488d339edcb441e95cd7060d9
        arch: x64
  - version: 1.0.12
    date: 2026-12-23
    channel: stable
    tag: jimssa-v1.0.12
    notes:
      - "기록 정리에서 '찾아'(파일 검색)의 연 파일 기록과 색인도 지웁니다."
      - "자동 업데이트를 두 번 이어서 받지 못하면, 홈페이지에서 직접 받을 수 있게 새 버전을 알려 줍니다."
    notes_en:
      - "Clearing usage history also removes the recent-file list and index of Chaja, the file search app."
      - "If a new version cannot be downloaded twice in a row, the app now tells you so you can get it from the website."
    downloads:
      - type: portable
        filename: Jimssa-1.0.12-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.12/Jimssa-1.0.12-win-x64.zip
        size: 43938592
        sha256: 976a0a93fc1da200e0bdb6676590b83aef2e84cb15da1dfdf2241bb5363a3000
        arch: x64
      - type: portable
        lang: ko
        filename: Jimssa_1.0.12_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.12/Jimssa_1.0.12_x64_ko.zip
        size: 43923907
        sha256: aad1184052b60718540151b9267efa95a39d931e30e095dc46afedd3c93ecb4b
        arch: x64
  - version: 1.0.11
    date: 2026-12-18
    channel: stable
    tag: jimssa-v1.0.11
    notes:
      - "자동 업데이트가 받아 둔 새 버전 파일을 바꾸기 직전에 한 번 더 확인합니다. 받아 둔 뒤 내용이 바뀌었으면 적용하지 않습니다."
    notes_en:
      - "Auto-update checks the downloaded new version once more right before replacing the program. If it changed after downloading, it is not applied."
    downloads:
      - type: portable
        filename: Jimssa-1.0.11-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.11/Jimssa-1.0.11-win-x64.zip
        size: 43935758
        sha256: 2e7c4835febda3f7a1a08dff7b2410f6134caf1c1370406cd7ec8910d1adbc40
        arch: x64
      - type: portable
        lang: ko
        filename: Jimssa_1.0.11_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.11/Jimssa_1.0.11_x64_ko.zip
        size: 43935786
        sha256: 398d822c69aa03cbc0a14368b63e7d778dc58a29df3df9229c1d05908d24579d
        arch: x64
  - version: 1.0.10
    date: 2026-12-18
    channel: stable
    tag: jimssa-v1.0.10
    notes:
      - 한글 페이지에서 받은 ZIP은 폴더와 실행 파일 이름이 '짐싸'로 나옵니다. 이름이 바뀐 실행 파일도 백업 폴더에 함께 복사됩니다.
    notes_en:
      - The ZIP downloaded from the Korean page now has a Korean folder and executable name. A renamed executable is copied to the backup folder too.
    downloads:
      - type: portable
        filename: Jimssa-1.0.10-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.10/Jimssa-1.0.10-win-x64.zip
        size: 43944130
        sha256: 4cc048c23a2f990ddb092b64292df4735aebf094f48f55d4e350faf03ebc495e
        arch: x64
      - type: portable
        lang: ko
        filename: Jimssa_1.0.10_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.10/Jimssa_1.0.10_x64_ko.zip
        size: 43944158
        sha256: 71d70f5f1cd0f0e2fbac4b1942d716245c52dc81663f08c14d51593b1969b206
        arch: x64
  - version: 1.0.9
    date: 2026-12-17
    channel: stable
    tag: jimssa-v1.0.9
    notes:
      - 확인 화면에 '예상 소요 시간'을 보여 줍니다. 저장 위치(USB)에 작은 시험 파일을 잠깐 써서 쓰기 속도를 직접 재고, 파일 수·용량·프로그램 제거·기록 정리를 더해 계산합니다. 시험 파일은 바로 지웁니다.
      - USB 쓰기 속도가 느리면 확인 화면에서 알려 줍니다.
    notes_en:
      - The confirm screen now shows the estimated time. It briefly writes a small test file to the destination (USB) to measure the real write speed, then adds file count and size, program removal and cleanup. The test file is deleted right away.
      - If the USB drive is slow, the confirm screen tells you.
    downloads:
      - type: portable
        filename: Jimssa-1.0.9-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.9/Jimssa-1.0.9-win-x64.zip
        size: 43957223
        sha256: 74a0b6b49b8170dc26c9f1dc7829b688ec9ed2f26972eaf2d796f633d7dede90
        arch: x64
  - version: 1.0.8
    date: 2026-12-14
    channel: stable
    tag: jimssa-v1.0.8
    notes:
      - 새 PC에서 첫 화면의 '새 PC로 가져오기'를 누르면 USB의 백업을 원래 자리(바탕화면·문서·D 드라이브 폴더·인증서 폴더)로 복사합니다. 새 PC에 있는 파일은 덮어쓰지 않습니다.
      - 확인 화면과 파일 화면에서 목록에 없는 폴더를 직접 골라 함께 백업할 수 있습니다.
      - 왼쪽 아래 '테마'에서 자동·라이트·다크를 고를 수 있습니다. 라이트 모드의 회색 글자를 더 진하게 바꿔 잘 보이게 했습니다.
      - 복사하는 동안 남은 시간을 보여 주고, 끝날 때까지 PC가 절전 모드로 들어가지 않게 합니다.
      - 백업 폴더에 짐싸 실행 파일을 함께 넣어 새 PC에서 USB만으로 가져올 수 있습니다.
      - 확인 화면을 열면 맨 아래로 내려가던 문제를 고쳤습니다.
    notes_en:
      - On a new PC, "Restore to this PC" on the first screen copies the backup from the USB drive back to the same places (Desktop, Documents, drive folders, certificate folders) without overwriting existing files.
      - You can pick extra folders to back up on the confirm and files screens.
      - Choose Auto, Light or Dark theme from "Theme" at the bottom left. Gray text in the light theme is darker and easier to read.
      - Copying now shows the estimated time left and keeps the PC from going to sleep until it finishes.
      - The backup folder now includes the Jimssa executable so you can restore on the new PC with just the USB drive.
      - Fixed the confirm screen opening scrolled to the bottom.
    downloads:
      - type: portable
        filename: Jimssa-1.0.8-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.8/Jimssa-1.0.8-win-x64.zip
        size: 43923690
        sha256: 9831a8e75b143ce44813ad36feeae8d42e1c5ade75b1110f2b1f45eb134cd2d2
        arch: x64
  - version: 1.0.7
    date: 2026-12-14
    channel: stable
    tag: jimssa-v1.0.7
    notes:
      - 파일을 찾는 동안 지금 확인하는 위치와 찾은 파일 수, 진행 막대를 보여 줍니다. 파일 검색이 끝나면 개인 정보 확인 단계도 표시합니다.
    notes_en:
      - While scanning, the app now shows the location being checked, the number of files found and a progress bar, followed by the personal data check.
    downloads:
      - type: portable
        filename: Jimssa-1.0.7-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.7/Jimssa-1.0.7-win-x64.zip
        size: 43906171
        sha256: 44f07749ed66f029f631954f04f412358636474dc5457a0ec379a283fa786867
        arch: x64
  - version: 1.0.6
    date: 2026-12-14
    channel: stable
    tag: jimssa-v1.0.6
    notes:
      - 블루투스로 연결한 휴대폰·이어폰의 연결을 해제합니다. 키보드·마우스는 유지합니다.
      - Outlook 메일함 사본, IE 모드(나이스·에듀파인)의 쿠키·방문 기록, 알림 센터 기록, 원격 데스크톱 접속 기록도 삭제합니다.
      - 엑셀·워드·파워포인트 자동 복구본, OneDrive 문서·OneNote 사본, 캡처 도구 임시본, 탐색기에서 연 폴더 기록을 삭제합니다.
      - 한글·Office에 저장된 작성자 이름·연락처와 복원 지점을 삭제하고, 작업 표시줄에 고정한 개인 프로그램 아이콘을 정리합니다.
      - USB 바이러스가 숨김·시스템 파일로 바꿔 둔 내 파일도 옮기고, USB에서는 보이도록 표시를 풀어 둡니다.
      - Windows에 Microsoft 계정이나 학교 계정이 연결되어 있으면 완료 화면에서 연결을 끊는 방법을 알려 줍니다. 확인 화면은 항목을 묶음별로 나눠 한눈에 보이게 했습니다.
    notes_en:
      - Bluetooth phones and earbuds are unpaired. Keyboards and mice stay paired.
      - Outlook mailbox caches, Edge IE mode cookies and history, notification history and Remote Desktop history are removed too.
      - Excel, Word and PowerPoint autorecover files, cached OneDrive documents and OneNote notebooks, Snipping Tool temp captures and the list of folders opened in File Explorer are removed.
      - Author names and contact details saved in Hancom Office and Microsoft Office, and restore points, are removed. Taskbar icons of personal programs are cleaned up.
      - Files that a USB virus marked as hidden system files are moved too, and they are visible again on the USB drive.
      - If Windows is linked to a Microsoft or school account, the finish screen shows how to unlink it. The review screen now groups items so everything fits on one screen.
    downloads:
      - type: portable
        filename: Jimssa-1.0.6-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.6/Jimssa-1.0.6-win-x64.zip
        size: 43921664
        sha256: 462309c0b2194a55784b70fd5d0205bd2fcd8173175fe7d053ea3fc27ec09be4
        arch: x64
  - version: 1.0.5
    date: 2026-12-11
    channel: stable
    tag: jimssa-v1.0.5
    notes:
      - 숨김 파일과 숨김 폴더(.git 등)도 USB로 옮기고 PC에서 삭제합니다.
      - 업무용이 아닌 프로그램은 제거 창 없이 지웁니다. 자동 제거 방법이 없거나 실패하면 설치 폴더·서비스·등록 정보를 직접 지웁니다.
      - 누가 설치했는지 알 수 없는 프로그램도 기본으로 제거합니다. Claude 데스크톱처럼 직접 설치한 앱도 목록에 나옵니다.
      - 쿨메신저는 프로그램을 남기고, 쪽지 기록을 USB에 백업한 뒤 PC의 쪽지 기록과 저장된 로그인을 삭제합니다.
      - 메모장의 저장하지 않은 탭도 삭제합니다.
    notes_en:
      - Hidden files and folders (such as .git) are now moved to the USB drive and removed from the PC too.
      - Programs not needed for work are removed without uninstall windows. If a program has no silent uninstaller or it fails, its install folder, services and registration are removed directly.
      - Programs with an unknown installer are now removed by default. Directly installed apps such as Claude desktop now appear in the list.
      - CoolMessenger stays installed, but its message history is backed up to the USB drive before the history and saved login are removed from the PC.
      - Unsaved Notepad tabs are removed too.
    downloads:
      - type: portable
        filename: Jimssa-1.0.5-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.5/Jimssa-1.0.5-win-x64.zip
        size: 43893372
        sha256: bd2738317dfb7f8706c6efc5d87c5e66bd5f8249e0b35c79858c8ef834ad553c
        arch: x64
  - version: 1.0.4
    date: 2026-12-08
    channel: stable
    tag: jimssa-v1.0.4
    notes:
      - 새 버전이 나오면 뒤에서 미리 받아 두고 알려 줌. [다시 시작]을 누르면 바로 바뀌고, [나중에]를 누르면 프로그램을 닫을 때 바뀜
      - "'일주일 동안 보지 않기'를 체크하면 7일 동안 알리지 않음"
    notes_en:
      - New versions now download in the background. Click Restart to update right away, or Later to update when you close the app
      - Check "Don't show for a week" to pause update notices for 7 days
    downloads:
      - type: portable
        filename: Jimssa-1.0.4-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.4/Jimssa-1.0.4-win-x64.zip
        size: 43877140
        sha256: f4f93db5ef87126ecfea87f9f4396e5bfccb8e5c463f3f071e47f0272fca4026
        arch: x64
  - version: 1.0.3
    date: 2026-11-30
    channel: stable
    tag: jimssa-v1.0.3
    notes:
      - Office 추가 기능이 쓰는 Visual Studio Tools for Office Runtime과 Java를 개인 프로그램으로 잘못 골라 제거 대상으로 표시하던 문제를 고쳤습니다.
      - 자동 제거 옵션을 무시하고 창을 띄우는 제거 프로그램이 보이지 않는 창에서 멈추던 문제를 고쳤습니다.
      - 설치 위치가 AppData 폴더 자체로 적힌 프로그램을 지울 때 AppData 전체가 삭제될 수 있던 문제를 막았습니다.
      - 임시 폴더(TEMP) 설정이 사용자 폴더나 드라이브 맨 위로 잘못 잡힌 PC에서는 임시 파일을 비우지 않습니다.
      - Firefox 즐겨찾기도 백업합니다.
    notes_en:
      - Fixed Visual Studio Tools for Office Runtime and Java being treated as personal programs and offered for removal.
      - Uninstallers that ignore the silent option and show a window no longer hang in a hidden window.
      - A program whose install location is recorded as the AppData folder itself can no longer cause all of AppData to be deleted.
      - Temp files are not cleared on PCs whose TEMP setting points to the user folder or a drive root.
      - Firefox bookmarks are now backed up too.
    downloads:
      - type: portable
        filename: Jimssa-1.0.3-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.3/Jimssa-1.0.3-win-x64.zip
        size: 43877533
        sha256: 49f93a3108b2c31aa717165b0f0f972c9e8295eea5a630503be12a6366d60431
        arch: x64
  - version: 1.0.2
    date: 2026-11-30
    channel: stable
    tag: jimssa-v1.0.2
    notes:
      - 왼쪽 아래 hyot.dev를 누르면 홈페이지가 열립니다.
    notes_en:
      - Click hyot.dev in the bottom-left corner to open the homepage.
    downloads:
      - type: portable
        filename: Jimssa-1.0.2-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.2/Jimssa-1.0.2-win-x64.zip
        size: 43867109
        sha256: 39e8cd5dcf7464a8e1e5cbb31f6a1c748da492605b5de0d9466862d52de1e66b
        arch: x64
  - version: 1.0.1
    date: 2026-11-27
    channel: stable
    tag: jimssa-v1.0.1
    notes:
      - 파일 단계가 끝난 뒤 중지해도 '완료'로 표시되던 문제를 고쳤습니다.
      - 프로그램 제거 중에 중지를 누르면 바로 멈춥니다.
      - Dropbox·Google Drive 같은 클라우드 동기화 폴더와 가상 드라이브는 기본으로 건드리지 않습니다.
      - 임시 파일을 지울 때 연결 지점(junction) 너머의 파일까지 지울 수 있던 문제를 고쳤습니다.
      - 임시 폴더·AppData는 백업 위치로 고를 수 없습니다.
      - 사용자 계정에 설치된 업무 프로그램의 자동 실행은 남깁니다.
      - 완료 화면에 '처음으로' 버튼을 추가해 중지한 작업을 이어서 진행할 수 있습니다.
      - 긴 경로 표시와 결과 화면의 백업 크기를 바로잡았습니다.
    notes_en:
      - Stopping after the file step is now reported as stopped instead of finished.
      - Stop now takes effect immediately while a program is being uninstalled.
      - Cloud sync folders such as Dropbox and Google Drive, and virtual drives, are left untouched by default.
      - Temp file cleanup no longer follows junctions into other folders.
      - Temp and AppData folders can no longer be chosen as the backup location.
      - Startup entries of work programs installed per user are kept.
      - A Start over button on the result screen lets you resume a stopped run.
      - Fixed long path display and the backup size shown on the result screen.
    downloads:
      - type: portable
        filename: Jimssa-1.0.1-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.1/Jimssa-1.0.1-win-x64.zip
        size: 43864276
        sha256: 7039f5d70abd731b063f8eb251c3231c597a4519f84e28784dc7ff0c63b17477
        arch: x64
  - version: 1.0.0
    date: 2026-11-27
    channel: stable
    tag: jimssa-v1.0.0
    notes:
      - 첫 공개 버전
      - 파일 백업·이동, 웹사이트와 프로그램 로그아웃, 개인 프로그램 제거, 인증서 백업·삭제, 사용 기록 정리를 지원합니다.
    notes_en:
      - First public release
      - File backup and move, logout from websites and apps, personal program removal, certificate backup and removal, and history cleanup.
    downloads:
      - type: portable
        filename: Jimssa-1.0.0-win-x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jimssa-v1.0.0/Jimssa-1.0.0-win-x64.zip
        size: 43862387
        sha256: cf75032199aced9011dc29544b380c8170166abaea40a10558faadc19248b979
        arch: x64
---

짐싸는 업무분장이 바뀌어 자리를 옮기거나 PC를 다른 사람에게 넘겨줄 때 쓰는 프로그램입니다. 1년 동안 쌓인 내 파일은 USB로 챙기고, PC에 남은 계정·사용 기록·개인 프로그램은 삭제합니다.

### 네 단계로 정리

1. **정리 방식** — `자리 이동`(USB로 옮기고 PC에서 삭제), `백업`(복사만), `삭제`(백업 없이 삭제) 중 하나를 고르고 저장할 USB를 선택합니다.
2. **파일** — 한글·Office·PDF·이미지·동영상 등 종류별로 선택합니다. `보기`에서 파일을 하나씩 제외할 수 있습니다.
3. **개인 정보** — 삭제할 항목을 켜고 끕니다.
4. **확인** — 처리할 내용을 한 화면에서 확인한 뒤 시작합니다. 목록에 없는 폴더도 여기서 골라 함께 백업할 수 있습니다.

새 PC에서는 첫 화면의 `새 PC로 가져오기`를 누르면 USB의 백업을 원래 자리(바탕화면·문서·D 드라이브 폴더·인증서 폴더)로 복사합니다. 새 PC에 있는 파일은 덮어쓰지 않습니다. 백업할 때 USB에 짐싸 실행 파일도 함께 넣어 두므로 USB만 챙기면 됩니다.

화면 테마는 왼쪽 아래 `설정`에서 자동·밝게·어둡게 중에 고릅니다.

### 찾는 파일

바탕화면, 문서(카카오톡 받은 파일 포함), 다운로드, 사진, 동영상, 음악, 사용자 폴더와 `C:\`·`D:\`에 직접 만든 폴더를 찾습니다. 숨김 파일과 숨김 폴더, USB 바이러스가 숨겨 둔 파일도 함께 옮깁니다. USB에는 원래 폴더 구조 그대로 저장됩니다.

### 삭제하는 개인 정보

| 구분 | 항목 |
|---|---|
| 계정 | 모든 웹사이트 로그인·방문 기록·저장된 비밀번호(IE 모드 포함, 즐겨찾기는 백업), 쿨메신저 쪽지 기록과 로그인, Claude·ChatGPT·Microsoft 365·Outlook·OneDrive 등 프로그램 로그인, 카카오톡 PC, Windows 저장 비밀번호, Wi-Fi, 블루투스로 연결한 휴대폰·이어폰 |
| 프로그램 | 업무용이 아닌 프로그램을 제거 창 없이 제거하고 남은 데이터 삭제. 자동 제거가 안 되면 직접 삭제(강제 제거). 한컴오피스, Microsoft Office, 학교 보안 모듈, K-에듀파인, 쿨메신저, 전자칠판, 프린터·드라이버는 유지 |
| 인증서와 메모 | GPKI·NPKI 인증서와 스티커 메모를 백업한 뒤 삭제 |
| 사용 기록 | 최근 문서와 열어 본 폴더, 탐색기 검색, 원격 데스크톱 접속 기록, 클립보드, 알림 기록, Office 알림 기록과 잠금 파일, 메모장의 저장하지 않은 탭, 임시 파일과 오피스 자동 복구본, 휴지통 |
| 시스템 | 배경 화면, 시작 프로그램·예약 작업·작업 표시줄 아이콘, 개발 도구 설정, 문서 작성자 정보, 복원 지점 |

### 안전하게

- 복사가 끝난 파일만 PC에서 삭제합니다. 중간에 멈추면 원본은 삭제하지 않고, 다시 실행하면 이어서 진행합니다.
- Windows·프로그램 폴더와 백신의 랜섬웨어 감시용 파일은 건드리지 않습니다. 강제 제거도 남길 프로그램이 쓰는 폴더는 지우지 않습니다.
- 쿨메신저 쪽지는 USB에 백업한 뒤에만 PC에서 삭제합니다.
- 복사하는 동안 남은 시간을 보여 주고, 끝날 때까지 PC가 절전 모드로 들어가지 않게 합니다.
- OneDrive·Dropbox·Google Drive 같은 클라우드 동기화 폴더는 기본으로 제외합니다.
- Microsoft 계정·학교 계정 연결처럼 직접 끊어야 하는 것은 완료 화면에서 방법을 알려 줍니다.
- 처리한 내용은 백업 폴더의 기록 파일에 남습니다.
- Office 알림 기록을 뺀 Windows 이벤트 기록과 백신의 검사 기록은 지우지 않습니다. 여기에 문서 이름이 남아 있을 수 있습니다. 공용 폴더(`C:\Users\Public`)와 예전 Windows 폴더(`C:\Windows.old`)는 검색하지 않으니, 둔 파일이 있으면 직접 확인하세요.

### 설치와 실행

1. 다운로드한 ZIP의 압축을 풀고 **Jimssa.exe**를 실행합니다. 따로 설치할 것은 없습니다.
2. 관리자 권한을 묻는 창에서 **예**를 누르면 프로그램 제거와 인증서 삭제까지 진행할 수 있습니다.
3. 열려 있는 한글·Office 문서는 저장하고 닫은 뒤 시작합니다.

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다. 백신이 실행을 막으면 예외로 등록한 뒤 다시 실행합니다.
