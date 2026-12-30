---
name: Jikyeo
name_ko: 지켜
tagline: 자리를 비운 사이 움직임을 녹화하고 휴대폰이나 다른 PC로 실시간 확인
tagline_en: Records movement while you are away and shows your camera live on your phone or another PC
description_en: |-
  Jikyeo (지켜, "guard") turns a PC with a webcam into a small security camera. While it is guarding, it records only when something moves, starting a few seconds before the movement. When you are out, open the camera on your phone and see the room live.

  Guarding can start with a button, when you lock Windows, or when nobody has used the PC for a while. It stops when you unlock or use the PC again. A small sign stays in the corner of the screen while it is guarding. You can choose the sensitivity and mark parts of the picture to ignore, such as a window or a TV. It keeps recording while Windows is locked. Sound is off by default; if you turn it on, the microphone is used only while a recording is being made.

  Recordings are ordinary MP4 files on your PC. Browse them by day on a timeline, keep the ones you need, and old ones are deleted by age or total size.

  On Android 10 or later, install the Jikyeo app, scan the QR code shown on the PC and the PC is registered. In the app you can watch live, start and stop guarding, play recordings, save them to your gallery, get a notification when something moves, change the PC's settings and lock the app with your fingerprint or screen lock. Several PCs can be registered. On an iPhone or any other phone, scan the same QR code and use it in the browser.

  You can also watch from another PC running Jikyeo. Make a connection code on the PC with the camera, enter it once on the other PC, and you can watch live, start and stop guarding, and play or save recordings there. The viewing PC doesn't need a webcam.

  Video goes straight from your PC to your phone or other PC, encrypted, and is not stored on any server. A public signaling server only introduces the two devices. There is no relay server, so some networks cannot connect. The app interface is in Korean.
category: system
platforms: [windows, android]
icon: ./icon.png
screenshots: [./live.png, ./pc.png, ./app.png, ./clips.png, ./phone.png, ./settings.png]
screenshot_titles: [지키는 중, 다른 PC에서 보기, 휴대폰 앱, 녹화된 움직임, 휴대폰 연결, 설정]
screenshot_titles_en: [Guarding, Watching from another PC, Phone app, Recordings, Connecting a phone, Settings]
requirements: [Windows 10·11 64비트, 웹캠(보기만 하는 PC는 없어도 됨), 휴대폰 앱은 Android 10 이상, 아이폰은 iOS 16.4 이상 사파리]
requirements_en: [Windows 10 or 11 (64-bit), A webcam (not needed on a PC used only for viewing), Android 10 or later for the app, iOS 16.4 or later (Safari) on iPhone]
order: 11
releases:
  - version: 1.5.0
    date: 2026-12-30
    channel: stable
    tag: jikyeo-v1.5.0
    notes:
      - "다른 PC의 카메라를 PC에서 볼 수 있습니다. 새로 생긴 [다른 PC] 화면에서 PC 번호와 연결 코드로 한 번 등록하면 실시간 보기, 크게 보기, 사진 찍기, 지키기 켜고 끄기, 녹화 영상 보기·저장·지우기를 할 수 있습니다. 두 PC 모두 1.5.0으로 업데이트하면 됩니다."
      - "카메라가 연결된 적 없는 PC에서는 화면을 잠그거나 PC를 안 쓴다고 해서 저절로 지키기를 시작하지 않습니다. 보기만 하는 PC에 '지키지 못하는 중'이 뜨지 않게 했습니다."
      - "위아래 뒤집기를 켜 두면 PC에서 녹화 영상을 볼 때 거꾸로 나오던 문제를 고쳤습니다."
      - "가끔 연결이 25초쯤 멈췄다가 다시 이어지던 문제를 고쳤습니다. 브라우저로 보는 휴대폰 화면에도 적용됩니다."
      - "휴대폰 앱은 1.1.0을 그대로 쓰면 됩니다."
    notes_en:
      - "You can now watch another PC's camera from a PC. On the new Other PC (다른 PC) screen, register once with a PC number and a connection code, then watch live, go full screen, take photos, start and stop guarding, and play, save or delete recordings. Update both PCs to 1.5.0."
      - "A PC that has never had a camera no longer starts guarding by itself when it is locked or idle, so viewing-only PCs don't show a camera error."
      - "Fixed recordings playing upside down on the PC when Flip was turned on."
      - "Fixed connections occasionally hanging for about 25 seconds before retrying. This also applies to the phone view in a browser."
      - "The phone app stays at 1.1.0."
    downloads:
      - type: portable
        filename: Jikyeo_1.5.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.5.0/Jikyeo_1.5.0_x64.zip
        size: 96159101
        sha256: 4c35230843815df21de4aa03b5c9af983517f6853fa08b70ef2ec424ff0cd78f
        arch: x64
      - type: portable
        lang: ko
        filename: Jikyeo_1.5.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.5.0/Jikyeo_1.5.0_x64_ko.zip
        size: 96159101
        sha256: 6a53eef4f356e3b0bb34e96fe67404351f6bb3d185097a4fca5dfb0c31465367
        arch: x64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: Jikyeo_1.1.0_Android.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.1.0/Jikyeo_1.1.0_Android.apk
        size: 5395696
        sha256: 989fe94e912c431d42fa60e330b00a019ebfed97620ba290c970866b675717c9
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Jikyeo_1.5.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.5.0/Jikyeo_1.5.0_x64-setup.exe
        size: 115528167
        sha256: 92c5d70b969bec3e6676c318e6cc6e005980371c4777609bac588085c46d142d
        arch: x64
  - version: 1.4.1
    date: 2026-12-30
    channel: stable
    tag: jikyeo-v1.4.1
    notes:
      - "화면을 잠그면 휴대폰으로 볼 수 없고 '다른 프로그램이 카메라를 쓰고 있습니다'가 뜨던 문제를 고쳤습니다. 잠긴 동안에도 녹화와 휴대폰 실시간 보기가 이어집니다."
      - "휴대폰에서 실시간 화면을 빠르게 껐다 켜면 영상이 나오지 않을 수 있던 문제를 고쳤습니다."
      - "카메라를 여는 중에 카메라나 화질을 바꾸면 적용되지 않던 문제를 고쳤습니다."
      - "휴대폰 앱은 1.1.0을 그대로 쓰면 됩니다."
    notes_en:
      - "Fixed the phone view not working while Windows was locked, with a message that another program was using the camera. Recording and the live view now continue while the PC is locked."
      - "Fixed the live picture possibly not appearing after turning it off and on quickly on the phone."
      - "Fixed a camera or quality change not being applied if made while the camera was opening."
      - "The phone app stays at 1.1.0."
    downloads:
      - type: portable
        filename: Jikyeo_1.4.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.4.1/Jikyeo_1.4.1_x64.zip
        size: 96146958
        sha256: ff1c617678b0b345a3d333b83ec1503819b6bb7747656ea7458be469bbb37172
        arch: x64
      - type: portable
        lang: ko
        filename: Jikyeo_1.4.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.4.1/Jikyeo_1.4.1_x64_ko.zip
        size: 96146958
        sha256: edbaa33d429c8606c93c5163da6dc46a3cf06107c380707bf74a20d677404fb5
        arch: x64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: Jikyeo_1.1.0_Android.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.1.0/Jikyeo_1.1.0_Android.apk
        size: 5395696
        sha256: 989fe94e912c431d42fa60e330b00a019ebfed97620ba290c970866b675717c9
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Jikyeo_1.4.1_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.4.1/Jikyeo_1.4.1_x64-setup.exe
        size: 115516967
        sha256: 9a483fc84f08805f9aa263d2cf76d6b2a68e650ffc08cd6c4a68a2a2c892df3a
        arch: x64
  - version: 1.4.0
    date: 2026-12-23
    channel: stable
    tag: jikyeo-v1.4.0
    notes:
      - "첫 화면에 소리 녹음 스위치를 넣고, 설정에도 소리 항목을 따로 만들었습니다. 처음에는 꺼져 있으니 소리가 필요하면 켜세요."
      - "마이크를 못 열거나 도중에 빠지면 녹화가 끝날 때까지 다시 연결합니다. 고른 마이크가 안 되면 다른 마이크로 녹음합니다."
      - "녹화하는 도중에 소리 녹음을 켜도 그때부터 소리가 들어갑니다."
      - "블루투스처럼 음질이 낮은 마이크로 녹음한 영상도 다른 재생 프로그램에서 소리가 나오도록 저장 형식을 AAC로 맞췄습니다."
      - "설정에서 마이크를 시험할 수 있습니다. 마이크가 막혔거나 음소거로 보이면 첫 화면에 알려 줍니다."
      - "휴대폰 앱은 1.1.0을 그대로 쓰면 됩니다."
    notes_en:
      - "Added a sound recording switch to the main screen and a separate Sound section in Settings. It is off at first, so turn it on if you want sound."
      - "If the microphone can't be opened or is unplugged, Jikyeo keeps trying until the recording ends. If the chosen microphone doesn't work, it uses another one."
      - "Turning on sound during a recording now adds sound from that point."
      - "Recordings from low-rate microphones, such as Bluetooth ones, are now saved as AAC so other players can play the sound."
      - "You can test the microphone in Settings. The main screen tells you if the microphone is blocked or seems muted."
      - "The phone app stays at 1.1.0."
    downloads:
      - type: portable
        filename: Jikyeo_1.4.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.4.0/Jikyeo_1.4.0_x64.zip
        size: 95783980
        sha256: a31840845ae1cfdeb0334e7c815197dfc012ab1d70dbe9d801a995650dd81afd
        arch: x64
      - type: portable
        lang: ko
        filename: Jikyeo_1.4.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.4.0/Jikyeo_1.4.0_x64_ko.zip
        size: 95783980
        sha256: 6f82f2af6d0546673a1a0594ebdbb0d1f4d04fbaf22feb54d5dcf474a8e482d7
        arch: x64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: Jikyeo_1.1.0_Android.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.1.0/Jikyeo_1.1.0_Android.apk
        size: 5395696
        sha256: 989fe94e912c431d42fa60e330b00a019ebfed97620ba290c970866b675717c9
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Jikyeo_1.4.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.4.0/Jikyeo_1.4.0_x64-setup.exe
        size: 115179013
        sha256: d8645110c07b333a2560c3dabec6f10c8ca358d2cde917f5a6e47def8e7cad2d
        arch: x64
  - version: 1.3.0
    date: 2026-12-23
    channel: stable
    tag: jikyeo-v1.3.0
    notes:
      - "hyot.dev 프로그램들과 색, 단추, 글자 모양을 맞춰 화면을 새로 다듬었습니다. 휴대폰 화면도 같이 바뀝니다."
      - "설정에 업데이트 항목이 생겼습니다. 지금 버전을 보고, [업데이트 확인]을 눌러 새 버전을 바로 받을 수 있습니다. 받는 동안 진행률이 보입니다."
    notes_en:
      - "Refreshed look. Colors, buttons and text now match the other hyot.dev apps. The phone screens change too."
      - "Settings now has an Updates section. It shows your version, and Check for updates fetches a new one right away, with download progress."
    downloads:
      - type: portable
        filename: Jikyeo_1.3.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.3.0/Jikyeo_1.3.0_x64.zip
        size: 95780436
        sha256: a01db4300b9908559697cb6bbc6676e20dfb1c86eed97f351bff2d6116180624
        arch: x64
      - type: portable
        lang: ko
        filename: Jikyeo_1.3.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.3.0/Jikyeo_1.3.0_x64_ko.zip
        size: 95780436
        sha256: 03ee2dc331952e931dfc9ff1e8b43300893fa688b29284763d09fb5abc74bed6
        arch: x64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: Jikyeo_1.1.0_Android.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.1.0/Jikyeo_1.1.0_Android.apk
        size: 5395696
        sha256: 989fe94e912c431d42fa60e330b00a019ebfed97620ba290c970866b675717c9
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Jikyeo_1.3.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.3.0/Jikyeo_1.3.0_x64-setup.exe
        size: 115177022
        sha256: 8495cd009c7a512f51af444aac3d9a7f6c035da8dc18040fd9d226078450d53e
        arch: x64
  - version: 1.2.1
    date: 2026-12-23
    channel: stable
    tag: jikyeo-v1.2.1
    notes:
      - "프로그램의 바탕인 Electron을 보안 지원이 끝난 37에서 45로 올림"
      - "트레이로만 켜 둔 PC는 받아 둔 새 버전을 다음에 켤 때 알림 없이 적용. 지키는 중이거나 휴대폰으로 보는 중에는 하지 않음"
      - "새 버전을 이어서 받지 못하면 홈페이지에서 받도록 안내"
      - "휴대폰 앱은 1.1.0 그대로 쓰면 됨"
    notes_en:
      - "Moved the app from Electron 37, which no longer gets security fixes, to 45"
      - "On PCs where Jikyeo only runs in the tray, a downloaded update is applied quietly the next time it starts, never while guarding or being watched from a phone"
      - "If an update can't be downloaded repeatedly, the app points you to the website"
      - "The phone app stays at 1.1.0"
    downloads:
      - type: portable
        filename: Jikyeo_1.2.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.2.1/Jikyeo_1.2.1_x64.zip
        size: 95778537
        sha256: 6fe3471a517acd193f18607e035d7f0ddf1b9e8840676a9832ff6fbaf03397f6
        arch: x64
      - type: portable
        lang: ko
        filename: Jikyeo_1.2.1_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.2.1/Jikyeo_1.2.1_x64_ko.zip
        size: 95778537
        sha256: dda14316380982b911662bd19ec06a6a4e6298e8144aa605868a4a0db25931c3
        arch: x64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: Jikyeo_1.1.0_Android.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.1.0/Jikyeo_1.1.0_Android.apk
        size: 5395696
        sha256: 989fe94e912c431d42fa60e330b00a019ebfed97620ba290c970866b675717c9
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Jikyeo_1.2.1_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.2.1/Jikyeo_1.2.1_x64-setup.exe
        size: 115175503
        sha256: f49d76178e292e492f22e4f4242189a50b8461c64f6a96487507510e5d11c0a4
        arch: x64
  - version: 1.2.0
    date: 2026-12-21
    channel: stable
    tag: jikyeo-v1.2.0
    notes:
      - 화면을 잠그고 15초쯤 지나면 카메라가 꺼지던 문제를 고침. 잠금 상태에서도 녹화와 휴대폰 실시간 보기가 이어짐
      - 소리도 녹음하는 설정 추가(기본은 꺼짐). 움직임이 잡힌 뒤부터 녹화가 끝날 때까지만 마이크를 켬
      - 휴대폰 앱은 1.1.0 그대로 쓰면 됨
    notes_en:
      - Fixed the camera turning off about 15 seconds after locking Windows. Recording and the live view on your phone now continue while the PC is locked
      - Added an option to record sound (off by default). The microphone is used only from the moment movement is detected until the recording ends
      - The phone app stays at 1.1.0
    downloads:
      - type: portable
        filename: Jikyeo_1.2.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.2.0/Jikyeo_1.2.0_x64.zip
        size: 79070568
        sha256: 43161b7fecc247b8a7bd822db271d1b3ef62d153aecfd3daca36f66061a846ea
        arch: x64
      - type: portable
        lang: ko
        filename: Jikyeo_1.2.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.2.0/Jikyeo_1.2.0_x64_ko.zip
        size: 79070568
        sha256: ba5718344f556ea0a6a8334ad28d28debeaf67b17e8ca567d8890c7bb9424759
        arch: x64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: Jikyeo_1.1.0_Android.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.1.0/Jikyeo_1.1.0_Android.apk
        size: 5395696
        sha256: 989fe94e912c431d42fa60e330b00a019ebfed97620ba290c970866b675717c9
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Jikyeo_1.2.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.2.0/Jikyeo_1.2.0_x64-setup.exe
        size: 94693721
        sha256: 93e84441aa2e6e9b3b20ccaee92cc2886e5166e57dea35eb356b671b562694cb
        arch: x64
  - version: 1.1.0
    date: 2026-12-21
    channel: stable
    tag: jikyeo-v1.1.0
    notes:
      - 첫 공개. 자리를 비운 사이 웹캠에 움직임이 잡히면 녹화하고, 밖에서 휴대폰으로 카메라를 실시간으로 볼 수 있음
      - 안드로이드 앱. QR 코드로 PC를 등록하고 지키기 켜고 끄기, 녹화 영상 보기·저장·지우기, 움직임 알림, PC 설정 바꾸기, 앱 잠금을 할 수 있음
      - 설치 없이 실행 파일 하나로 실행. 새 버전은 자동으로 받아서 바꿈
    notes_en:
      - First public release. Records when the webcam sees movement while you are away, and shows the camera live on your phone
      - Android app. Register a PC with a QR code, start and stop guarding, watch, save and delete recordings, get movement notifications, change the PC's settings and lock the app
      - Runs from a single file without installing. New versions are downloaded and applied automatically
    downloads:
      - type: portable
        filename: Jikyeo_1.1.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.1.0/Jikyeo_1.1.0_x64.zip
        size: 79066132
        sha256: 4896b2884ed4de278f8271003396c4dc16c18dc45132709f16fcef613eb27d82
        arch: x64
      - type: portable
        lang: ko
        filename: Jikyeo_1.1.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.1.0/Jikyeo_1.1.0_x64_ko.zip
        size: 79066132
        sha256: bbbca81a6b967cdb7e3a9434b88a910c50b77cbe8c89f3dce7e074fb08c3e407
        arch: x64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: Jikyeo_1.1.0_Android.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.1.0/Jikyeo_1.1.0_Android.apk
        size: 5395696
        sha256: 989fe94e912c431d42fa60e330b00a019ebfed97620ba290c970866b675717c9
      - type: installer
        label: 설치 파일
        label_en: Installer
        filename: Jikyeo_1.1.0_x64-setup.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/jikyeo-v1.1.0/Jikyeo_1.1.0_x64-setup.exe
        size: 94689339
        sha256: c2bbcae6174323f368e257805d66b7ce26d886acd2c115bb4167f59ecb76338c
        arch: x64
---

웹캠이 달린 PC를 집이나 사무실을 지키는 카메라로 씁니다. 자리를 비운 사이 움직임이 잡히면 그때만 녹화하고, 밖에서는 휴대폰이나 다른 PC로 지금 모습을 실시간으로 볼 수 있습니다.

### 움직일 때만 녹화

- 지키는 동안 움직임이 잡히면 녹화합니다. 움직이기 몇 초 전 모습부터 남고, 멈추면 녹화도 끝납니다.
- 지키기는 단추로 켜거나, 화면을 잠갔을 때(Win+L), PC를 한동안 쓰지 않을 때 저절로 켜지게 할 수 있습니다. 돌아와서 잠금을 풀거나 PC를 쓰면 멈춥니다.
- 화면이 잠겨 있어도 녹화와 휴대폰 실시간 보기가 끊기지 않습니다.
- 창밖이나 TV처럼 늘 움직이는 곳은 **보지 않을 곳**으로 정해 뺄 수 있습니다.
- 지키는 동안에는 화면 구석에 표시가 뜹니다.
- 소리는 녹음하지 않는 것이 기본입니다. 첫 화면이나 **설정 → 소리**에서 **소리 녹음**을 켜면 움직임이 잡힌 뒤부터 녹화가 끝날 때까지만 마이크를 켜고, 영상에 소리가 같이 들어갑니다. 움직이기 전 몇 초는 소리 없이 남습니다. 마이크가 잘 되는지는 옆의 **시험**으로 확인합니다. 휴대폰 실시간 보기에는 소리가 나오지 않습니다.

### 녹화 영상

- 날짜별로 시간표에 표시되고, 눌러서 바로 봅니다. 영상은 일반 MP4 파일로 이 PC에 저장됩니다.
- 정한 기간이나 용량을 넘으면 오래된 것부터 지웁니다. **보관**으로 표시한 영상은 남습니다.

### 휴대폰에서 보기

1. PC에서 지켜를 켜고 위쪽 **휴대폰 → QR 코드 보기**를 누릅니다.
2. 안드로이드폰은 지켜 앱을 받아 **QR 코드 찍기**로 찍습니다. 아이폰은 기본 카메라로 찍으면 사파리에서 열립니다.
3. 등록하면 기본 설정이 나옵니다. 그다음부터는 앱을 열면 바로 연결됩니다.

- 카메라를 실시간으로 보고, 지키기를 켜고 끄고, 녹화 영상을 보거나 휴대폰에 저장하고 지울 수 있습니다.
- 움직임이 잡히거나 카메라가 끊기면 휴대폰으로 알립니다. 아이폰은 사파리에서 홈 화면에 추가한 뒤 켤 수 있습니다.
- PC 이름, 자동으로 지키기, 민감도, 화질, 보관 기간 같은 PC 설정을 휴대폰에서도 바꿀 수 있습니다.
- 앱에서는 지문이나 화면 잠금으로 여는 **앱 잠금**을 걸 수 있고, PC를 여러 대 등록할 수 있습니다.

### 다른 PC에서 보기

1. 두 PC에 지켜 1.5.0 이상을 켭니다. 보는 쪽 PC에는 웹캠이 없어도 됩니다.
2. 카메라가 있는 PC에서 **다른 PC → 연결 코드 만들기**를 누릅니다.
3. 볼 PC에서 **다른 PC**를 열고 PC 번호와 연결 코드를 넣습니다. **복사**한 글을 PC 번호 칸에 붙여 넣으면 두 칸이 한 번에 채워집니다.

- 한 번 등록하면 다음부터는 목록에서 **보기**만 누르면 됩니다. PC를 여러 대 등록해 두고 한 대씩 골라 봅니다.
- 실시간으로 보면서 크게 보기, 사진 찍기, 지키기 켜고 끄기를 할 수 있습니다. 녹화 영상도 바로 보고, 이 PC에 저장하고, 지울 수 있습니다.
- 다른 화면으로 옮기거나 창을 닫으면 영상 받기를 멈춥니다. 소리는 실시간 보기에 나오지 않고, 소리 녹음을 켜고 녹화한 영상에는 들어 있습니다.

### 알아 둘 점

- 영상은 PC에서 휴대폰이나 다른 PC로 바로 가고(암호화) 다른 서버에 저장되지 않습니다. 두 기기를 이어 주는 신호만 공개 PeerJS 서버를 거칩니다.
- 연결 코드는 10분 동안 한 번만 쓸 수 있습니다. 등록한 휴대폰과 다른 PC는 카메라가 있는 PC에서 언제든 연결을 해제할 수 있습니다.
- PC가 켜져 있어야 합니다. 지키는 동안에는 절전 모드로 들어가지 않습니다. 노트북은 덮개를 닫거나 배터리만으로 오래 두면 Windows가 절전으로 넣으므로, 충전기를 꽂고 덮개를 열어 두세요.
- 중계 서버가 없어서 회사·학교 Wi-Fi처럼 직접 연결이 막힌 곳에서는 연결되지 않을 수 있습니다. 이때는 휴대폰은 모바일 데이터로, PC는 휴대폰 핫스팟으로 바꿔 보세요.
- 다른 사람이 드나드는 곳에 카메라를 두려면 찍는다는 것을 미리 알리고 동의를 받아야 합니다. 내가 없는 자리에서 다른 사람들이 나눈 대화를 녹음하면 통신비밀보호법에 어긋날 수 있으니, 소리 녹음은 혼자 쓰는 공간에서만 켜세요.

### 설치와 실행

1. 다운로드한 ZIP의 압축을 풀고 **지켜.exe**를 계속 둘 폴더(예: 문서)에 옮긴 뒤 실행합니다. 처음 한 번만 준비하는 데 10초쯤 걸립니다.
2. 안드로이드 앱은 휴대폰에서 이 페이지를 열어 받습니다. 설치할 때 **출처를 알 수 없는 앱** 허용을 물으면 허용합니다.

지울 때는 **설정 → 일반 → 이 PC에서 지우기**를 누르고 실행 파일을 지웁니다. 녹화한 영상은 남습니다. 녹화 영상 위치: `동영상\지켜`, 설정 위치: `%APPDATA%\Jikyeo\`

Windows에서 "PC 보호" 창이 뜨면 **추가 정보** → **실행**을 누릅니다.
