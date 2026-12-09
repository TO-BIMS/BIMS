# 02. 인증 · 회원 · 관리자 계정

> 출처: 콘텐츠 기획서 4.1~4.3, 5.6, 8장 · 개발 가이드 12장. 데이터: 01번 `user`, `admin_user`, `admin_login_failures`.

## 범위

- 1차: 회원가입·로그인·로그아웃(web), web↔qr 로그인 공유, 관리자 로그인(admin), super_admin 시드, 하위 관리자 생성, 관리자 로그인 보호, 회원 탈퇴(10번 명세)
- 2차: 비밀번호 찾기(재설정)
- 제외: 이메일 인증, 소셜 로그인, 관리자 2단계 인증

## Better Auth 인스턴스 2개

| 인스턴스 | 위치 | 쓰는 앱 | 설정 |
| --- | --- | --- | --- |
| 회원 | `packages/auth/src/lib/auth.ts` | web, qr | `cookiePrefix: AUTH_COOKIE_PREFIX`(기본 `"web"`, Staging은 `"web-staging"`), `crossSubDomainCookies` (도메인 `AUTH_COOKIE_DOMAIN`: 운영 `bims.kr`, Staging `dev.bims.kr`), DB 세션, **cookieCache 끔(1차)**, `useSecureCookies: NODE_ENV === 'production'`(배포에서만 Secure), 세션 7일(`expiresIn` 7일, `updateAge` 1일로 활동 시 연장), rateLimit `storage: "database"` |
| 관리자 | `apps/admin/src/lib/auth/auth.ts` | admin | `cookiePrefix: "admin"`, 서브도메인 공유 없음, `disableSignUp`, admin 플러그인(역할), 세션 12시간(`ADMIN_SESSION_HOURS=12`, `expiresIn`), rateLimit `storage: "database"` |

- 두 인스턴스는 `BETTER_AUTH_SECRET`이 다르다(web·qr 공용 값 1개, admin 별도). 배포에서는 GitHub secret `BETTER_AUTH_SECRET`(web·qr)과 `BETTER_AUTH_SECRET_ADMIN`(admin)으로 나눠 등록하고, 앱에는 둘 다 `BETTER_AUTH_SECRET` 이름으로 들어간다.
- Preview(`*.vercel.app` 랜덤 URL)에는 `BETTER_AUTH_URL`, `AUTH_COOKIE_DOMAIN`, `AUTH_COOKIE_PREFIX`가 없다. `baseURL`은 요청 주소로 추론되게 두고, 쿠키 도메인이 없으면 `crossSubDomainCookies`를 끈다(host-only).
- Better Auth 핸들러: web `src/app/api/auth/[...all]/route.ts`, admin 동일 경로. qr은 핸들러를 두지 않고 `packages/auth`의 `auth.api.getSession`으로 세션만 읽는다(확정).
- 두 인스턴스 모두 cookieCache를 쓰지 않는다(1차). 밴·탈퇴·역할 변경이 다음 요청부터 바로 반영돼야 하기 때문.
- 관리자 인스턴스는 컬렉션 이름을 `admin_user`, `admin_session`, `admin_account`, `admin_verification`으로 분리한다(Better Auth `user.modelName` 등). rateLimit 컬렉션도 `admin_rate_limit`로 분리.
- 이메일 인증(`requireEmailVerification`)은 끈다. 소셜 로그인 없음. 로그인 화면은 web에 있다.

### 구현 메모 (Better Auth 1.7.x)

- DB 어댑터는 `@better-auth/mongo-adapter`. `@repo/db`의 `getMongoClient()`/`getMongoDb()`로 mongoose와 MongoClient(커넥션 풀) 하나를 공유한다.
- 회원 인스턴스의 rateLimit 컬렉션은 Better Auth 기본 이름 `rateLimit`이다(관리자는 `admin_rate_limit`).
- 서버에서 `auth.api`를 직접 호출하면 내장 rateLimit이 적용되지 않는다(HTTP 요청에만 적용).
- `useSecureCookies`는 두 인스턴스 모두 `process.env.NODE_ENV === 'production'`일 때만 켠다. Vercel 배포(Preview·Staging·Production)는 production 빌드라 Secure 쿠키이고 이름에 `__Secure-` 접두사가 붙는다(예: `__Secure-web.session_token`, `__Secure-admin.session_token`). 로컬 `pnpm dev`는 Secure를 끄고 접두사 없이 `web.session_token`이다. 로컬 http(특히 Safari)에서 Secure 쿠키가 저장되지 않는 문제를 피하기 위해서다.
- `rememberMe`는 인스턴스 설정이 아니라 로그인 요청 값이고 기본값은 `true`다. "기본 해제"는 로그인 UI의 체크박스 기본값을 `false`로 두어 구현한다. `false`면 브라우저 세션 쿠키가 되고, DB 세션은 1일 뒤 만료된다.

## 회원가입 (web)

- 입력: `email`(아이디), `password`, `passwordConfirm`, `nickname`. 다른 필드 받지 않음.
- 필수 동의: 이용약관(`TERMS`), 개인정보 수집·이용(`PRIVACY`), 만 14세 이상(`AGE_14`). 버전·시각을 `user.consents`에 저장.
- **회원 비밀번호 규칙 (MUST)**: 8자 이상, 영문·숫자 모두 포함. Zod `z.string().min(8).regex(/[A-Za-z]/).regex(/\d/)`. 최대 길이는 Better Auth 기본(128). 필드 아래 "8자 이상, 영문과 숫자를 모두 포함해 주세요." 표시. Better Auth `emailAndPassword.minPasswordLength: 8`도 함께 설정하고, 서버에서 같은 Zod 스키마로 검증.
- **닉네임 규칙 (MUST)**: 2~12자(앞뒤 공백 제거 후), 한글·영문·숫자만 [제안], **중복 불가**(`user.name` unique 인덱스. 탈퇴 계정은 `withdrawn-<userId>`라 충돌하지 않음), 변경 횟수 제한 없음. 중복이면 409 `NICKNAME_TAKEN` "이미 사용 중인 닉네임입니다."
- 이메일은 소문자로 정규화해 저장·비교한다.
- 가입 성공 시 자동 로그인. `returnTo`가 있으면 그 주소로 이동(03번 명세의 허용 목록 검사).
- 로그인 화면의 "로그인 유지" 체크박스는 **기본 해제**. 해제 상태로 로그인하면 브라우저 세션 쿠키(Better Auth `rememberMe: false`, 브라우저 닫으면 로그아웃), 체크하면 7일.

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
- MUST: admin 코드는 회원 쿠키(`web.*`, 배포 환경에서는 `__Secure-web.*`)를 읽지 않는다.
- MUST: 탈퇴(`withdrawnAt`)한 회원은 로그인 불가.
- SHOULD: 로그인 실패 메시지는 "이메일 또는 비밀번호가 올바르지 않습니다"로 통일(계정 존재 여부 노출 금지). Better Auth 응답은 영어이므로 화면에서 `code`(`INVALID_EMAIL_OR_PASSWORD` 등)를 한국어 문구로 바꿔 표시한다.

## 완료 기준

- [ ] web에서 로그인하면 qr.도메인에서도 같은 세션이 읽힌다(로컬은 `localhost:3000`/`localhost:3002`로 확인. 브라우저가 `Domain=localhost` 쿠키를 거부해 `web.localhost`/`qr.localhost` 사이 공유는 로컬에서 재현할 수 없다).
- [ ] admin 세션으로 web API를 호출하면 401, 회원 세션으로 admin API를 호출하면 401.
- [ ] 관리자 비밀번호 3회 연속 실패 시 4번째 시도부터 15분간 429, 15분 뒤 정상.
- [ ] 로그인 성공 시 실패 횟수 초기화.
- [ ] 데모 계정은 비밀번호 변경·삭제 시도 시 403, 최초 로그인 후 바로 모든 메뉴 사용 가능.
- [ ] 회원가입에 필수 동의 3개가 없으면 400.
- [ ] 비밀번호 `abcdefg1`(8자)은 통과, `abcdefgh`·`12345678`·`abc1`은 400.
- [ ] 이미 있는 닉네임으로 가입·변경하면 409.
- [ ] "로그인 유지" 해제로 로그인 후 브라우저를 다시 열면 로그아웃 상태.
- [ ] 관리자 세션은 12시간 뒤 만료된다.

## TBD

없음(2026-12-09 확정). 닉네임 허용 문자(한글·영문·숫자)는 [제안] 상태로, 구현 중 이견이 있으면 PM에게 묻는다.
