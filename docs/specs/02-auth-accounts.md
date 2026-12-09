# 02. 인증 · 회원 · 관리자 계정

> 출처: 콘텐츠 기획서 4.1~4.3, 5.6, 8장 · 개발 가이드 12장. 데이터: 01번 `user`, `admin_user`, `admin_login_failures`.

## 범위

- 1차: 회원가입·로그인·로그아웃(web), web↔qr 로그인 공유, 관리자 로그인(admin), super_admin 시드, 하위 관리자 생성, 관리자 로그인 보호, 회원 탈퇴(10번 명세)
- 2차: 비밀번호 찾기(재설정)
- 제외: 이메일 인증, 소셜 로그인, 관리자 2단계 인증

## Better Auth 인스턴스 2개

| 인스턴스 | 위치 | 쓰는 앱 | 설정 |
| --- | --- | --- | --- |
| 회원 | `packages/auth` | web, qr | `cookiePrefix: AUTH_COOKIE_PREFIX`(기본 `"web"`, Staging은 `"web-staging"`), `crossSubDomainCookies` (도메인 `AUTH_COOKIE_DOMAIN`: 운영 `bims.kr`, Staging `dev.bims.kr`), DB 세션, `useSecureCookies: true`, 세션 7일(활동 시 연장), rateLimit `storage: "database"` |
| 관리자 | `apps/admin/src/lib/auth.ts` | admin | `cookiePrefix: "admin"`, 서브도메인 공유 없음, `disableSignUp`, admin 플러그인(역할), 세션 짧게(`ADMIN_SESSION_HOURS` TBD), rateLimit `storage: "database"` |

- 두 인스턴스는 `BETTER_AUTH_SECRET`이 다르다(web·qr 공용 값 1개, admin 별도). 배포에서는 GitHub secret `BETTER_AUTH_SECRET`(web·qr)과 `BETTER_AUTH_SECRET_ADMIN`(admin)으로 나눠 등록하고, 앱에는 둘 다 `BETTER_AUTH_SECRET` 이름으로 들어간다.
- Preview(`*.vercel.app` 랜덤 URL)에는 `BETTER_AUTH_URL`, `AUTH_COOKIE_DOMAIN`, `AUTH_COOKIE_PREFIX`가 없다. `baseURL`은 요청 주소로 추론되게 두고, 쿠키 도메인이 없으면 `crossSubDomainCookies`를 끈다(host-only).
- Better Auth 핸들러: web `src/app/api/auth/[...all]/route.ts`, admin 동일 경로. qr은 핸들러를 두지 않고 `packages/auth`의 `auth.api.getSession`으로 세션만 읽는다 [제안]. 로그인 화면은 web에 있다.

## 회원가입 (web)

- 입력: `email`(아이디), `password`, `passwordConfirm`, `nickname`. 다른 필드 받지 않음.
- 필수 동의: 이용약관(`TERMS`), 개인정보 수집·이용(`PRIVACY`), 만 14세 이상(`AGE_14`). 버전·시각을 `user.consents`에 저장.
- 비밀번호 규칙: TBD (기본 제안: 8자 이상, 영문+숫자)
- 닉네임: 중복 허용 여부 TBD (제안: 중복 불가, 2~12자)
- 가입 성공 시 자동 로그인. `returnTo`가 있으면 그 주소로 이동(03번 명세의 허용 목록 검사).
- "로그인 유지" 체크 해제 시 브라우저 세션 쿠키(브라우저 닫으면 로그아웃).

## 관리자 계정

- super_admin: 시드 스크립트(Better Auth 서버 API)로 환경별 DB에 1개 생성.
- **최초 로그인 비밀번호 강제 변경은 없다.** 여러 사람이 같은 데모 계정을 쓰기 때문(콘텐츠 기획서 4.2).
- admin·manager 계정 생성과 역할 부여는 super_admin만.
- **관리자 비밀번호 규칙 (MUST)**: 10자 이상, 대문자·숫자·특수문자 각 1개 이상. Zod: `z.string().min(10).regex(/[A-Z]/).regex(/\d/).regex(/[^A-Za-z0-9]/)`. 생성·변경 화면의 비밀번호 필드 아래에 항상 "10자 이상, 대문자·숫자·특수문자를 각각 1개 이상 포함해 주세요." 표시. 서버에서도 같은 스키마로 검증. super_admin은 삭제·비활성화 불가.
- 데모: `isDemo` 계정(super_admin·admin·manager 모두)은 비밀번호 변경·삭제 불가 → 403 `DEMO_ACCOUNT_LOCKED`.

### API (admin)

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/admin-users` | super_admin | 관리자 목록 |
| POST | `/api/admin-users` | super_admin | `{ email, name, role, tempPassword }` 생성. 초기 비밀번호는 SA가 담당자에게 직접 전달(메일 발송 없음) |
| PATCH | `/api/admin-users/[id]` | super_admin | 역할·활성 변경 (super_admin 대상 불가) |
| POST | `/api/admin-users/me/password` | 본인 | 비밀번호 변경. `isDemo`면 403 |

## 관리자 로그인 보호

MUST, 두 단계:

1. Better Auth 내장 rateLimit을 관리자 인스턴스에서 켠다. `storage: "database"` (메모리 저장은 서버리스에서 무효).
2. 실패 횟수 차단: `admin_login_failures` 사용.
   - 로그인 요청 **전**(Better Auth `hooks.before`, 경로 `/sign-in/email`): `blockedUntil > now`면 429 `RATE_LIMITED`, 메시지 "로그인 시도가 너무 많습니다. N분 후 다시 시도해 주세요." (`retryAfterSec`)
   - 요청 **후**(`hooks.after`): 실패면 `count += 1`, `count >= 3`이면 `blockedUntil = now + 15분`, `count = 0`. 성공이면 문서 삭제.
   - 기준: IP(`getClientIp`). 자동 해제만 있고 수동 해제 기능은 만들지 않는다.
- 회원 로그인에는 1단계(내장 rateLimit)만 적용.
- 일정이 부족하면 2단계는 2차로 미룰 수 있다(사람 확인).

## 규칙

- MUST: 토큰을 localStorage·Authorization 헤더로 다루지 않는다.
- MUST: admin 코드는 `web.*` 쿠키를 읽지 않는다.
- MUST: 탈퇴(`withdrawnAt`)한 회원은 로그인 불가.
- SHOULD: 로그인 실패 메시지는 "이메일 또는 비밀번호가 올바르지 않습니다"로 통일(계정 존재 여부 노출 금지).

## 완료 기준

- [ ] web에서 로그인하면 qr.도메인에서도 같은 세션이 읽힌다(로컬은 `web.localhost`/`qr.localhost`로 확인).
- [ ] admin 세션으로 web API를 호출하면 401, 회원 세션으로 admin API를 호출하면 401.
- [ ] 관리자 비밀번호 3회 연속 실패 시 4번째 시도부터 15분간 429, 15분 뒤 정상.
- [ ] 로그인 성공 시 실패 횟수 초기화.
- [ ] 데모 계정은 비밀번호 변경·삭제 시도 시 403, 최초 로그인 후 바로 모든 메뉴 사용 가능.
- [ ] 회원가입에 필수 동의 3개가 없으면 400.

## TBD

비밀번호 규칙, 닉네임 규칙, `ADMIN_SESSION_HOURS`.
