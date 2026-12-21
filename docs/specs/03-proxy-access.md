# 03. 접근 제어 (src/proxy.ts)

> 출처: 개발 가이드 10·12장. Next.js 16 미들웨어 파일명은 `src/proxy.ts`.

## 원칙

- proxy는 **화면 이동을 위한 1차 관문**이다. 세션 쿠키 존재 여부로 리다이렉트만 하고, 실제 권한 확인은 Route Handler와 서버 컴포넌트에서 MUST 다시 한다.
- proxy에서 DB 조회를 하지 않는다. 역할·연동 여부 판단은 페이지(서버 컴포넌트)나 API에서 한다.
- `/api/*`는 proxy에서 리다이렉트하지 않는다(API는 401/403 JSON으로 응답).
- 회원 세션 쿠키 확인은 `hasMemberSessionCookie(headers)`(`@repo/auth/session-cookie`)를 web·qr이 함께 쓴다. `@repo/auth` 본체는 불러올 때 DB를 열므로 proxy에서 import하지 않는다(#203).
- **이미 로그인한 사용자를 로그인·회원가입 화면에서 내보내는 일은 proxy가 아니라 그 page(서버 컴포넌트)가 한다**(2026-12-18 PM 결정). 실제 세션을 확인해 유효할 때만 보낸다. 쿠키만 보고 보내면 세션이 만료됐는데 쿠키가 남은 사용자가 다시 로그인할 수 없다.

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
| `/` | 세션 있음 | 통과. 연동 수강생인지는 페이지·API에서 확인(08번 화면 상태) |

## admin

| 경로 | 조건 | 동작 |
| --- | --- | --- |
| `/login` | 공개 | 이미 로그인이면 `/`(page에서 세션 확인) |
| 그 외 전부 | 관리자 세션 쿠키 없음 | `/login` |

**적용 시점**(2026-12-18 PM 결정): admin proxy는 관리자 로그인 화면(ADM-01)과 같은 PR에서 켠다. 로그인 화면 없이 켜면 admin 모든 화면이 404가 된다. 그 전까지 admin 화면은 비로그인으로도 열리지만 API의 권한 확인은 그대로 동작한다.

화면별 주소는 화면설계서 브리프 4.3의 메뉴 표를 따른다. CMS 메뉴의 화면은 모두 `/cms/` 아래에 둔다 (2026-12-21 PM 결정).

역할별 메뉴·페이지 제한은 레이아웃·페이지에서 처리하고, API는 `requireAdmin(req, roles)`로 MUST 재확인.

## about

인증 없음. footer의 약관 링크는 web의 `/terms`, `/privacy`로.

## 완료 기준

- [ ] 로그인하지 않고 qr에 접속하면 web 로그인으로 가고, 로그인 후 qr로 돌아온다.
- [ ] `returnTo=https://evil.com`은 무시되고 `/`로 간다.
- [ ] 세션은 만료됐고 쿠키만 남은 사용자도 로그인 화면에 들어가 다시 로그인할 수 있다.
- [ ] 쿠키를 지우고 admin API를 호출하면 리다이렉트가 아니라 401 JSON.
