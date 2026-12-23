# PC CLUB 1.3 · Supabase 축제 PC방

**[설치 프로그램 ZIP](https://github.com/minchan012309-spec/kiosk/releases/download/v1.3.3/PC-Club-Installers.zip)** · **[SQL·Edge Function 설정 파일](https://github.com/minchan012309-spec/kiosk/releases/download/v1.3.3/Supabase-Setup.zip)**

**[폰 / 관리자 웹](https://minchan012309-spec.github.io/kiosk/#/admin)** · **[키오스크 웹](https://minchan012309-spec.github.io/kiosk/#/kiosk)**

폰 웹을 처음 사용하려면 GitHub 저장소 Settings → Pages → Source를 **GitHub Actions**로 설정해야 합니다.

**[2026 작품 전시 화면](https://minchan012309-spec.github.io/kiosk/2026/)** · [작품 도서관](https://minchan012309-spec.github.io/kiosk/2026/library/) · [작품 슬라이드](https://minchan012309-spec.github.io/kiosk/2026/slide/) · [간식 가격표](https://minchan012309-spec.github.io/kiosk/2026/price/)

로컬 서버 없이 Supabase로 좌석·시간·머니·주문을 연결합니다. 먼저 [Supabase 최초 설정](docs/SUPABASE-SETUP-KO.md)에 따라 SQL·최초 소유자·계정 관리 Edge Function을 등록하세요.

- 대기 화면 → 키오스크 이름·학번·4~6자리 비밀번호 등록 → 해당 PC 로그인 화면 자동 표시 → 비밀번호 입장 시 타이머 시작.
- 게임 실행·전환, 프로그램 안 주문 팝업, 시간 연장, 만료 시 게임 종료·감사 잠금 화면.
- 관리자 여러 계정·개별 권한, 여러 현장 종료 비밀번호, 폰에서 상태 확인·킥·주문·종료 승인.
- 주문 알림 태블릿 화면([#/orders](https://minchan012309-spec.github.io/kiosk/#/orders)): 새 주문이 오면 알림음·음성(TTS)·카드 테두리 깜빡임, 확인 안 한 주문은 반복 알림.
- 간식은 관리자 → 상품 / 시간에서 공용·PC존 전용·환전소 전용으로 구분. 주문 알림도 PC존(`#/orders/pc`)·환전소(`#/orders/exchange`)·전체(`#/orders/all`)로 나뉨. PC 앱에서 환전소 전용 상품을 숨기려면 [008_product_zone.sql](supabase/migrations/008_product_zone.sql) 실행.
- 환전소 화면([#/exchange](https://minchan012309-spec.github.io/kiosk/#/exchange)): 이용자가 입장권 번호를 입력하면 보유 코인과 바꿀 수 있는 간식이 표시됨. 30초 동안 안 만지면 처음 화면으로 돌아감. SQL 변경 없음.
- Alt+F4 차단과 관리자 알림. 인터넷 장애 때 기기별 비상 종료 코드 지원.
- 화이트/다크/자동 모드, 네온 라임·픽셀 폰트, 서비스 이름·로고 설정.
- 각 PC에서 관리자 인증 후 게임 `.exe`를 직접 골라 로컬 실행 경로 지정.
- Electron 기본 아이콘을 레트로 CRT 아이콘으로 교체. Windows 빌드에서 EXE 리소스·바로가기·작업표시줄 아이콘 적용.

관리 노트북에는 Admin 설치 파일, 사용자 노트북에는 Station 설치 파일을 사용합니다. 게임은 각각 설치해야 합니다. 최초 Supabase 설정은 별도입니다. 실제 Windows 실기 동작과 Supabase SQL 적용 완료를 주장하지 않습니다.

## 개발 / 배포

Node.js 24 LTS로 `npm ci`, `npm run build`, `npm run dist:win`을 실행합니다. GitHub의 Publish PC Club ZIP 작업이 Windows 설치 파일과 SQL 묶음을 게시하고 Pages 작업이 관리자 웹을 게시합니다. 추가 테스트는 사용자의 요청에 따라 이번 게시에서 실행하지 않습니다.

`apps/web` React 화면 · `apps/launcher` Windows Electron 호스트 · `packages/shared` 공통 타입/클라우드 adapter · `supabase` SQL/Edge Function.

`apps/server`는 1.0 로컬 서버의 이전 코드이며 1.1 설치 프로그램은 이를 실행하지 않습니다. 1.0 SQLite 데이터 자동 이전은 제공하지 않습니다.

### Education / Enterprise 행사 계정

Windows 바탕 화면 전환을 제한하려면 [Windows 설정·복구 안내](windows-lockdown/README-KO.md)를 추가 적용하세요. 앱 설치와 별개의 Windows 관리자 설정이며, 게임과 같은 입력의 선택적 허용에는 제한이 있습니다. 실제 Windows 적용 검증은 아직 하지 않았습니다.

### 무설치형 Windows ZIP

[관리자·키오스크용](https://github.com/minchan012309-spec/kiosk/releases/download/v1.3.3/PC-Club-Admin-Portable.zip) · [학생 PC용](https://github.com/minchan012309-spec/kiosk/releases/download/v1.3.3/PC-Club-Station-Portable.zip)

전체 압축 해제 후 폴더 안 EXE를 실행하세요. [무설치 사용 안내](docs/PORTABLE-KO.md). 설정은 기존과 같이 Windows 사용자 AppData에 저장됩니다.

이용 중 오른쪽 위 `← 내 PC` 버튼을 누르면 시간·머니·주문 상태창이 열립니다. 일부 게임의 독점 전체화면에서는 가려질 수 있으므로 테두리 없는 전체화면을 사용하세요.

### 1.3.3 · 게임 종료 버튼, 게임팩

게임 중 오른쪽 위 메뉴의 `게임 종료` 버튼, 관리자 게임 화면의 `게임팩 가져오기(games.json)`, HTML 게임을 단독 전체화면 exe로 만드는 도구(`tools/html-to-exe`).

### 1.2 업데이트

**1.3 입장권 업데이트: [안내](docs/UPDATE-1.3-KO.md) · [004_tickets.sql](supabase/migrations/004_tickets.sql) 먼저 실행.**

[1.2 업데이트 안내](docs/UPDATE-1.2-KO.md). 기존 Supabase 프로젝트는 [003_layout_media_restart.sql](supabase/migrations/003_layout_media_restart.sql)을 먼저 적용하세요. 좌석 삭제·드래그 배치·순서 변경, 원격 재부팅, 상품·게임 미리보기 업로드, 로고 로딩 화면·기본 다크 모드, 종료 타이머 정리와 Windows 전용 Alt+F4 보호를 추가했습니다.

### 무설치 통합 다운로드

[PC-Club-Portable.zip 하나 받기](https://github.com/minchan012309-spec/kiosk/releases/download/v1.3.3/PC-Club-Portable.zip). 한 번 압축 해제하면 학생용 `Station`과 관리자용 `Server` 폴더가 나옵니다. 학생 PC에서는 Station만 실행하세요.

GitHub Pages의 브랜치 게시에서도 관리자 앱이 열리도록 저장소 루트의 `index.html`, `.nojekyll`, `pcclub-web/`에 빌드 결과를 함께 둡니다. 웹 코드 업데이트 시 `npm run build` 후 `node scripts/publish-web-root.mjs`를 실행하고 생성 파일도 커밋하세요. Pages 워크플로는 공개 주소의 앱 모듈과 빌드 표시 파일을 확인한 뒤 성공 처리합니다.
