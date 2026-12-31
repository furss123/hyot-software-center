---
name: School Today
name_ko: 오늘 학교
tagline: 우리 반 시간표와 학교 급식을 한 화면에서 확인하는 도구
tagline_en: Check your class timetable and school meals in one view
description_en: |-
  School Today brings your daily timetable and school meals together. Choose a Korean school and class, then pick a date to see both. School and subject names and meal menus appear in Korean.

  Open breakfast, lunch or dinner to see the dishes, calories, nutrition and origin details. Set the allergens you want to highlight. Recent timetables and menus stay available on the same device after they have loaded.

  Choose a theme, switch to larger timetable and meal text, or pick which meal the app shows first. On Windows, the app can start at sign-in or stay above your other windows.

  On a phone, open the web version and choose Add to Home Screen in your browser menu to install it like an app without downloading the APK.
category: classroom
platforms: [windows, android, web]
web: today-school
page_slug: today-school
icon: ./icon.png
cover: ./cover.webp
cover_fit: frame
requirements: [Windows 10 이상 64비트, Android 6.0 이상]
requirements_en: [Windows 10 or later (64-bit), Android 6.0 or later]
order: 2
releases:
  - version: 2.3.1
    date: 2026-12-31
    channel: stable
    tag: today-school-v2.3.1
    notes:
      - "Windows 위젯: 칸에 적은 글이 이 PC의 자동 완성 기록에 따로 남던 것을 고쳤습니다. 전에 쌓인 기록은 새 버전을 처음 켤 때 지웁니다."
      - "학교, 반, 설정은 그대로입니다. Android 앱은 바뀐 것이 없어 2.3.0 그대로입니다."
    notes_en:
      - "Windows widget: Text you typed was also being kept in an autofill record on this PC. It no longer is, and the old record is deleted the first time you open this version."
      - "Your school, class and settings stay as they are. The Android app has no changes and stays at 2.3.0."
    downloads:
      - type: installer
        label: Windows 위젯
        label_en: Windows widget
        filename: 오늘학교-위젯-2.3.1.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.3.1/today-school-widget-setup-2.3.1-x64.exe
        size: 4708479
        sha256: 08845a009870a964300521a48518b6beefca9caf4e3851e09907d404d79d3faa
        arch: x64
      - type: portable
        label: Windows 위젯 (ZIP)
        label_en: Windows widget (zip)
        filename: SchoolToday_2.3.1_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.3.1/SchoolToday_2.3.1_x64.zip
        size: 3025212
        sha256: c5288c54a62ed0f342e290bfd96bdd62fe710fcca43e467af0a95ddd99e5e2dc
        arch: x86-64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: 오늘학교-2.3.0.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.3.0/today-school-2.3.0.apk
        size: 4825149
        sha256: 83a4c88d24531ca0515e73a9e778716fb1fcda45beb64a9995ca0f8ff9c8c3f7
  - version: 2.3.0
    date: 2026-12-23
    channel: stable
    tag: today-school-v2.3.0
    notes:
      - "Windows 위젯·Android 앱·웹: hyot.dev 프로그램들과 색, 단추, 글자 모양을 맞춰 화면을 새로 다듬었습니다."
      - "Windows 위젯: 설정에 업데이트 항목이 생겼습니다. 지금 버전을 보고, [업데이트 확인]을 눌러 새 버전을 바로 받을 수 있습니다. 받는 동안 진행률이 보입니다."
    notes_en:
      - "Windows widget, Android app and web: Refreshed look. Colors, buttons and text now match the other hyot.dev apps."
      - "Windows widget: Settings now has an Updates section. It shows your version, and Check for updates fetches a new one right away, with download progress."
    downloads:
      - type: installer
        label: Windows 위젯
        label_en: Windows widget
        filename: 오늘학교-위젯-2.3.0.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.3.0/today-school-widget-setup-2.3.0-x64.exe
        size: 4708447
        sha256: 622e442fc89907e8815f0b3eb3710cfc01805f237a23154934c1e1164addf5cb
        arch: x64
      - type: portable
        label: Windows 위젯 (ZIP)
        label_en: Windows widget (zip)
        filename: SchoolToday_2.3.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.3.0/SchoolToday_2.3.0_x64.zip
        size: 3024862
        sha256: a68f0929a5ce06467f60253281e86f64957887293a8af076ba0a0814d8d6be06
        arch: x86-64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: 오늘학교-2.3.0.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.3.0/today-school-2.3.0.apk
        size: 4825149
        sha256: 83a4c88d24531ca0515e73a9e778716fb1fcda45beb64a9995ca0f8ff9c8c3f7
  - version: 2.2.0
    date: 2026-12-23
    channel: stable
    tag: today-school-v2.2.0
    notes:
      - "Windows 위젯: 프로그램 크기를 받을 때 기준 117MB에서 3MB로 줄임. ZIP에는 실행 파일 하나만 들어 있음"
      - "학교·반·테마·알레르기 표시 같은 설정과 창 자리는 그대로 이어짐. 설치해 쓰는 2.1.4와 2.1.5는 자동으로 바뀌고, ZIP을 풀어 쓰는 경우에는 이번 버전만 직접 받아야 함"
      - "급식·시간표가 비어 있으면 30분마다, 내용이 있으면 3시간마다 다시 확인. 켜 둔 채로도 늦게 올라온 급식이 나타남"
      - "Android 앱: 늦게 올라온 급식·시간표 다시 확인 반영"
      - "Android 앱 2.2.1: 맨 위 줄이 상태 표시줄에 가려지던 문제, 설정을 연 채 뒤로 단추를 누르면 앱이 꺼지던 문제, 오래된 휴대폰에서 빈 화면이 나오던 문제 수정. 쓰던 앱 위에 그대로 설치하면 됨"
    notes_en:
      - "Windows widget: The download shrinks from 117 MB to 3 MB, and the ZIP now contains a single program file"
      - "Your school, class, theme, allergen settings and window position carry over. Installed copies of 2.1.4 and 2.1.5 update themselves; if you use the ZIP, download this version yourself"
      - "Empty meals and timetables are checked again every 30 minutes, and filled ones every 3 hours, so late menus appear while the app stays open"
      - "Android app: Includes the same check for late meals and timetables"
      - "Android app 2.2.1: Fixes the top row hidden behind the status bar, the Back button closing the app while Settings was open, and a blank screen on older phones. Install it over your current app"
    downloads:
      - type: installer
        label: Windows 위젯
        label_en: Windows widget
        filename: 오늘학교-위젯-2.2.0.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.2.0/today-school-widget-setup-2.2.0-x64.exe
        size: 4704522
        sha256: 0e1dfc7c76758e92378e31cc7215b4a48a461df124febcb218bd98efff3cca23
        arch: x64
      - type: portable
        label: Windows 위젯 (ZIP)
        label_en: Windows widget (zip)
        filename: SchoolToday_2.2.0_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.2.0/SchoolToday_2.2.0_x64.zip
        size: 3019251
        sha256: a966deb656a20afd806034274e7a043225700f7c6f973aa81b3aae815cd1839a
        arch: x86-64
      - type: portable
        label: Windows 위젯 (ZIP)
        label_en: Windows widget (zip)
        lang: ko
        filename: SchoolToday_2.2.0_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.2.0/SchoolToday_2.2.0_x64_ko.zip
        size: 3019255
        sha256: 7546ed78fd30f2167e10c049f23fcea437b82924666c41c13847f739edf0e60d
        arch: x86-64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: 오늘학교-2.2.1.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.2.1/today-school-2.2.1.apk
        size: 4825061
        sha256: 58a7078066815a16340f29718dcaf7cc85a2df66eb57c40515f5eb7b3df9c70e
  - version: 2.1.5
    date: 2026-12-23
    channel: stable
    tag: today-school-v2.1.5
    notes:
      - 'Windows 위젯: ZIP을 풀어 쓰는 경우에도 새 버전을 뒤에서 받아 두고, [다시 시작]을 누르거나 프로그램을 끌 때 자동으로 바꿔 줌'
      - 2.1.4 이하 ZIP을 쓰고 있으면 이번 버전은 직접 받아야 하고, 다음 버전부터 자동으로 바뀜
      - Android 앱은 바뀐 것 없음 (2.1.3 그대로)
    notes_en:
      - 'Windows widget: Copies unpacked from the ZIP now update themselves too. The new version downloads in the background and is applied when you click Restart or quit the app'
      - If you use the ZIP of 2.1.4 or earlier, download this version yourself. Later versions update automatically
      - The Android app is unchanged (still 2.1.3)
    downloads:
      - type: installer
        label: Windows 위젯
        label_en: Windows widget
        filename: 오늘학교-위젯-2.1.5.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.5/today-school-widget-setup-2.1.5-x64.exe
        size: 88012124
        sha256: 44ec20fc789b7f53f11cd7c32867612c5b7243d3eb2d50810b19ec74378c06bc
        arch: x64
      - type: portable
        label: Windows 위젯 (ZIP)
        label_en: Windows widget (zip)
        filename: SchoolToday_2.1.5_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.5/SchoolToday_2.1.5_x64.zip
        size: 122798710
        sha256: 9f0c90f21bbdf13c5780748d1fc77807ed7292287680c39306fae08bd07389fe
        arch: x64
      - type: portable
        lang: ko
        label: Windows 위젯 (ZIP)
        label_en: Windows widget (zip)
        filename: SchoolToday_2.1.5_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.5/SchoolToday_2.1.5_x64_ko.zip
        size: 122798856
        sha256: 2af10b5a4b9b42649c83a92553588b0a747454f7ca1463953d12def12a127784
        arch: x64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: 오늘학교-2.1.3.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.3/today-school-2.1.3.apk
        size: 4821852
        sha256: f68d9ed6ab23cab2b5b88e48fac41ef80f650c86f1c104bd4117fa18ebe2b8eb
  - version: 2.1.4
    date: 2026-12-08
    channel: stable
    tag: today-school-v2.1.4
    notes:
      - "Windows 위젯: 새 버전 설치 파일을 뒤에서 미리 받아 두고 알려 줌. [다시 시작]을 누르면 바로 설치하고 다시 열리며, [나중에]를 누르면 프로그램을 끌 때 설치됨"
      - "'일주일 동안 보지 않기'를 체크하면 7일 동안 알리지 않음"
      - Android 앱은 바뀐 것 없음 (2.1.3 그대로)
    notes_en:
      - "Windows widget: The new installer now downloads in the background. Click Restart to install and reopen right away, or Later to install when you quit the app"
      - Check "Don't show for a week" to pause update notices for 7 days
      - The Android app is unchanged (still 2.1.3)
    downloads:
      - type: installer
        label: Windows 위젯
        label_en: Windows widget
        filename: 오늘학교-위젯-2.1.4.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.4/today-school-widget-setup-2.1.4-x64.exe
        size: 88008128
        sha256: 2f7d15b7224213feb918ab91db3ee58df9580e75e9b81981a786845630ede074
        arch: x64
      - type: portable
        label: Windows 위젯 (ZIP)
        label_en: Windows widget (zip)
        filename: 오늘학교-위젯-2.1.4.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.4/today-school-widget-2.1.4-x64.zip
        size: 122794226
        sha256: da10e1a01b21910e9e9d25de46965ffa2128fbd48577e428ea78c53fe2d4860b
        arch: x64
      - type: portable
        lang: ko
        label: Windows 위젯 (ZIP)
        label_en: Windows widget (zip)
        filename: SchoolToday_2.1.4_x64_ko.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.4/SchoolToday_2.1.4_x64_ko.zip
        size: 123335378
        sha256: f4a9c86d2e8f00274d215983296bc9d7d18894ab27635ea4a3979a2b853a9325
        arch: x64
      - type: portable
        lang: en
        label: Windows 위젯 (ZIP)
        label_en: Windows widget (zip)
        filename: SchoolToday_2.1.4_x64.zip
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.4/SchoolToday_2.1.4_x64.zip
        size: 123335232
        sha256: a88996441fb53b270e5c3cd06e295965639753571d931a645620ad356222eee3
        arch: x64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: 오늘학교-2.1.3.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.3/today-school-2.1.3.apk
        size: 4821852
        sha256: f68d9ed6ab23cab2b5b88e48fac41ef80f650c86f1c104bd4117fa18ebe2b8eb
  - version: 2.1.3
    date: 2026-11-30
    channel: stable
    tag: today-school-v2.1.3
    notes:
      - 화면 왼쪽 아래에 hyot.dev 홈페이지 바로가기 추가
    notes_en:
      - Added a hyot.dev homepage link in the bottom-left corner
    downloads:
      - type: installer
        label: Windows 위젯
        label_en: Windows widget
        filename: 오늘학교-위젯-2.1.3.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.3/today-school-widget-setup-2.1.3-x64.exe
        size: 88003703
        sha256: c8c3bae1c0466118fb8808bdc874e6b8790ef36175241022710d394651cf70e1
        arch: x64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: 오늘학교-2.1.3.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.3/today-school-2.1.3.apk
        size: 4821852
        sha256: f68d9ed6ab23cab2b5b88e48fac41ef80f650c86f1c104bd4117fa18ebe2b8eb
  - version: 2.1.2
    date: 2026-11-30
    channel: stable
    tag: today-school-v2.1.2
    notes:
      - 학교 PC에서 시간표가 가끔 불러와지지 않던 오류 수정
      - 일시적인 연결 오류는 자동으로 다시 시도하고 잠시 뒤 스스로 다시 불러옴
      - 급식이 없는 날 표시되는 그림이 깨져 보이던 문제 수정
    notes_en:
      - Fixed timetables occasionally failing to load on school PCs
      - Brief connection errors are retried automatically, then reloaded in the background
      - Fixed the broken illustration shown on days without meals
    downloads:
      - type: installer
        label: Windows 위젯
        label_en: Windows widget
        filename: 오늘학교-위젯-2.1.2.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.2/today-school-widget-setup-2.1.2-x64.exe
        size: 88003444
        sha256: 8b202a697f728ab71c3d05bd2c8d7588b731fa136b9f35e075cc601f8eb35027
        arch: x64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: 오늘학교-2.1.2.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.2/today-school-2.1.2.apk
        size: 4821626
        sha256: 8698a8c6a7154de4928b66f9b0eb85d05d9b5097bff7e184c680acd3ce80185d
  - version: 2.1.1
    date: 2026-11-24
    channel: stable
    tag: today-school-v2.1.1
    notes:
      - 시간표와 식판을 모티브로 새 아이콘과 삽화 제작
      - hyot.dev 색상과 서체에 맞춰 웹페이지 제목과 조작 버튼 배치 정리
      - 현재 설치 경로와 일치하는 Windows 자동 시작 상태 표시
    notes_en:
      - New timetable and lunch-tray icon and illustrations
      - Web page styling and controls follow the hyot.dev design
      - Windows startup status reflects the current installation path
    downloads:
      - type: installer
        label: Windows 위젯
        label_en: Windows widget
        filename: 오늘학교-위젯-2.1.1.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.1/today-school-widget-setup-2.1.1-x64.exe
        size: 88002673
        sha256: b579628196bba18706dd285670d0ef6068e7dfacb08802e7d82503172701ef49
        arch: x64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: 오늘학교-2.1.1.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.1/today-school-2.1.1.apk
        size: 4820843
        sha256: fcfcb7c6795107fbb7dbd79c763c734579565eb0f3a825ee90438f1a7af15221
  - version: 2.1.0
    date: 2026-11-24
    channel: stable
    tag: today-school-v2.1.0
    notes:
      - Windows 자동 시작과 항상 위에 표시를 앱 설정에서 변경
      - 시스템 설정·라이트·다크 테마, 큰 글자, 먼저 볼 급식 선택
      - 모바일에서 시간표와 급식으로 바로 이동
    notes_en:
      - Control Windows startup and always-on-top from the app
      - Choose a theme, larger text, and your preferred meal
      - Jump directly to timetable or meals on a phone
    downloads:
      - type: installer
        label: Windows 위젯
        label_en: Windows widget
        filename: 오늘학교-위젯_2.1.0.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.0/today-school-widget-setup-2.1.0-x64.exe
        size: 87882903
        sha256: c03f4835fb442b1fca41474d3ce20bc50152de8e4c0f89a4cba13871f8837e82
        arch: x64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: 오늘학교_2.1.0.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/today-school-v2.1.0/today-school-2.1.0.apk
        size: 4514951
        sha256: 74ed63cab5f4e1fdee0fe8a5c00c88f6ef452211b893bee5a32ecaeb457a3eed
  - version: 2.0.0
    date: 2026-11-24
    channel: stable
    notes:
      - 시간표와 급식을 같은 날짜로 조회하는 통합 화면
      - 웹과 Windows·Android 앱에 새 화면과 아이콘 적용
    notes_en:
      - View timetables and meals together using a shared date selector
      - Updated design and icons for the web, Windows and Android
  - version: 1.1.1
    date: 2026-11-24
    channel: stable
    notes:
      - Windows에서 위젯을 종료한 뒤에도 실행 중이라는 안내가 표시되어 업데이트가 막히던 문제 수정
    notes_en:
      - Fixed a Windows update error that reported the widget was still running after it had closed
  - version: 1.1.0
    date: 2026-11-23
    channel: stable
    notes:
      - Windows 위젯 실행 속도 개선 및 로그인 시 자동 시작
      - 브라우저에서 학교 등록과 급식 조회 지원
      - 학교 검색과 급식 조회 오류 처리 개선
    notes_en:
      - Faster Windows widget startup and automatic launch at sign-in
      - School registration and meal lookup in the browser
      - More reliable school search and meal loading
    downloads:
      - type: installer
        label: Windows 위젯
        label_en: Windows widget
        filename: 오늘급식-위젯_1.1.0.exe
        url: https://github.com/furss123/hyot-software-center/releases/download/today-meal-v1.1.0/today-meal-widget-setup-1.1.0-x64.exe
        size: 92918649
        sha256: 9011f5044fc835f9dd37bc6429249abe33ef9e9123ff0b3eeae2345ee75d07ce
        arch: x64
      - type: apk
        label: Android 앱
        label_en: Android app
        filename: 오늘급식_1.1.0.apk
        url: https://github.com/furss123/hyot-software-center/releases/download/today-meal-v1.1.0/today-meal-1.1.0.apk
        size: 5731433
        sha256: 6723c223570cfca021a626551fba7ce144fb59a71aa785f1a3b788de36add6fe
  - version: 1.0.0
    date: 2026-11-16
    channel: stable
    notes:
      - 첫 공개 버전
---

오늘 학교는 교시별 시간표와 학교 급식 메뉴를 한 화면에서 보여 주는 Windows·Android·웹 프로그램입니다. 학교와 학년·반을 한 번 선택한 뒤 요일을 선택하거나 이전 날·다음 날 버튼으로 날짜를 바꾸면 두 정보가 함께 바뀝니다.

### 시간표와 급식

- 시간표에서 교시별 과목을 확인합니다.
- 조식·중식·석식을 선택해 메뉴, 열량, 영양 정보와 원산지를 봅니다.
- 설정에서 화면 테마, 시간표·급식 글자 크기, 먼저 볼 급식과 알레르기 표시를 바꿉니다.
- 학교와 학급은 기기에 저장되며, 최근에 조회한 시간표와 급식을 다시 볼 수 있습니다.

### 설치와 실행

- **웹** · [오늘 학교 열기](/ko/today-school/)에서 학교와 학년·반을 선택합니다. 휴대폰 브라우저 메뉴의 **홈 화면에 추가**(iPhone은 공유 → 홈 화면에 추가)를 누르면 앱처럼 설치해 쓸 수 있습니다.
- **Windows** · 다운로드한 ZIP의 압축을 풀고 **오늘 학교.exe**를 실행합니다. 화면을 그리는 데 Microsoft Edge WebView2를 씁니다. Windows 11과 대부분의 Windows 10에는 이미 들어 있고, 없으면 받을 수 있게 안내합니다. 앱 설정이나 트레이 메뉴에서 로그인 시 자동 시작과 항상 위에 표시를 켜고 끌 수 있습니다.
- **Android** · 휴대폰에 APK를 내려받아 설치합니다. 앱 설치가 부담스러우면 위의 웹 버전을 홈 화면에 추가해도 됩니다.

학교가 나이스에 공개한 정보가 표시됩니다.
