# 03. 접근 제어 (src/proxy.ts)

> 출처: 개발 가이드 10·12장. Next.js 16 미들웨어 파일명은 `src/proxy.ts`.

## 원칙

- proxy는 **화면 이동을 위한 1차 관문**이다. 세션 쿠키 존재 여부로 리다이렉트만 하고, 실제 권한 확인은 Route Handler와 서버 컴포넌트에서 MUST 다시 한다.
- proxy에서 DB 조회를 하지 않는다 [제안]. 역할·연동 여부 판단은 페이지(서버 컴포넌트)나 API에서 한다.
- `/api/*`는 proxy에서 리다이렉트하지 않는다(API는 401/403 JSON으로 응답).

## returnTo 허용 목록 (오픈 리다이렉트 방지)

- MUST: 로그인 후 이동 주소 `returnTo`는 허용 호스트만 받는다: `APP_BASE_URL`(web), `QR_BASE_URL`(qr)의 호스트, 그리고 상대 경로(`/`로 시작, `//` 금지).
- 허용되지 않으면 `/`로 보낸다.
- 헬퍼: `packages/auth`에 `isSafeReturnTo(url)` [제안].

## web

| 경로 | 조건 | 동작 |
| --- | --- | --- |
| `/mypage/**` | 회원 세션 쿠키 없음 | `/login?returnTo=<현재 URL>` |
| `/board/write`, `/board/**/edit` | 세션 없음 | 로그인으로 |
| `/invite/[code]` | 제한 없음 | 페이지에서 로그인 상태에 따라 분기(06번) |
| `/login`, `/signup` | 이미 로그인 | `returnTo` 또는 `/` |
| 그 외 | 공개 | |

## qr

| 경로 | 조건 | 동작 |
| --- | --- | --- |
| `/` (상시 QR 표시·스캔) | 회원 세션 없음 | `APP_BASE_URL/login?returnTo=<qr 현재 URL>` |
| `/` | 세션 있음 | 통과. 연동 수강생인지는 페이지·API에서 확인(08번 화면 상태) |

## admin

| 경로 | 조건 | 동작 |
| --- | --- | --- |
| `/login` | 공개 | 이미 로그인이면 `/` |
| 그 외 전부 | 관리자 세션 쿠키 없음 | `/login` |

역할별 메뉴·페이지 제한은 레이아웃·페이지에서 처리하고, API는 `requireAdmin(req, roles)`로 MUST 재확인.

## advertise

인증 없음. footer의 약관 링크는 web의 `/terms`, `/privacy`로.

## 완료 기준

- [ ] 로그인하지 않고 qr에 접속하면 web 로그인으로 가고, 로그인 후 qr로 돌아온다.
- [ ] `returnTo=https://evil.com`은 무시되고 `/`로 간다.
- [ ] 쿠키를 지우고 admin API를 호출하면 리다이렉트가 아니라 401 JSON.
