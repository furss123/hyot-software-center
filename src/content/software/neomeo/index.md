---
name: Neomeo
name_ko: 너머
tagline: 휴대폰이나 다른 PC에서 내 Windows PC를 원격으로 조종
tagline_en: Control your Windows PC from a phone or another PC
description_en: |-
  Neomeo (너머) lets you control one of your own PCs from another, for example your home PC from work and back. Run it on both, then connect with the other PC's 9-digit ID and password. The screen, sound, mouse, keyboard and copied text all go through.

  The mouse cursor is drawn on your PC, so it follows without delay; the remote PC's own cursor is hidden while you control it.

  The received resolution is automatic by default: when the remote PC gets busy or the network slows down, it drops the resolution to keep the delay low and raises it again once things settle. You can also pick the resolution, 60 or 30 fps and the bitrate yourself, in settings or from the remote window. If the connection drops it reconnects by itself.

  Files go both ways: send files from your PC to the remote PC's Downloads folder (or drop them on the remote window), or fetch the files you copied with Ctrl+C on the remote PC. You can also view all the remote monitors at once and switch between them with Ctrl+Alt+Shift+Left/Right.

  Copy and paste works for files too: copy or cut files with Ctrl+C or Ctrl+X on one PC and paste them with Ctrl+V on the other, in Explorer or any folder, up to 1 GB at a time. A cut file is moved: once pasted, the original goes to the Recycle Bin on the PC it came from. Turn it off in settings if you don't want it.

  On Android 10 or later, extract the Android ZIP and open the APK to install Neomeo. Turn on sharing in Neomeo on the Windows PC and enter its 9-digit ID and password on your phone. Android 1.8.3 saves the password on this device by default after a successful login. Tap the PC in your recent connections to reconnect. Tap × to remove both the entry and its saved password. Use the screen as a trackpad or tap directly, type, use shortcuts and transfer files. Received files go to Downloads/너머. You can also open https://hyot.dev/neomeo/ in a phone or tablet browser.

  The remote window has a small menu button at the top that you can drag anywhere. Its menu switches monitors, changes the remote PC's resolution (it goes back when you disconnect), sends keys such as Alt+Tab and locks the mouse to the window for games. Immersive mode (Ctrl+Shift+I) sends keys such as the Windows key, Alt+Tab and Alt+F4 to the remote PC instead of yours, and can keep the cursor inside the remote window.

  Windows blocks input from normal programs to windows running as administrator, such as Task Manager or installers. Turn on admin window control on the remote PC (needs administrator rights once) and those windows can be controlled too, including UAC prompts; otherwise the remote window tells you why input stopped.

  The remote PC does not need a monitor. If its monitor is off or unplugged, remote control without a monitor (on by default; asks for administrator rights once the first time the window opens) makes Neomeo add a virtual monitor only while you are connected, sized to your screen, and removes it when you disconnect or a real monitor comes back.

  A public signaling server only introduces the two PCs; the screen and input go directly between them, encrypted. There is no relay server, so some networks cannot connect. A locked remote PC can be unlocked with its Windows password or PIN once you turn on lock screen unlock there (needs administrator rights once); the lock screen itself cannot be viewed. The app interface is in Korean.
category: system
platforms: [windows, android]
icon: ./icon.png
screenshots: [./connect.png, ./remote.png, ./web.png, ./host.png, ./settings.png, ./update.png]
screenshot_titles: [연결, 원격 화면, 휴대폰·태블릿, 이 PC 공유, 공유 설정, 일반 설정과 업데이트]
screenshot_titles_en: [Connect, Remote window, Phone and tablet, Share this PC, Sharing settings, General settings and updates]
requirements: [조종받는 PC는 Windows 10·11 64비트, 휴대폰 앱은 Android 10 이상, 최신 Android 시스템 WebView 권장]
requirements_en: [Windows 10 or 11 (64-bit) on the remote PC, Android 10 or later for the app, Up-to-date Android System WebView recommended]
order: 10
releases:
  - version: 1.10.5
    date: 2026-12-23
    channel: stable
    tag: neomeo-v1.10.5
    notes:
      - "한/영 키를 실제 키보드와 같은 신호로 보냄. 조금 길게 눌러도 한글과 영문이 여러 번 바뀌지 않음"
      - "Print Screen, 뒤로 가기·계산기 같은 특수 키, 화상 키보드로 누른 키도 상대 PC로 감"
      - "숫자판이 상대 PC의 Num Lock과 상관없이 누른 대로 들어감"
      - "몰입 모드에서 오른쪽 Shift가 안 되던 문제를 고침"
      - "Alt+Tab으로 원격 창을 벗어날 때 상대 PC 프로그램의 메뉴가 열리거나, Shift가 눌린 채 남던 문제를 고침"
      - "글을 복사하고 바로 붙여넣으면 전에 복사한 글이 들어가던 문제를 고침"
      - "브라우저로 연결했을 때 한/영 키가 안 되던 문제와, 트랙패드 방식에서 가끔 다른 곳이 눌리던 문제를 고침"
      - "Android 앱 1.8.4: 휴대폰에 연결한 키보드의 한/영·한자 키가 되고, 트랙패드 방식에서 가끔 다른 곳이 눌리던 문제를 고침. 새 APK를 받아 덮어 설치하면 됨"
      - "두 PC를 모두 업데이트해야 키 관련 수정이 다 적용됨"
    notes_en:
      - "The Korean/English key is now sent exactly as a real keyboard sends it. Holding it a little long no longer switches back and forth"
      - "Print Screen, special keys such as Back and Calculator, and keys from on-screen keyboards now reach the remote PC"
      - "The number pad types what you pressed whatever the remote PC's Num Lock state"
      - "Fixed the right Shift key not working in immersive mode"
      - "Fixed a menu opening on the remote PC when you left the window with Alt+Tab, and Shift staying pressed"
      - "Fixed the previously copied text being pasted when you pasted right after copying"
      - "In a browser, fixed the Korean/English key not working and taps in trackpad mode sometimes landing in the wrong place"
      - "Android app 1.8.4: the Korean/English and Hanja keys on a keyboard connected to the phone now work, and taps in trackpad mode no longer land in the wrong place. Install the new APK over the old one"
      - "Update both PCs to get all of the keyboard fixes"
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.10.5_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.5/Neomeo_1.10.5_x64-setup.exe
        size: 116532738
        sha256: 3b16afddd980445def73fbb222238c62abde25c8dcf1dab4ce21b3de0e7190b2
        arch: x64
      - type: portable
        filename: Neomeo_1.10.5_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.5/Neomeo_1.10.5_x64.zip
        size: 159276451
        sha256: d31818bd27b0bbb8f0cf995a7e99f7b96a3f331f7d4be60da18a2fc87e8157e8
        arch: x64
      - type: portable
        lang: ko
        filename: Neomeo_1.10.5_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.5/Neomeo_1.10.5_x64_ko.zip
        size: 159276451
        sha256: 815c40085a4680a3cd83663ccefaa2582c3998d7ad67b46eabc1f48dc1af5f0a
        arch: x64
      - type: other
        label: Android용 ZIP 다운로드 (APK 1.8.4)
        label_en: Download Android ZIP (APK 1.8.4)
        filename: Neomeo_1.8.4_Android.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-android-v1.8.4/Neomeo_1.8.4_Android.zip
        size: 1736837
        sha256: 7719530f9fa58573e2851c18f5c24b0c7bc18104b73b1cbcc27b44896ab77092
  - version: 1.10.4
    date: 2026-12-23
    channel: stable
    tag: neomeo-v1.10.4
    notes:
      - "설정에 업데이트 항목이 생김. 지금 버전을 보고, [업데이트 확인]을 눌러 새 버전을 바로 받을 수 있음"
    notes_en:
      - "Settings now has an Updates section. It shows your version, and Check for updates fetches a new one right away"
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.10.4_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.4/Neomeo_1.10.4_x64-setup.exe
        size: 116528844
        sha256: ab4f95eedbf85029de2dc2cea6aaf749d21b226cb8e5b4a2d764d65b0c728c0d
        arch: x64
      - type: portable
        filename: Neomeo_1.10.4_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.4/Neomeo_1.10.4_x64.zip
        size: 159271170
        sha256: 4ab70c5013320e51dff0beae16d6484f9105c867174ea79e183c08e7d9795cbc
        arch: x64
      - type: portable
        lang: ko
        filename: Neomeo_1.10.4_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.4/Neomeo_1.10.4_x64_ko.zip
        size: 159271170
        sha256: 1ccb151271ad63f4cab7e2ff744d697b88854d4db60ab59208b2ac57de15d8c7
        arch: x64
      - type: other
        label: Android용 ZIP 다운로드 (APK 1.8.3)
        label_en: Download Android ZIP (APK 1.8.3)
        filename: Neomeo_1.8.3_Android.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-android-v1.8.3/Neomeo_1.8.3_Android.zip
        size: 1810443
        sha256: e7c15d4e9fe767e97c288605b49b57ccd71ae0b8b26a70997f5e081ab63c3538
  - version: 1.10.3
    date: 2026-12-23
    channel: stable
    tag: neomeo-v1.10.3
    notes:
      - "프로그램의 바탕인 Electron을 보안 지원이 끝난 37에서 45로 올림"
      - "트레이로만 켜 둔 PC는 받아 둔 새 버전을 다음에 켤 때 알림 없이 적용. 원격으로 연결된 동안에는 하지 않음"
      - "새 버전을 이어서 받지 못하면 홈페이지에서 받도록 안내"
      - "휴대폰 앱은 바뀐 것 없음 (1.8.3 그대로)"
    notes_en:
      - "Moved the app from Electron 37, which no longer gets security fixes, to 45"
      - "On PCs where Neomeo only runs in the tray, a downloaded update is applied quietly the next time it starts, never during a remote session"
      - "If an update can't be downloaded repeatedly, the app points you to the website"
      - "The phone app is unchanged (still 1.8.3)"
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.10.3_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.3/Neomeo_1.10.3_x64-setup.exe
        size: 116527653
        sha256: b32e9a29e46f659a93218878af28c8db8038c994087c8b7770299cbc488cf696
        arch: x64
      - type: portable
        filename: Neomeo_1.10.3_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.3/Neomeo_1.10.3_x64.zip
        size: 159269528
        sha256: a0b7baeeea6d1c84a15e00a8df46113f3fa4e9e2d7ec638ea0de0a0c91aa389e
        arch: x64
      - type: portable
        lang: ko
        filename: Neomeo_1.10.3_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.3/Neomeo_1.10.3_x64_ko.zip
        size: 159269528
        sha256: 35dc6b7004979f1727a77185a7782f790cedc88b93b1c3da7a9389f6a631aff9
        arch: x64
      - type: other
        label: Android용 ZIP 다운로드 (APK 1.8.3)
        label_en: Download Android ZIP (APK 1.8.3)
        filename: Neomeo_1.8.3_Android.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-android-v1.8.3/Neomeo_1.8.3_Android.zip
        size: 1810443
        sha256: e7c15d4e9fe767e97c288605b49b57ccd71ae0b8b26a70997f5e081ab63c3538
  - version: 1.10.2
    date: 2026-12-23
    channel: stable
    tag: neomeo-v1.10.2
    notes:
      - 자동 업데이트와 도우미 파일 '다시 받기'가 내려받기 서버에서 거절되어 실패할 수 있던 문제를 고침. 1.10.1 이하에서 업데이트가 되지 않으면 이 버전을 직접 받아 설치
    notes_en:
      - Fixed auto-update and the helper file re-download failing because the download server could refuse the request. If updating from 1.10.1 or earlier doesn't work, download and install this version yourself
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.10.2_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.2/Neomeo_1.10.2_x64-setup.exe
        size: 94968921
        sha256: 1c7f48e88bd75691cf99e9460e98c9f6aeccc51286dca63e0784d0e223a36dd4
        arch: x64
      - type: portable
        filename: Neomeo_1.10.2_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.2/Neomeo_1.10.2_x64.zip
        size: 134642813
        sha256: ff67f565145b503b361ad09763780a656c2ad718f75208ba026546ec8d18e356
        arch: x64
      - type: portable
        lang: ko
        filename: Neomeo_1.10.2_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.2/Neomeo_1.10.2_x64_ko.zip
        size: 134642813
        sha256: 7a8c7adf02685fb00cbf7612c43a01b09635c4f34b6153397f6ae7b17d8810f1
        arch: x64
      - type: other
        label: Android용 ZIP 다운로드 (APK 1.8.3)
        label_en: Download Android ZIP (APK 1.8.3)
        filename: Neomeo_1.8.3_Android.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-android-v1.8.3/Neomeo_1.8.3_Android.zip
        size: 1810443
        sha256: e7c15d4e9fe767e97c288605b49b57ccd71ae0b8b26a70997f5e081ab63c3538
  - version: 1.10.1
    date: 2026-12-23
    channel: stable
    tag: neomeo-v1.10.1
    notes:
      - 도우미 파일(NeomeoUnlock.exe)이 없어 모니터 없이 원격 조종·관리자 권한 창 조종·잠금 화면 풀기를 쓸 수 없을 때, 설정에 이유와 '다시 받기' 버튼이 나옴. 누르면 같은 버전을 내려받아 빠진 파일만 채움
      - 백신이 파일을 막거나 다시 지우면 어디서 확인해야 하는지 알려 줌
    notes_en:
      - When the helper file (NeomeoUnlock.exe) is missing, so remote control without a monitor, admin window control and lock screen unlock can't be used, settings now says why and shows a "다시 받기" (download again) button. It downloads the same version and puts back only the missing files
      - If antivirus software blocks or removes the file again, settings tells you where to check
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.10.1_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.1/Neomeo_1.10.1_x64-setup.exe
        size: 94968899
        sha256: 2f372b5580a4eb8ae65e48e90445072729f1b295961b4cbcd7950fd3bd514ef5
        arch: x64
      - type: portable
        filename: Neomeo_1.10.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.1/Neomeo_1.10.1_x64.zip
        size: 134642615
        sha256: f88d55a2c3d673ed39f12e0c0d7cec685451e7e8657993c80a38711e8b1448f7
        arch: x64
      - type: portable
        lang: ko
        filename: Neomeo_1.10.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.1/Neomeo_1.10.1_x64_ko.zip
        size: 134642615
        sha256: b10a36cdfc5b1fec44e41ea27c033c26584e71f31d46fd3130fa91d2245aa24a
        arch: x64
      - type: other
        label: Android용 ZIP 다운로드 (APK 1.8.3)
        label_en: Download Android ZIP (APK 1.8.3)
        filename: Neomeo_1.8.3_Android.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-android-v1.8.3/Neomeo_1.8.3_Android.zip
        size: 1810443
        sha256: e7c15d4e9fe767e97c288605b49b57ccd71ae0b8b26a70997f5e081ab63c3538
  - version: 1.10.0
    date: 2026-12-21
    channel: stable
    tag: neomeo-v1.10.0
    notes:
      - 원격 PC와 파일 복사·붙여넣기·잘라내기 붙여넣기가 됨. 한쪽 PC 탐색기에서 파일이나 폴더를 Ctrl+C(복사) 또는 Ctrl+X(잘라내기)하면 반대쪽 PC에서 Ctrl+V로 바로 붙여넣을 수 있음. 보내는 진행 상황은 원격 창 아래에 표시됨
      - 잘라내기한 파일은 붙여넣어 옮겨지면 원래 PC의 원본이 휴지통으로 감(복사는 원본이 그대로). 연결하기 전에 복사해 둔 파일과 1GB가 넘는 파일은 자동으로 옮기지 않고, 큰 파일은 메뉴 '파일'로 보냄
      - 설정에 '복사·잘라내기한 파일 붙여넣기' 추가(기본 켜짐). 받는 PC에서 '파일 주고받기'도 켜져 있어야 함. 붙여넣기용 임시 파일은 너머를 끄면 지워짐
    notes_en:
      - Files can now be copied, cut and pasted between PCs. Press Ctrl+C or Ctrl+X on files or folders in Explorer on one PC, then Ctrl+V on the other. Progress shows at the bottom of the remote window
      - 'A cut file is moved: once pasted, the original goes to the Recycle Bin on the PC it came from (copying leaves it). Files copied before connecting and anything over 1 GB are not moved automatically; send big files from the "File" menu'
      - New setting "Paste copied and cut files" (on by default). The receiving PC also needs "File transfer" turned on. The temporary files made for pasting are deleted when Neomeo quits
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.10.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.0/Neomeo_1.10.0_x64-setup.exe
        size: 94967133
        sha256: 22cde5032208c135a088df993fdf80ea9bb6c340bf37d5e0ec1cd8da903784fa
        arch: x64
      - type: portable
        filename: Neomeo_1.10.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.0/Neomeo_1.10.0_x64.zip
        size: 135223828
        sha256: 07b139a4e2158d64c1a9904279eea2c87a547ec789ef63a930aae22ca034a5e0
        arch: x64
      - type: portable
        lang: ko
        filename: Neomeo_1.10.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.10.0/Neomeo_1.10.0_x64_ko.zip
        size: 135223828
        sha256: e1ac03851186ef6c2c5abdf763137b048fe432b6f01a78a0b7e07c320953d5b5
        arch: x64
      - type: other
        label: Android용 ZIP 다운로드 (APK 1.8.3)
        label_en: Download Android ZIP (APK 1.8.3)
        filename: Neomeo_1.8.3_Android.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-android-v1.8.3/Neomeo_1.8.3_Android.zip
        size: 1810443
        sha256: e7c15d4e9fe767e97c288605b49b57ccd71ae0b8b26a70997f5e081ab63c3538
  - version: 1.9.3
    date: 2026-12-18
    channel: stable
    tag: neomeo-v1.9.3
    notes:
      - 창을 닫고 트레이에만 두고 쓰면 새 버전이 나와도 알림이 안 보이던 문제를 고침. 새 버전이 준비되면 트레이 알림이 한 번 뜨고, 트레이 아이콘 메뉴에 '새 버전 업데이트 (다시 시작)'가 생김
      - 원격 연결 중에는 알림도 업데이트도 하지 않음(연결이 끊기지 않게). 연결이 끝나면 그때 알려 줌. 창이 열려 있을 때 쓰던 알림 카드와 '일주일 동안 보지 않기'는 그대로
    notes_en:
      - Fixed new versions going unnoticed when Neomeo only runs in the tray. When an update is ready, a tray notification appears once and the tray menu gets "Update to new version (restart)"
      - No notification or update while a remote session is active, so connections are never dropped; it tells you once the session ends. The in-window card and "Don't show for a week" work as before
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.9.3_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.9.3/Neomeo_1.9.3_x64-setup.exe
        size: 94962890
        sha256: a7e37738a3c9240547358c8ac28877293f298998ca8f38f70b62a214ce74f934
        arch: x64
      - type: portable
        filename: Neomeo_1.9.3_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.9.3/Neomeo_1.9.3_x64.zip
        size: 135217621
        sha256: 0904f8c92586bb791d61fa585902d3a17dfd2c4fde81bfbb27a9a0d4771e3516
        arch: x64
      - type: portable
        lang: ko
        filename: Neomeo_1.9.3_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.9.3/Neomeo_1.9.3_x64_ko.zip
        size: 135217621
        sha256: ae4f1476e446ef61d9b7f8283b7d34d463002a9ba008e27104bd9dc5ac772c96
        arch: x64
      - type: other
        label: Android용 ZIP 다운로드 (APK 1.8.3)
        label_en: Download Android ZIP (APK 1.8.3)
        filename: Neomeo_1.8.3_Android.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-android-v1.8.3/Neomeo_1.8.3_Android.zip
        size: 1810443
        sha256: e7c15d4e9fe767e97c288605b49b57ccd71ae0b8b26a70997f5e081ab63c3538
  - version: 1.9.2
    date: 2026-12-18
    channel: stable
    tag: neomeo-v1.9.2
    notes:
      - 모니터 없이 원격 조종이 기본으로 켜짐. 예전부터 쓰던 PC도 업데이트한 뒤 너머 창을 처음 열 때 관리자 확인을 한 번 묻고 켬. 관리자 권한 창 조종·잠금 화면 풀기는 지금 상태 그대로 둠
      - 업데이트 직후 저절로 다시 뜬 창이나 원격 연결 중에는 묻지 않음(아무도 누를 사람이 없는 확인 창이 원격 조종을 막지 않게). 거절하면 다시 묻지 않고, 나중에 설정에서 켤 수 있음
    notes_en:
      - Remote control without a monitor is now on by default. PCs that already had Neomeo ask for administrator rights once, the first time you open the window after updating. Admin window control and lock screen unlock stay as they are
      - It does not ask in the window that reopens right after an update or during a remote session, so an unanswered prompt cannot block remote control. If you decline it does not ask again, and you can turn it on later in settings
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.9.2_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.9.2/Neomeo_1.9.2_x64-setup.exe
        size: 94962209
        sha256: 21e686d3620a149f70d77f98d34b1823c953029feca79ce6d1769a982715501f
        arch: x64
      - type: portable
        filename: Neomeo_1.9.2_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.9.2/Neomeo_1.9.2_x64.zip
        size: 134633007
        sha256: c6f4b6235429331f14655a96695ab51a343e525c1f1e5df37bc4abcc15e266fb
        arch: x64
      - type: portable
        lang: ko
        filename: Neomeo_1.9.2_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.9.2/Neomeo_1.9.2_x64_ko.zip
        size: 134633007
        sha256: cf7f2c16fb6f4fb6984ba22899523e8ced5b786aaf8d09fe378f2ed5e9cc6b62
        arch: x64
      - type: other
        label: Android용 ZIP 다운로드 (APK 1.8.3)
        label_en: Download Android ZIP (APK 1.8.3)
        filename: Neomeo_1.8.3_Android.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-android-v1.8.3/Neomeo_1.8.3_Android.zip
        size: 1810443
        sha256: e7c15d4e9fe767e97c288605b49b57ccd71ae0b8b26a70997f5e081ab63c3538
  - version: 1.9.1
    date: 2026-12-18
    channel: stable
    tag: neomeo-v1.9.1
    notes:
      - 원격 창 메뉴에서 항목에 마우스를 올리면 메뉴 아래쪽에 무엇을 하는 기능인지 짧은 설명이 나옴. 몰입 모드·화면·파일·키 보내기 하위 메뉴의 항목도 하나하나 설명함
      - 설정에서 설명이 없던 '공유할 화면'·'소리 보내기'·'창을 닫으면 트레이로'에도 설명을 붙임
    notes_en:
      - In the remote window's menu, hovering an item shows a short description of what it does at the bottom of the menu, including every item in the immersive mode, screen, file and send keys submenus
      - Added descriptions to the settings rows that had none
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.9.1_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.9.1/Neomeo_1.9.1_x64-setup.exe
        size: 94961823
        sha256: d3d7acc8b8117f8a591f560559da8c0af13bab7fc58e735f13f843c6aaa5f1f1
        arch: x64
      - type: portable
        filename: Neomeo_1.9.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.9.1/Neomeo_1.9.1_x64.zip
        size: 134632571
        sha256: 60c81c401b8833db596a7a00fc20ff89466e997b370b06fb30784e0a26f88693
        arch: x64
      - type: portable
        lang: ko
        filename: Neomeo_1.9.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.9.1/Neomeo_1.9.1_x64_ko.zip
        size: 134632571
        sha256: 463b4f96c451ca60c39f74e288ddb87ea5bbe32b82a7cbfeeacb4c118557ea30
        arch: x64
      - type: other
        label: Android용 ZIP 다운로드 (APK 1.8.3)
        label_en: Download Android ZIP (APK 1.8.3)
        filename: Neomeo_1.8.3_Android.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-android-v1.8.3/Neomeo_1.8.3_Android.zip
        size: 1810443
        sha256: e7c15d4e9fe767e97c288605b49b57ccd71ae0b8b26a70997f5e081ab63c3538
  - version: 1.9.0
    date: 2026-12-18
    channel: stable
    tag: neomeo-v1.9.0
    notes:
      - 모니터 없이 원격 조종. 상대 PC의 모니터가 꺼져 있거나 빠져 있어도 연결하는 동안만 가상 모니터를 만들어 화면을 보여 줌. 해상도는 보는 PC 화면 비율에 맞추고, 연결을 끊거나 실제 모니터가 다시 켜지면 바로 없앰
      - 설정 → 이 PC 공유 → '모니터 없이 원격 조종'에서 켬(관리자 확인 한 번). '모두 켜기'와 새로 설치한 뒤 처음 묻는 관리자 확인에도 들어감
      - 가상 모니터는 너머가 직접 만든 드라이버로, 그 PC에서만 쓰는 서명으로 등록하고 너머를 지우면 함께 지움
      - 새 화면 엔진. 상대 PC 화면을 직접 캡처·압축해서 보내서 화면이 크게 바뀔 때 더 빨리 보임. 안 되는 PC는 예전 방식으로 자동으로 돌아감
      - 연결 중에 모니터를 꽂거나 빼면 원격 창 '화면' 메뉴의 모니터 목록이 바로 바뀜
    notes_en:
      - Remote control without a monitor. If the remote PC's monitor is off or unplugged, Neomeo adds a virtual monitor only while you are connected, sized to your screen, and removes it when you disconnect or a real monitor comes back
      - Turn it on in Settings → Share this PC → Remote control without a monitor (administrator rights once). Turn all on and the first-run prompt include it
      - The virtual monitor uses Neomeo's own driver, signed for that PC only, and is removed when you uninstall Neomeo
      - New screen engine that captures and encodes the remote screen directly, so big screen changes show up faster. PCs where it cannot run fall back to the previous method
      - The monitor list in the remote window's screen menu updates right away when a monitor is plugged in or removed
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.9.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.9.0/Neomeo_1.9.0_x64-setup.exe
        size: 94960824
        sha256: 75af4be31807be816eb0a2aba7a563060eb160019480da0895edf3e2de570716
        arch: x64
      - type: portable
        filename: Neomeo_1.9.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.9.0/Neomeo_1.9.0_x64.zip
        size: 134631117
        sha256: ab6fdefcc483ba0c6e6cc9830f2d4c35b728bdb2e50b767f86f36dafddc387f8
        arch: x64
      - type: portable
        lang: ko
        filename: Neomeo_1.9.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.9.0/Neomeo_1.9.0_x64_ko.zip
        size: 134631117
        sha256: c176fee07b1e5735c8e1dd4fc76b1bad0733273ed349acff4f24e40dd618f90d
        arch: x64
      - type: other
        label: Android용 ZIP 다운로드 (APK 1.8.3)
        label_en: Download Android ZIP (APK 1.8.3)
        filename: Neomeo_1.8.3_Android.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-android-v1.8.3/Neomeo_1.8.3_Android.zip
        size: 1810443
        sha256: e7c15d4e9fe767e97c288605b49b57ccd71ae0b8b26a70997f5e081ab63c3538
  - version: 1.8.3
    date: 2026-12-17
    channel: stable
    tag: neomeo-v1.8.3
    notes:
      - 네트워크로 깨우기(Wake-on-LAN)를 없앰. 최근 연결의 '깨우기' 버튼과 설정의 '네트워크로 깨우기' 줄이 사라지고, 최근 연결에 저장돼 있던 깨우기 정보도 지움
      - 설정의 '모두 켜기'와 새로 설치한 뒤 처음 묻는 관리자 확인은 관리자 권한 창 조종·잠금 화면 풀기 두 가지만 켬
      - Android 앱 1.8.3은 비밀번호를 저장하면 다음부터 최근 연결에서 바로 접속할 수 있습니다. Windows 버전 변경은 위 두 가지입니다.
    notes_en:
      - Removed Wake on LAN. The Wake button in recent connections and the Wake over the network row in settings are gone, and the saved wake info is deleted
      - Turn all on and the first-run admin prompt now turn on only admin window control and lock screen unlock
      - Android 1.8.3 can now remember your password for one-tap reconnection
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.8.3_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.8.3/Neomeo_1.8.3_x64-setup.exe
        size: 94715888
        sha256: d7dcf767f2a35042ffb78bf4af86d37bc6f9fa4c46e66795a4df7e7174a6ff0a
        arch: x64
      - type: portable
        filename: Neomeo_1.8.3_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.8.3/Neomeo_1.8.3_x64.zip
        size: 134917610
        sha256: 7bb710150fb37a6c12b90c74b28fa58c69c8fa61abfda5e6c9267471149f06ca
        arch: x64
      - type: portable
        lang: ko
        filename: Neomeo_1.8.3_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.8.3/Neomeo_1.8.3_x64_ko.zip
        size: 134917610
        sha256: 47ac9c97413131e98e0b7a2d844bc9df36cf747a9bcd072acbdc080b945f433f
        arch: x64
      - type: other
        label: Android용 ZIP 다운로드 (APK 1.8.3)
        label_en: Download Android ZIP (APK 1.8.3)
        filename: Neomeo_1.8.3_Android.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-android-v1.8.3/Neomeo_1.8.3_Android.zip
        size: 1810443
        sha256: e7c15d4e9fe767e97c288605b49b57ccd71ae0b8b26a70997f5e081ab63c3538
  - version: 1.8.2
    date: 2026-12-14
    channel: stable
    tag: neomeo-v1.8.2
    notes:
      - 12월 17일 Android용 ZIP 추가. 압축을 풀고 APK를 설치하면 휴대폰이나 태블릿에서 PC에 연결할 수 있습니다.
      - 새로 설치하면 처음 창을 열 때 관리자 확인 한 번으로 네트워크로 깨우기·관리자 권한 창 조종·잠금 화면 풀기를 모두 켬. 다른 설정은 원래대로 모두 켜진 채로 시작
      - 이미 쓰던 PC는 설정 → 이 PC 공유에 '모두 켜기'가 생김. 꺼져 있거나 업데이트가 필요한 것만 한 번에 켬
    notes_en:
      - Added the Android ZIP on December 17. Extract it and install the APK to connect to a PC from your phone or tablet.
      - New installs turn on Wake on LAN, admin window control and lock screen unlock with one admin prompt the first time the window opens. Every other setting already starts on
      - Existing installs get a 'Turn all on' button under Settings → Share this PC that turns on (or updates) whatever is off
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.8.2_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.8.2/Neomeo_1.8.2_x64-setup.exe
        size: 94721261
        sha256: af02440051feb64ebc31ac52e7c9fe0e7b87c0accabd24dab4016f7d6e7595e9
        arch: x64
      - type: portable
        filename: Neomeo_1.8.2_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.8.2/Neomeo_1.8.2_x64.zip
        size: 134341841
        sha256: 61cb643ebfc9880abc2bd0efd62a761d1977c075f9fc9746a198632219749c8f
        arch: x64
      - type: portable
        lang: ko
        filename: Neomeo_1.8.2_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.8.2/Neomeo_1.8.2_x64_ko.zip
        size: 134924923
        sha256: 6dafce0ab3bdafa99584b9d166b40dc43eb651afccc47989e18214fbe3867fde
        arch: x64
      - type: other
        label: Android용 ZIP 다운로드 (APK)
        label_en: Download Android ZIP (APK)
        filename: Neomeo_1.8.2_Android.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.8.2/Neomeo_1.8.2_Android.zip
        size: 1806106
        sha256: b6dba53c56229088b0eea378f4afde6ead16b77d952fa55bd6c588eb0ae8a23d
  - version: 1.8.1
    date: 2026-12-14
    channel: stable
    tag: neomeo-v1.8.1
    notes:
      - 모니터가 여러 대이거나 배율이 다른 PC에서 '관리자 권한 창 조종'을 켜 두면 클릭 위치가 어긋나던 문제 해결. 그 PC 설정에 '업데이트'가 나오면 한 번 눌러 주세요
      - 공유기 없이 공인 IP를 바로 쓰는 PC는 다른 네트워크에서도 '깨우기'를 시도함
    notes_en:
      - Fixed clicks landing in the wrong place with admin window control on PCs with several monitors or mixed scaling. Click Update in that PC's settings once when it appears
      - PCs that use a public IP directly (no router) can now be woken from other networks too
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.8.1_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.8.1/Neomeo_1.8.1_x64-setup.exe
        size: 94698597
        sha256: 4b2c3e4b03b5b66d81939dad14c16ef4ec330e5bdf7361fa8f8ea513779a5b26
        arch: x64
      - type: portable
        filename: Neomeo_1.8.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.8.1/Neomeo_1.8.1_x64.zip
        size: 134310990
        sha256: 261205b013fd8ef1e843b26ec5c8549cec05f2da37bdd217fef944031d6d66fa
        arch: x64
  - version: 1.8.0
    date: 2026-12-14
    channel: stable
    tag: neomeo-v1.8.0
    notes:
      - 파일 주고받기. 원격 창 메뉴에서 이 PC의 파일을 상대 PC로 보내거나, 상대 PC에서 복사(Ctrl+C)해 둔 파일을 이 PC로 가져옴. 원격 창에 파일을 끌어다 놓아도 보냄
      - 모든 모니터를 한 화면으로 보기. Ctrl+Alt+Shift+←/→로 모니터를 바로 바꿈
      - 네트워크로 깨우기. 절전 중인 PC를 최근 연결의 '깨우기'로 켬
      - 휴대폰·태블릿 브라우저에서 hyot.dev/neomeo로 조종
      - "'관리자 권한 창 조종'을 켜 두면 관리자 권한 확인(UAC) 창도 원격에서 보고 누를 수 있음. 이미 켜 둔 PC는 그 PC 설정에 나오는 '업데이트'를 한 번 누름"
    notes_en:
      - File transfer. Send files from your PC to the remote PC, or fetch the files copied with Ctrl+C on the remote PC. Dropping files on the remote window sends them too
      - View all monitors at once, and switch monitors with Ctrl+Alt+Shift+Left/Right
      - Wake a sleeping PC over the network from the recent list
      - Control your PC from a phone or tablet browser at hyot.dev/neomeo
      - With admin window control on, UAC prompts can be seen and clicked remotely. PCs that already had it on need one click on Update in their settings
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.8.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.8.0/Neomeo_1.8.0_x64-setup.exe
        size: 94697730
        sha256: ace08fc3cb4886d8b18e0dd6473984324ad1999f1ea282d720d6d669d1791edc
        arch: x64
      - type: portable
        filename: Neomeo_1.8.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.8.0/Neomeo_1.8.0_x64.zip
        size: 134309400
        sha256: 426b50e5963b624b9dc081683bb7cfe6b6d449c562ac1b9ef50bc160c98cd954
        arch: x64
  - version: 1.7.0
    date: 2026-12-09
    channel: stable
    tag: neomeo-v1.7.0
    notes:
      - 관리자 권한으로 실행된 창(작업 관리자, 설치 프로그램 등)이 맨 앞에 오면 원격 조종이 멈추던 문제 해결. 조종받을 PC에서 설정 → 이 PC 공유 → '관리자 권한 창 조종'을 켜면 이런 창도 조종할 수 있음(켤 때 관리자 확인 한 번)
      - 이 설정이 꺼져 있어서 조종이 막히면 원격 창에 이유를 알려 줌. 상대 PC에 관리자 권한 확인(UAC) 창이 떠 있을 때도 알려 줌
    notes_en:
      - Fixed control freezing when a window running as administrator (Task Manager, installers and so on) comes to the front. Turn on admin window control under Settings → Share this PC on the remote PC to control those windows too (asks for administrator rights once)
      - If input is blocked because that setting is off, the remote window tells you why. It also tells you when a UAC prompt is open on the remote PC
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.7.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.7.0/Neomeo_1.7.0_x64-setup.exe
        size: 94670430
        sha256: 790a049c12ada10236d1fb2725735733ce946937bb1cc0771d8bdfc9b0e74621
        arch: x64
      - type: portable
        filename: Neomeo_1.7.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.7.0/Neomeo_1.7.0_x64.zip
        size: 134275294
        sha256: 64d2f43501f5b7c407b699788a6ee15442dfb97e9b8a1fd92c0ad484ce464b87
        arch: x64
  - version: 1.6.0
    date: 2026-12-09
    channel: stable
    tag: neomeo-v1.6.0
    notes:
      - 원격 창 위쪽 막대 대신 작은 메뉴 버튼을 둠. 누르면 메뉴가 열리고, 끌어서 원하는 곳으로 옮길 수 있음
      - 몰입 모드 추가. Win 키, Alt+Tab, Alt+F4 같은 키를 내 PC가 아니라 상대 PC로 보내고, 마우스가 원격 창 밖으로 나가지 않게 할 수 있음. Ctrl+Shift+I로 켜고 끔
    notes_en:
      - The top bar in the remote window is replaced by a small menu button. Click it to open the menu, or drag it anywhere
      - Added immersive mode. Keys such as the Windows key, Alt+Tab and Alt+F4 go to the remote PC instead of yours, and the cursor can be kept inside the remote window. Toggle it with Ctrl+Shift+I
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.6.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.6.0/Neomeo_1.6.0_x64-setup.exe
        size: 94656697
        sha256: e091ee8b16dbc77cfb08cb0d53462cc93e1070d96bb527423016be21e91be714
        arch: x64
  - version: 1.5.3
    date: 2026-12-09
    channel: stable
    tag: neomeo-v1.5.3
    notes:
      - 연결된 상태에서 상대 PC에 이어폰이나 스피커를 꽂거나 빼면 몇 초 안에 소리를 켜거나 끔. 출력 장치가 없을 때 '띡띡' 소리가 나지 않게 더 확실히 막음
    notes_en:
      - Plugging in or removing headphones or speakers on the remote PC now turns sound on or off within a few seconds, and the beep with no audio output is blocked more reliably
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.5.3_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.5.3/Neomeo_1.5.3_x64-setup.exe
        size: 94650737
        sha256: 5795eceb33ed53d4636b9b39657a83c6955396b4ffa1cfcb7770946c2c18f607
        arch: x64
  - version: 1.5.2
    date: 2026-12-08
    channel: stable
    tag: neomeo-v1.5.2
    notes:
      - 새 버전 설치 파일을 뒤에서 미리 받아 두고 알려 줌. [다시 시작]을 누르면 바로 설치하고 다시 열리며, [나중에]를 누르면 프로그램을 끌 때 설치됨
      - "'일주일 동안 보지 않기'를 체크하면 7일 동안 알리지 않음"
    notes_en:
      - The new installer now downloads in the background. Click Restart to install and reopen right away, or Later to install when you quit the app
      - Check "Don't show for a week" to pause update notices for 7 days
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.5.2_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.5.2/Neomeo_1.5.2_x64-setup.exe
        size: 94650829
        sha256: 131b23f3ec7f8b822175f258bab41f2b43014113a5905211e7340aed7752a674
        arch: x64
  - version: 1.5.1
    date: 2026-12-08
    channel: stable
    tag: neomeo-v1.5.1
    notes:
      - 상대 PC에 스피커나 이어폰이 없을 때 '띡띡' 소리가 들리던 문제 고침. 이제 소리를 보내지 않고, 원격 창에서 소리를 켜면 이유를 알려 줌
    notes_en:
      - Fixed a repeating beep when the remote PC has no speakers or headphones. No sound is sent now, and the remote window tells you why when you turn sound on
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.5.1_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.5.1/Neomeo_1.5.1_x64-setup.exe
        size: 94646600
        sha256: 93edb149768f0ffe2fdb004811ecfdbde023bac578ec7c6beeb92eb8fb1928be
        arch: x64
  - version: 1.5.0
    date: 2026-12-08
    channel: stable
    tag: neomeo-v1.5.0
    notes:
      - 받는 해상도에 '자동' 추가(기본값). 상대 PC가 바쁘거나 네트워크가 느려져 지연이 늘면 해상도를 알아서 낮추고, 괜찮아지면 다시 올림
      - 원격 창이 작으면 창 크기에 맞춰 받아서 인코딩 지연을 줄임
      - 원격 창 위쪽 '화면' 메뉴에서 받는 해상도·초당 프레임·최대 전송량을 바로 바꿀 수 있음
    notes_en:
      - Added Auto for the received resolution (now the default). When the remote PC gets busy or the network slows down, the resolution drops, then goes back up once things settle
      - When the remote window is small, the screen is sent at a size that fits it, so encoding takes less time
      - Change the received resolution, fps and maximum bitrate from the Screen menu at the top of the remote window
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.5.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.5.0/Neomeo_1.5.0_x64-setup.exe
        size: 94646300
        sha256: 3cca8a8ceb67dc8199201e9409509bdb7617d6c1c2962bab1f0267a7435419fb
        arch: x64
  - version: 1.4.0
    date: 2026-12-08
    channel: stable
    tag: neomeo-v1.4.0
    notes:
      - 마우스 커서를 내 PC에서 바로 그려서 움직임이 바로 따라옴
      - 받은 화면을 바로 그리고 상대 PC 화면 변화를 더 자주 확인해서 화면 지연을 줄임
      - 창을 끌거나 스크롤할 때처럼 화면이 크게 바뀔 때 덜 밀림
      - 화면 인코딩을 지연이 적은 방식으로 고정
    notes_en:
      - The mouse cursor is drawn on your PC, so it follows without delay
      - Lower screen delay. Received frames are drawn right away and the remote screen is checked more often
      - Less lag when the screen changes a lot, such as dragging windows or scrolling
      - Screen encoding is fixed to the lower-latency method
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.4.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.4.0/Neomeo_1.4.0_x64-setup.exe
        size: 94644351
        sha256: 90212f170a601b4d9ababbc694d92228cdd3e0b0923dbacfe126be1ec79a1066
        arch: x64
  - version: 1.3.0
    date: 2026-12-08
    channel: stable
    tag: neomeo-v1.3.0
    notes:
      - 상대 PC에서 너머 창을 최소화하면 조종이 멈추던 문제 고침
      - 잠금 화면 풀기 추가. 상대 PC가 잠겨 있으면 원격 창에서 Windows 비밀번호나 PIN을 넣어 풂
    notes_en:
      - Fixed control freezing after minimizing the Neomeo window on the remote PC
      - Added lock screen unlock. When the remote PC is locked, type its Windows password or PIN in the remote window
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.3.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.3.0/Neomeo_1.3.0_x64-setup.exe
        size: 94563225
        sha256: 7f6b63349771b693fa4bdd40f329d565dfa3f07625b5fe6b468f2e38ed7dc4b0
        arch: x64
  - version: 1.2.0
    date: 2026-12-07
    channel: stable
    tag: neomeo-v1.2.0
    notes:
      - 첫 공개 버전
      - ID와 비밀번호로 연결, 화면·소리·마우스·키보드·클립보드
      - 60/30fps, 화질, 받는 해상도는 보는 쪽에서 정함
      - 원격 창에서 모니터 바꾸기, 상대 PC 해상도 바꾸기
      - 끊기면 자동으로 다시 연결, 상대 PC가 잠기면 알림
    notes_en:
      - First public release
      - Connect with an ID and a password; screen, sound, mouse, keyboard and clipboard
      - 60/30 fps, quality and received resolution are chosen by the viewing PC
      - Switch monitors and change the remote PC's resolution from the remote window
      - Reconnects by itself; tells you when the remote PC is locked
    downloads:
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Neomeo_1.2.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/neomeo-v1.2.0/Neomeo_1.2.0_x64-setup.exe
        size: 94450771
        sha256: f840c046c9e4005c9bd0b13b90b840905c702f4d8bf817c67809265e2df61a08
        arch: x64
---

집 PC와 회사 PC처럼 내 PC 두 대를 서로 원격으로 조종합니다. 두 PC에서 모두 실행하고, 상대 PC의 ID(숫자 9자리)와 비밀번호를 넣으면 연결됩니다. 화면과 소리를 받고, 마우스·키보드와 복사한 글자, 파일을 주고받습니다.

휴대폰이나 태블릿에서는 Android 앱 또는 [웹 버전](/neomeo/)으로 같은 ID와 비밀번호를 입력해 연결합니다.

### 연결하기

1. 조종받을 PC에서 **이 PC 공유**를 켜 두고 ID와 비밀번호를 확인합니다. Windows를 켜면 트레이에서 조용히 시작해서 늘 연결을 받을 수 있습니다.
2. 다른 PC에서 **연결**에 ID와 비밀번호를 넣습니다. 비밀번호를 저장해 두면 다음부터는 최근 연결에서 한 번에 들어갑니다.
3. 최근 연결에 상대 PC가 지금 켜져 있는지 표시됩니다.

### 원격 창

- 위쪽 가운데의 작은 아이콘을 누르면 메뉴가 열립니다. 아이콘은 끌어서 원하는 곳에 둘 수 있고, 다음에도 그 자리에 나옵니다.
- 메뉴: 전체 화면, 게임 마우스(마우스를 창에 가둠), 몰입 모드, 키 보내기(Win, Alt+Tab, Ctrl+Shift+Esc 등), 화면, 소리, 통계, 끊기
- **몰입 모드**: '키보드'를 고르면 Win 키, Alt+Tab, Alt+F4 같은 키도 내 PC가 아니라 상대 PC로 갑니다. '마우스'를 고르면 커서가 원격 창 밖으로 나가지 않습니다. 원격 창이 맨 앞에 있을 때만 적용되고, Ctrl+Alt+Del은 보낼 수 없습니다.
- **화면** 메뉴: 받는 해상도(자동·원본·1440p·1080p·720p), 60/30fps, 최대 전송량, 보낼 모니터(**모든 모니터**를 고르면 한 화면에 다 보임), 상대 PC 해상도. 바꾼 상대 PC 해상도는 연결을 끝내면 원래대로 돌아갑니다.
- **파일** 메뉴: '파일 보내기'로 이 PC의 파일을 상대 PC의 다운로드 폴더로 보냅니다. 원격 창에 파일을 끌어다 놓아도 됩니다. '복사한 파일 받기'는 상대 PC 탐색기에서 Ctrl+C로 복사해 둔 파일·폴더를 이 PC의 다운로드 폴더로 가져옵니다. 받는 쪽에서 '파일 주고받기'를 꺼 두면 막힙니다.
- **복사·붙여넣기**: 한쪽 PC 탐색기에서 파일이나 폴더를 Ctrl+C(복사) 또는 Ctrl+X(잘라내기)하면 반대쪽 PC에서 Ctrl+V로 바로 붙여넣을 수 있습니다. 상대 PC 화면 안의 탐색기에서 복사해도, 이 PC에서 복사한 걸 상대 PC 화면 안에 붙여넣어도 됩니다. 잘라내기는 붙여넣어 옮겨지면 원래 PC의 원본이 휴지통으로 갑니다. 연결하기 전에 복사해 둔 파일과 1GB가 넘는 파일은 자동으로 옮기지 않으니 위의 '파일 보내기'를 쓰세요.
- 받는 해상도는 기본이 **자동**입니다. 상대 PC가 바쁘거나 네트워크가 느려져 지연이 늘면 해상도를 낮추고, 괜찮아지면 다시 올립니다. 원격 창이 작으면 창 크기에 맞춰 받습니다.
- 마우스 커서는 내 PC에서 바로 그려서 지연 없이 따라옵니다. 그동안 상대 PC 화면의 커서는 숨겨지고, 연결을 끝내거나 그 PC 앞에서 마우스를 움직이면 다시 보입니다.
- 게임 마우스를 켜면 커서는 상대 PC 화면에 그려진 것으로 보입니다.
- 연결이 끊기면 90초 동안 자동으로 다시 연결합니다.

| 키 | 동작 |
|---|---|
| Ctrl+Alt+Shift+F | 전체 화면 |
| Ctrl+Alt+Shift+M | 게임 마우스 (풀기: Esc, 몰입 모드 키보드일 때는 Ctrl+Alt+Shift+M) |
| Ctrl+Shift+I | 몰입 모드 켜기·끄기 |
| Ctrl+Alt+Shift+←/→ | 이전·다음 모니터 |
| Ctrl+Alt+Shift+S | 통계 |
| Ctrl+Alt+Shift+Q | 연결 끊기 |

### 설정

- 원격 화면: 초당 프레임(60/30), 최대 전송량, 받는 해상도(기본 자동). 보는 쪽에서 정하고, 연결 중에 바꿔도 바로 적용됩니다.
- 이 PC 공유: 공유할 화면, 소리 보내기, 파일 주고받기, 복사·잘라내기한 파일 붙여넣기, 모니터 없이 원격 조종, 관리자 권한 창 조종, 잠금 화면 풀기
- 처음 설치하면 모두 켜진 채로 시작합니다. 관리자 권한이 필요한 세 가지(모니터 없이 원격 조종·관리자 권한 창 조종·잠금 화면 풀기)는 처음 창을 열 때 관리자 확인을 한 번 묻고, 거절하면 다시 묻지 않습니다. 나중에 켜려면 **이 PC 공유**의 **모두 켜기**를 누릅니다.
- 클립보드 공유, Windows 시작할 때 실행, 공유 중 절전 막기, 창을 닫으면 트레이로

### 휴대폰·태블릿으로 조종

1. Windows PC에서 너머를 실행하고 **이 PC 공유**를 켭니다. 한글을 입력하려면 PC용 너머 1.8.0 이상이 필요합니다.
2. Android 10 이상에서 **Android용 ZIP 다운로드**를 누르고 압축을 푼 뒤 APK를 열어 설치합니다. 설치 없이 쓰려면 휴대폰이나 태블릿 브라우저에서 [hyot.dev/neomeo](/neomeo/)를 엽니다.
3. 휴대폰에서 PC의 **9자리 ID**와 **비밀번호**를 입력하고 **연결**을 누릅니다. Android 앱에서 **이 기기에 비밀번호 저장**을 켜 두면 인증에 성공한 뒤 비밀번호가 기기에 암호화되어 저장됩니다. 공용 기기에서는 체크를 해제하세요.
4. 다음부터는 최근 연결에서 **바로 연결**을 누릅니다. 이전 버전에서 연결한 PC나 비밀번호를 바꾼 PC는 한 번 더 입력해 주세요. **×**를 누르면 이 기기에서 연결 기록과 저장된 비밀번호가 함께 삭제됩니다.

- 마우스는 두 가지 방식이 있습니다. **트랙패드**: 손가락으로 커서를 움직이고 톡 치면 클릭, 두 손가락으로 치면 오른쪽 클릭, 두 손가락으로 끌면 스크롤, 두 번 톡 친 뒤 끌면 끌기, 벌리면 확대. **화면 터치**: 누른 곳을 바로 클릭하고, 길게 누르면 오른쪽 클릭.
- 오른쪽 위 버튼으로 메뉴를 엽니다. 키보드(한글도 입력됨), 소리, 모니터, 화질, 자주 쓰는 단축키, 파일 보내기·받기, 연결 끊기가 있습니다.
- Android 앱에서 받은 파일은 **다운로드 → 너머** 폴더에 저장됩니다. 한 번에 최대 1GB, 파일 1,000개까지 받을 수 있습니다.
- 휴대폰과 PC가 직접 연결되므로, 회사·학교처럼 막힌 네트워크나 일부 모바일 데이터에서는 연결되지 않을 수 있습니다.

### 모니터 없이 원격 조종

모니터를 끄거나 빼 둔 PC도 원격으로 볼 수 있습니다.

- 기본으로 켜집니다. 새로 설치했거나 예전부터 쓰던 PC 모두, 너머 창을 처음 열 때 관리자 확인을 한 번 묻습니다. 거절했다면 **설정 → 이 PC 공유 → 모니터 없이 원격 조종**에서 켭니다.
- 켜진 모니터가 하나도 없을 때만, 연결하는 동안 가상 모니터를 만듭니다. 해상도는 보는 PC 화면 비율에 맞추고(받는 해상도 설정을 넘지 않음), 원격 창 **화면** 메뉴에서 바꿀 수 있습니다.
- 연결을 끊고 1분이 지나거나 실제 모니터가 다시 켜지면 가상 모니터를 바로 없앱니다. 실제 모니터가 켜져 있으면 만들지 않습니다.
- 가상 모니터는 너머가 직접 만든 드라이버를 씁니다. 켤 때 그 PC에서만 쓰는 서명을 새로 만들어 드라이버를 등록하고, 서명용 키는 바로 지웁니다. 끄거나 너머를 지우면 드라이버와 서명도 함께 지웁니다.

### 관리자 권한 창 조종

작업 관리자나 설치 프로그램처럼 관리자 권한으로 실행된 창이 상대 PC 맨 앞에 오면, Windows가 일반 프로그램의 입력을 막아서 원격 조종이 멈춥니다.

- 조종받을 PC에서 **설정 → 이 PC 공유 → 관리자 권한 창 조종**을 켜 두면, 너머 도우미 서비스가 입력을 대신 넣어서 이런 창도 조종할 수 있습니다. 켤 때 관리자 권한을 한 번 묻습니다.
- 켜 두면 관리자 권한 확인(UAC) 창도 원격 창에 보이고 '예'·'아니요'를 누를 수 있습니다. 1.7.0에서 이미 켜 둔 PC는 그 PC 설정에 나오는 **업데이트**를 한 번 눌러야 합니다.
- 꺼져 있을 때 조종이 막히면 원격 창 아래에 이유가 나옵니다.
- 잠금 화면과 Ctrl+Alt+Del 화면에는 입력하지 않습니다.

### 잠금 화면 풀기

상대 PC가 잠겨 있어도 Windows 비밀번호나 PIN으로 풀 수 있습니다.

1. 조종받을 PC에서 **설정 → 이 PC 공유 → 잠금 화면 풀기**를 켭니다. 이때 관리자 권한을 한 번 묻습니다.
2. **시험**을 누르고 비밀번호나 PIN을 넣으면 이 PC를 잠갔다가 잠시 뒤 풀어 봅니다.
3. 원격 창에서 상대 PC가 잠기면 비밀번호 칸이 나옵니다. 여기에 넣은 글자는 잠금 화면에만 들어갑니다.

- 비밀번호가 5번 틀리면 5분 동안 풀기를 막습니다.
- 로그인할 때 Ctrl+Alt+Del을 눌러야 하는 PC는 풀지 못할 수 있습니다.
- 관리자 권한 확인(UAC) 창이 떠 있을 때는 입력하지 않습니다.

### 알아 둘 점

- 두 PC를 이어 주는 신호만 공개 PeerJS 서버를 거치고, 화면과 입력은 두 PC가 직접 주고받습니다(암호화).
- 중계 서버가 없어서 회사·학교 방화벽처럼 직접 연결이 막힌 네트워크에서는 연결되지 않을 수 있습니다.
- 상대 PC에 켜진 모니터가 없으면 '모니터 없이 원격 조종'을 켜 둔 PC만 볼 수 있습니다. 꺼져 있으면 원격 창에 이유가 나옵니다.
- 잠금 화면과 로그인 화면은 보이지 않습니다. 관리자 권한 확인(UAC) 창은 '관리자 권한 창 조종'을 켰을 때만 보이고 누를 수 있습니다.
- 파일은 두 PC가 직접 주고받고, 받은 파일은 다운로드 폴더에 저장됩니다. 원하지 않으면 받는 PC에서 '파일 주고받기'를 끄면 됩니다.
- 비밀번호가 5번 틀리면 1분 동안 연결을 막습니다.

### 설치와 실행

1. 다운로드한 ZIP의 압축을 풀고 **Neomeo** 폴더 안의 **Neomeo.exe**를 실행합니다. 따로 설치할 것은 없고, 처음 창을 열 때와 관리자 권한이 필요한 기능을 켤 때만 관리자 권한을 묻습니다. 압축은 계속 둘 폴더(예: 문서)에 풀어 두세요.
2. 처음 실행하면 이 PC의 ID와 비밀번호가 만들어집니다. 비밀번호는 **이 PC 공유**에서 바꿀 수 있습니다.

설정은 이 PC에만 저장합니다. 데이터 위치: `%APPDATA%\Neomeo\`

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다.

설정에 "도우미 파일이 없어요"가 나오면 백신이 `NeomeoUnlock.exe`를 지웠을 수 있습니다. 백신의 검역소(Windows 보안은 **바이러스 및 위협 방지** → **보호 기록**)를 확인하고, hyot.dev에서 받은 너머가 맞으면 허용한 뒤 **다시 받기**를 누릅니다.
