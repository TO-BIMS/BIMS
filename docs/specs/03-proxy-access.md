# 03. 접근 제어 (src/proxy.ts)

> 출처: 개발 가이드 10·12장. Next.js 16 미들웨어 파일명은 `src/proxy.ts`.

## 원칙

- proxy는 **화면 이동을 위한 1차 관문**이다. 세션 쿠키 존재 여부로 리다이렉트만 하고, 실제 권한 확인은 Route Handler와 서버 컴포넌트에서 MUST 다시 한다.
- proxy에서 DB 조회를 하지 않는다. 역할·수강생 여부 판단은 페이지(서버 컴포넌트)나 API에서 한다.
- `/api/*`는 proxy에서 리다이렉트하지 않는다(API는 401/403 JSON으로 응답).
- 회원 세션 쿠키 확인은 `hasMemberSessionCookie(headers)`(`@repo/auth/session-cookie`)를 web·qr이 함께 쓴다. `@repo/auth` 본체는 불러올 때 DB를 열므로 proxy에서 import하지 않는다(#203).
- **이미 로그인한 사용자를 로그인·회원가입 화면에서 내보내는 일은 proxy가 아니라 그 page(서버 컴포넌트)가 한다**(2026-12-18 PM 결정). 실제 세션을 확인해 유효할 때만 보낸다. 쿠키만 보고 보내면 세션이 만료됐는데 쿠키가 남은 사용자가 다시 로그인할 수 없다.

## 보안 헤더 (2026-12-29 PM 결정)

4개 앱의 `next.config.ts`에서 모든 경로에 넣는다. 값은 `@repo/utils`의 `getSecurityHeaders`에 모아 함께 쓰고, qr만 카메라를 연다(#566). `X-Powered-By`는 끈다(`poweredByHeader: false`).

| 헤더 | 값 | 이유 |
| --- | --- | --- |
| `X-Content-Type-Options` | `nosniff` | 브라우저가 파일 형식을 추측해 실행하지 못하게 한다 |
| `X-Frame-Options`, `Content-Security-Policy` | `DENY`, `frame-ancestors 'none'` | 다른 사이트가 우리 화면을 끼워 넣지 못하게 한다 |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | 초대 링크 같은 전체 주소를 다른 사이트에 보내지 않는다 |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | 쓰지 않는 기능을 막는다. **qr만 `camera=(self)`**(QR 스캔) |

- 모든 API 응답(`/api/*`)에 `Cache-Control: no-store`를 넣는다. 개인정보가 담긴 응답이 브라우저에 저장되지 않게 하고, 요청할 때마다 서버의 최신 값을 받게 하기 위해서다. 라우트마다 넣지 않고 공용 코드 한 곳에서 넣는다.
- 스크립트까지 제한하는 CSP(`script-src`)는 넣지 않는다. GA4 · GTM, Sentry, Next.js 인라인 스크립트에 맞춘 설정이 따로 필요하다. 본문에 섞인 스크립트는 sanitize로 지운다(09번, 10번).
- 로그인 쿠키는 Better Auth가 `HttpOnly`, `Secure`(운영), `SameSite=Lax`로 만든다. `Lax`를 쓰는 이유는 다른 사이트가 보낸 요청에는 쿠키를 빼면서, 메일의 초대 링크로 들어온 회원의 로그인은 유지하기 위해서다(00번 "요청 출처 검사"). 그래서 GET API는 데이터를 바꾸지 않는다. 예외는 `CRON_SECRET`으로 막은 데모 초기화뿐이다(17번).

## returnTo 허용 목록 (오픈 리다이렉트 방지)

- MUST: 로그인 후 이동 주소 `returnTo`는 허용 출처만 받는다: `APP_BASE_URL`(web), `QR_BASE_URL`(qr)의 출처(프로토콜+호스트), 그리고 같은 사이트의 상대 경로. 글자로 `//`만 막지 않고 **주소를 해석한 뒤 출처를 비교**한다(`/\evil.com`, `/<탭>/evil.com`처럼 브라우저가 다른 사이트로 읽는 값도 막기 위해서다. 2026-12-18 PM 결정, #133).
- 허용되지 않으면 `/`로 보낸다.
- 헬퍼: `packages/auth`에 `isSafeReturnTo(url)`.

## web

| 경로 | 조건 | 동작 |
| --- | --- | --- |
| `/mypage/**` | 회원 세션 쿠키 없음 | `/login?returnTo=<현재 경로>`(상대 경로. 예: `/board/write`) |
| `/board/write`, `/board/**/edit` | 세션 없음 | 로그인으로 |
| `/invite/[code]` | 제한 없음 | 페이지에서 로그인 상태에 따라 분기(06번) |
| `/login`, `/signup` | 이미 로그인(page에서 세션 확인) | 허용된 `returnTo` 또는 `/` |
| 그 외 | 공개 | |

## qr

| 경로 | 조건 | 동작 |
| --- | --- | --- |
| `/` (상시 QR 표시·스캔) | 회원 세션 없음 | `APP_BASE_URL/login?returnTo=<qr 현재 URL>`(전체 URL). `APP_BASE_URL`이 없는 Preview에서는 통과 |
| `/` | 세션 있음 | 통과. 수강생인지는 페이지·API에서 확인(08번 화면 상태) |

## admin

| 경로 | 조건 | 동작 |
| --- | --- | --- |
| `/login` | 공개 | 이미 로그인이면 `/`(page에서 세션 확인) |
| 그 외 전부 | 관리자 세션 쿠키 없음 | `/login` |

**적용됨**(#391, 2026-12-23): 관리자 로그인 화면(ADM-01)과 함께 켰다. `/login`, `/api/*`, 정적 파일은 제외하고 `returnTo`는 쓰지 않는다.

**쿠키는 남았지만 세션이 끝난 관리자**(#391): proxy는 쿠키만 봐서 통과시키므로 아래에서 `/login`으로 보낸다. `/login`은 실제 세션이 있을 때만 `/`로 보내므로 이동이 반복되지 않는다.

- 화면의 첫 조회가 401이면 `QueryProvider`가 보낸다. 이미 보고 있던 화면의 재조회가 401이면 작성 중인 내용이 사라지지 않게 옮기지 않는다.
- `/login`과 대시보드(`/`)를 뺀 모든 화면은 `page.tsx`에서 `requirePageAccess(access?)`로 세션과 권한을 확인하고 보낸다(2026-12-26, #439). 대시보드는 권한이 없을 때 돌아오는 곳이라 세션이 없을 때만 `/login`으로 보낸다.

화면별 주소는 화면설계서 브리프 4.3의 메뉴 표를 따른다. CMS 메뉴의 화면은 모두 `/cms/` 아래에 둔다 (2026-12-21 PM 결정).

역할별 메뉴·페이지 제한은 레이아웃·페이지에서 처리하고, API는 `requireAdmin(headers, access)`로 MUST 재확인.

- **권한이 없는 화면에 주소로 직접 들어오면 대시보드(`/`)로 보낸다 (2026-12-22 PM 결정).** "권한 없음" 화면은 만들지 않는다. 예: `STUDENTS_VIEW`가 꺼진 역할이 수강생 상세(ADM-10)에, admin이 감사 로그(ADM-23)에 들어올 때.
- proxy는 쿠키만 보고 역할을 모르므로(위 "DB 조회를 하지 않는다") `page.tsx`에서 세션의 역할과 저장된 권한(21번)을 확인하고 `redirect('/')`를 부른다. 역할 이름으로 고정하지 않는다. 화면별 권한은 아래 표를 따른다. 다른 팀원의 담당 화면에도 PM이 넣는다(21번 "화면").
- **왼쪽 메뉴(사이드바)에는 들어갈 수 있는 화면만 보인다 (2026-12-22 PM 결정).** 권한이 없는 항목은 비활성으로 두지 않고 아예 그리지 않는다. 묶음 안의 항목이 모두 빠지면 묶음 제목도 그리지 않는다. 화면 안의 버튼과 링크도 같다.
- **아직 화면이 없는 메뉴도 아래 표대로 보여 준다 (2026-12-23 PM 결정).** 화면이 생기기 전까지는 공통 404가 나오고, 404 화면에는 사이드바가 없다.
- **메뉴 옆 숫자 (2026-12-23 PM 결정)**: 대시보드의 `GET /api/dashboard/pending`(15번) 값을 쓴다. 신청 목록은 `submitted.total`, 미확인 출결은 `unconfirmed.total`, 문의는 `inquiries.total`이다. 0이거나 null이거나 조회에 실패하면 숫자만 숨긴다.
- **공통 레이아웃은 라우트 그룹 `apps/admin/src/app/(admin)/layout.tsx`에 둔다 (2026-12-23 PM 결정, #394).** 사이드바가 있는 화면은 `(admin)` 안에, `/login`, `/cms/preview`는 그룹 밖에 만든다. 주소는 바뀌지 않는다.
- 메뉴 숨김은 편의일 뿐이다. 화면의 `redirect('/')`와 API의 `requireAdmin`은 메뉴와 관계없이 MUST 넣는다.

| 메뉴 묶음 | 메뉴 항목 | 필요한 권한(21번) | 메뉴에 없는 하위 화면 |
| --- | --- | --- | --- |
| (없음) | 대시보드 `/` | 전체 | |
| CMS | Hero 배너 `/cms/banners` | `CMS` | |
| CMS | 뉴스 · 인터뷰 `/cms/posts` | `CMS` | `/cms/posts/new`, `/cms/posts/[id]`, `/cms/preview`도 같음 |
| CMS | 게시판 관리 `/cms/board` | `BOARD` | `/cms/board/detail/[id]`(상세 페이지)·`/cms/board/reports/[id]`(신고 검토, 2026-12-24)도 같음 |
| CMS | 회원 관리 `/cms/members` | `MEMBERS` | |
| 과정 · 기수 | 과정 `/courses` | `COURSES` | |
| 과정 · 기수 | 기수 `/cohorts` | 전체 | `/cohorts/[id]`는 전체, `/cohorts/new`·`/cohorts/[id]/edit`는 `COHORTS_EDIT`, 팀 등록·수정(`/cohorts/[id]/team-projects/[teamProjectId]/teams/new`·`…/teams/[teamId]/edit`)은 `ASSIGNMENTS`(2026-12-25) |
| 신청 · 선발 | 신청 목록 `/applications` | `APPLICATIONS` | `/applications/[id]`도 같음 |
| 수강생 | 수강생 목록 `/students` | `STUDENTS_VIEW` | `/students/[id]`도 같음 |
| 출결 | 출결 현황 `/attendance` | `ATTENDANCE` | |
| 출결 | 미확인 출결 `/attendance/unconfirmed` | `ATTENDANCE` | |
| 일정 | 캘린더 `/calendar` | 전체 | |
| 보고서 | 보고서 출력 `/reports` | `REPORTS` | `/reports/preview`도 같음 |
| 문의 | 문의 `/inquiries` | `INQUIRIES` | |
| 계정 · 권한 | 관리자 계정 `/admins` | super_admin 전용 | |
| 계정 · 권한 | 감사 로그 `/audit-logs` | super_admin 전용 | |
| 계정 · 권한 | 설정 `/settings` | super_admin 전용 | |

권한이 기본값일 때 manager에게 보이는 메뉴는 대시보드, 게시판 관리, 회원 관리, 기수, 출결 현황, 미확인 출결, 캘린더, 문의 8개다.

## about

인증 없음. footer의 약관 링크는 web의 `/terms`, `/privacy`로.

## 완료 기준

- [ ] 로그인하지 않고 qr에 접속하면 web 로그인으로 가고, 로그인 후 qr로 돌아온다.
- [ ] `returnTo=https://evil.com`은 무시되고 `/`로 간다.
- [ ] 세션은 만료됐고 쿠키만 남은 사용자도 로그인 화면에 들어가 다시 로그인할 수 있다.
- [ ] 권한이 기본값일 때 manager가 `/students/[id]` 주소로 들어오면 대시보드로 간다.
- [ ] 권한이 기본값일 때 manager로 로그인하면 왼쪽 메뉴에 위 8개만 보이고, 신청 · 선발, 수강생, 보고서, 계정 · 권한은 묶음 제목도 보이지 않는다.
- [ ] 쿠키를 지우고 admin API를 호출하면 리다이렉트가 아니라 401 JSON.
