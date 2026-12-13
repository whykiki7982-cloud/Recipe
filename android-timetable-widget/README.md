# 연호 시간표 · 안드로이드 투명 위젯 (APK)

홈 화면에 **투명한 주간 격자표**를 띄우는 앱입니다.
「연호 시간표」 웹앱(`docs/lesson-timetable/`)과 **같은 Firebase 실시간 DB**를 읽어서, 웹에서 시간표를 고치면 위젯에도 그대로 나타납니다.

- 웹 시간표: <https://whykiki7982-cloud.github.io/Recipe/lesson-timetable/>
- 앱 이름: **연호 시간표 위젯** · 패키지 `com.yeonho.timetablewidget` · v1.1.2 (versionCode 4)

## 위젯이 하는 일

| | |
| --- | --- |
| 모양 | **주간 격자표** — 월~일 7열 × 오전 9:00~오후 11:00(15시간). 배경 불투명도 **기본 0% = 완전 투명**, 배경화면 사진이 그대로 비침 |
| 수업 블록 | 웹 v14 와 같은 학생 색 둥근 사각형. 시작 시각·길이(30/40/60분)에 비례해 배치, 블록 밝기에 따라 흰/어두운 글씨 자동 |
| 겹침 | 같은 시간에 겹치는 수업은 웹 v14 `computeLayout` 과 **똑같은 규칙**으로 좌우 1/2 · 1/3 분할 |
| 오늘 | 오늘 요일은 금색 + 점 |
| 회비일 | 이름 뒤 숫자로 매월 회비일을 계산해 오늘부터 7일 안이면 **💰** 와 금색 테두리(파란 일정·이미 납부한 달은 제외) |
| 이름 | `*` 는 **🚗** 로 표시 (저장된 데이터는 건드리지 않음) |
| 새로고침 | 위젯의 **↻** 버튼 = 즉시(부제가 "새로고침 중…" 으로 바뀌고, OS 가 네트워크를 열어 주는 JobScheduler 작업으로 받아 옴), 그 외 15분마다 자동(JobScheduler 주기 작업 + 보조 알람) |
| 열기 | 위젯의 **↗** 또는 격자표를 누르면 시간표 웹앱이 열림 |
| 보기 방식 | **주간 격자표(기본)** / 요일별 목록 / 오늘만 — v1.0.0 의 세로 목록도 설정에서 그대로 쓸 수 있음 |
| 크기 | 4×4 칸 권장(최소 4×3), 가로·세로로 늘리고 줄일 수 있음. 크기가 바뀌면 그 크기에 맞춰 다시 그립니다 |

## v1.1.2 — 동기화 완전 수정

삼성 One UI(Android 14~16)가 홈 화면 위젯처럼 화면에 없는 앱의 **백그라운드 네트워크를 막아**
↻ 를 눌러도 어제 시간표가 그대로 보이던 문제를 고쳤습니다.

- **JobScheduler** 도입 (`Sync.java` · `SyncService.java`) — `NETWORK_TYPE_ANY` 조건으로 OS 가 네트워크를 열어 준 상태에서 실행.
  ↻ 를 누르면 **긴급(expedited) + 사용자 시작(user-initiated)** 작업으로 곧바로 실행하고, 실패하면 백오프를 두고 한 번 더 시도.
- **15분 자동 동기화**를 JobScheduler 주기 작업으로 옮기고, 기존 AlarmManager 알람은 보조로 남김(조용한 `ACTION_PERIODIC`).
- ↻ 를 누르면 **먼저 부제를 "새로고침 중…"** 으로 바꿔 눌린 느낌을 주고, 끝나면 최근 동기화 시각/오류를 보여 줌.
- `DataStore.refresh()` **캐시 버스팅** — `?t=<시각>` · `setUseCaches(false)` · `Cache-Control: no-cache, no-store` · `Pragma: no-cache`.
- 오프라인이면 기다리지 않고 "인터넷 연결 없음" 을 표시(저장 사본은 그대로 유지).
- `AndroidManifest.xml` 에 `ACTION_REFRESH`·`ACTION_PERIODIC` intent-filter, `SyncService`(BIND_JOB_SERVICE) 등록.
- 앱 화면에 **「배터리 절전에서 빼기」** 버튼 추가 — 삼성 「잠자기 앱」으로 잠들어 자동 동기화가 멈추는 것을 막는다.
- 앱 화면 상태줄에 **시간표 데이터 갱신 시각**(DB `updatedAt`)도 표시 — 위젯이 예전 사본인지 바로 알 수 있다.

## 아이콘

홈 화면 아이콘은 정현호 님이 고른 **에르메스 오렌지 A안**(가죽 질감 오렌지 바탕 + 금색 `YH` + 흰 점선 스티치)입니다.
원본 `downloads/yh-hermes-a.png` 하나에서 모든 크기를 뽑습니다.

- 일반 아이콘: `mipmap-mdpi·hdpi·xhdpi·xxhdpi·xxxhdpi/ic_launcher.png` (48·72·96·144·192)
- 둥근 아이콘: 같은 폴더의 `ic_launcher_round.png` (원형으로 잘라 냄)
- 적응형 아이콘(안드로이드 8.0+ 기본): `ic_launcher_foreground.png`(108dp) + 바탕색 `@color/icon_bg` `#E45108`.
  108dp 중 가운데 72dp 만 보이므로, 그림은 62% 크기로 가운데 놓고 바깥은 가죽 가장자리 색으로 이어 붙였습니다.
  minSdk 가 26 이라 실제 기기에서는 이 적응형 아이콘만 보입니다.

앱 아이콘을 누르면 **설정 화면**이 열립니다 — 위젯 미리보기(격자표는 위젯과 같은 Canvas 코드로 그림), 배경 불투명도 0~100%, 글자 크기(작게·보통·크게), 배경 위 글씨(어두운 배경용 흰 글씨 / 밝은 배경용 검은 글씨), 보기 방식(격자표/목록/오늘만), 지금 새로고침, 시간표 열기, 위젯 추가 안내.

### 격자표를 Bitmap 으로 그리는 이유

`RemoteViews` 만으로는 30/40/60분 비례 배치와 동시각 좌우 분할을 표현할 수 없습니다.
그래서 위젯 크기(`OPTION_APPWIDGET_MIN/MAX_WIDTH·HEIGHT` + 화면 밀도, RemoteViews 메모리 한도 = 화면 넓이의 1.5배)에 맞춰
`Canvas` 에 격자표를 그린 `Bitmap` 을 `ImageView` 에 넣습니다. 머리글·새로고침·열기 버튼은 `RemoteViews` 그대로라 실제로 눌립니다.

## 안전 규칙

- **DB 는 읽기만 합니다.** 앱 코드에서 Firebase 로 보내는 요청은 `GET` 하나뿐입니다(`DataStore.java`). 테스트 데이터를 쓰거나 지우지 않습니다.
- 받은 시간표는 기기에 마지막 사본으로 저장해, 인터넷이 끊겨도 마지막 시간표를 보여 줍니다.
- 서명 키(`keystore/`)는 이 저장소에 올리지 않습니다(`.gitignore`).

## 구조

```
android-timetable-widget/
  app/src/main/java/com/yeonho/timetablewidget/
    MainActivity.java              설정 · 미리보기 화면
    TimetableWidgetProvider.java   위젯 (AppWidgetProvider) · 새로고침
    TimetableWidgetService.java    위젯 목록 서비스 (RemoteViewsService)
    TimetableWidgetFactory.java    목록 한 줄씩 그리기 (요일 머리글 / 수업 줄)
    GridRenderer.java              주간 격자표 그리기 — 순수 자바(레이아웃·색·겹침 분할·글씨) · Pen 인터페이스
    AndroidPen.java                GridRenderer.Pen 의 Canvas 구현 (+ Bitmap 만들기)
    W.java                         위젯 화면(RemoteViews) · 크기 계산 · 색 · 인텐트
    DataStore.java                 Firebase GET · 파싱 · 캐시 · 설정값
    Dues.java                      회비일(💰) 판정 (웹 v14 규칙 이식)
    Lesson.java                    일정 한 건
    Alarms.java                    15분 자동 동기화 알람
    BootReceiver.java              재부팅 후 알람 재등록
  app/src/main/res/layout/widget_timetable.xml   위젯 틀 (머리글 + 격자 ImageView + 목록)
  app/src/main/res/xml/timetable_widget_info.xml 위젯 정보 (4×3, 30분 갱신)
```

## 빌드

### 1) GitHub Actions

워크플로 파일은 **`android-timetable-widget/build-apk.workflow.yml`** 에 있습니다.
(저장소에 연결된 GitHub App 에 `workflows` 권한이 없어 `.github/workflows/` 로 바로 올릴 수 없습니다.
`docs/…` 를 만들 때와 같은 이유입니다.)

켜는 방법 — 저장소 화면에서 한 번만 하면 됩니다.

1. <https://github.com/whykiki7982-cloud/Recipe> → **Add file** → **Create new file**
2. 이름: `.github/workflows/build-timetable-widget-apk.yml`
3. 아래 칸에 `android-timetable-widget/build-apk.workflow.yml` 내용을 그대로 붙여넣고 **Commit**

그 뒤로는 `android-timetable-widget/` 을 고쳐서 push 할 때마다, 또는 Actions 탭에서 직접 실행할 때마다
`assembleRelease` 로 APK 를 만들어 **Artifacts**(`yeonho-timetable-widget-apk`)에 올립니다.

서명 키를 쓰려면 저장소 Settings → Secrets and variables → Actions 에 아래를 넣어 주세요.
없으면 서명 없이 빌드됩니다(설치는 되지만, 나중에 서명이 바뀌면 지우고 다시 설치해야 합니다).

| secret | 값 |
| --- | --- |
| `KEYSTORE_BASE64` | `base64 -w0 keystore/yeonho-timetable-widget.p12` 결과 |
| `KEYSTORE_PASSWORD` | 키스토어 비밀번호 |
| `KEY_PASSWORD` | 키 비밀번호 (보통 같음) |
| `KEY_ALIAS` | `yeonho-timetable-widget` |

### 2) 로컬

```sh
cd android-timetable-widget
JAVA_HOME=<jdk17> ANDROID_HOME=<android-sdk> \
KEYSTORE_PASSWORD=... KEY_PASSWORD=... \
gradle assembleRelease        # 결과: app/build/outputs/apk/release/yeonho-timetable-widget-release.apk
```

## 휴대폰에 설치

1. 받은 `yeonho-timetable-widget.apk` 를 휴대폰으로 옮깁니다(카톡 ‘나에게 보내기’·USB·구글 드라이브 등).
2. 파일을 눌러 설치합니다. “출처를 알 수 없는 앱 설치 허용”을 한 번 켜야 합니다.
3. 홈 화면 빈 곳을 길게 눌러 **위젯** → **연호 시간표 (투명 위젯)** → 홈 화면으로 끌어다 놓습니다.
4. 위젯의 **↻** 를 한 번 눌러 최신 시간표를 받습니다.

> 처음 설치할 때 Play 프로텍트가 “알 수 없는 앱”이라고 물으면 **무시하고 설치**를 누르면 됩니다.
> 나중에 업데이트할 때는 같은 서명 키로 만든 APK 를 덮어 설치해야 기록·설정이 그대로 유지됩니다.
