# 02. 인증 · 회원 · 관리자 계정

> 출처: 콘텐츠 기획서 4.1~4.3, 5.6, 8장 · 개발 가이드 12장. 데이터: 01번 `user`, `admin_user`, `admin_login_failures`.

## 범위

- 1차: 회원가입·로그인·로그아웃(web), web↔qr 로그인 공유, 관리자 로그인(admin), 데모 관리자 계정 시드, 데모 계정 보호, 하위 관리자 생성, 관리자 로그인 보호, 회원 탈퇴(10번 명세)
- 2차: 비밀번호 찾기(재설정)
- 제외: 소셜 로그인, 관리자 2단계 인증

## Better Auth 인스턴스 2개

| 인스턴스 | 위치 | 쓰는 앱 | 설정 |
| --- | --- | --- | --- |
| 회원 | `packages/auth/src/lib/auth.ts` | web, qr | `cookiePrefix: AUTH_COOKIE_PREFIX`(기본 `"web"`, Staging은 `"web-staging"`), `crossSubDomainCookies` (도메인 `AUTH_COOKIE_DOMAIN`: 운영 `bims.kr`, Staging `dev.bims.kr`), DB 세션, **cookieCache 끔(1차)**, `useSecureCookies: NODE_ENV === 'production'`(배포에서만 Secure), 세션 7일(`expiresIn` 7일, `updateAge` 1일로 활동 시 연장), rateLimit `storage: "database"`, `user.additionalFields`: `status`, `withdrawnAt`, `isDemo`(모두 `input: false`) |
| 관리자 | `apps/admin/src/lib/auth/auth.ts` | admin | `cookiePrefix: "admin"`, 서브도메인 공유 없음, `disableSignUp`, admin 플러그인(역할), `user.additionalFields.isDemo`(`input: false`), 세션 12시간(`ADMIN_SESSION_HOURS=12`, `expiresIn`), rateLimit `storage: "database"` |

- 두 인스턴스는 `BETTER_AUTH_SECRET`이 다르다(web·qr 공용 값 1개, admin 별도). 배포에서는 GitHub secret `BETTER_AUTH_SECRET`(web·qr)과 `BETTER_AUTH_SECRET_ADMIN`(admin)으로 나눠 등록하고, 앱에는 둘 다 `BETTER_AUTH_SECRET` 이름으로 들어간다.
- Preview(`*.vercel.app` 랜덤 URL)에는 `BETTER_AUTH_URL`, `AUTH_COOKIE_DOMAIN`, `AUTH_COOKIE_PREFIX`가 없다. `baseURL`은 요청 주소로 추론되게 두고, 쿠키 도메인이 없으면 `crossSubDomainCookies`를 끈다(host-only).
- Better Auth 핸들러: web `src/app/api/auth/[...all]/route.ts`, admin 동일 경로. qr은 핸들러를 두지 않고 `packages/auth`의 세션 헬퍼(00번)로 세션만 읽는다(확정).
- 두 인스턴스 모두 cookieCache를 쓰지 않는다(1차). 차단·탈퇴·역할 변경이 다음 요청부터 바로 반영돼야 하기 때문. 회원 세션 조회(`getMemberSession`)를 감싼 React `cache`는 요청이 끝나면 사라지므로 이 규칙에 어긋나지 않는다(2026-12-23 PM 결정, #377).
- 관리자 인스턴스는 컬렉션 이름을 `admin_user`, `admin_session`, `admin_account`, `admin_verification`으로 분리한다(Better Auth `user.modelName` 등). rateLimit 컬렉션도 `admin_rate_limit`로 분리.
- 회원가입할 때 이메일로 받은 인증번호를 확인한다(13번 "이메일 인증번호"). 인증하고 가입한 회원은 `emailVerified: true`다. 로그인 조건으로는 쓰지 않으므로 Better Auth의 `requireEmailVerification`은 끈 채로 둔다. 전에 가입한 회원과 시드 계정은 `false`여도 로그인된다(2026-12-28 PM 결정). 소셜 로그인 없음. 로그인 화면은 web에 있다.

### 구현 메모 (Better Auth 1.7.x)

- DB 어댑터는 `@better-auth/mongo-adapter`. `@repo/db`의 `getMongoClient()`/`getMongoDb()`로 mongoose와 MongoClient(커넥션 풀) 하나를 공유한다.
- 회원 인스턴스의 rateLimit 컬렉션은 Better Auth 기본 이름 `rateLimit`이다(관리자는 `admin_rate_limit`).
- 서버에서 `auth.api`를 직접 호출하면 내장 rateLimit이 적용되지 않는다(HTTP 요청에만 적용).
- `useSecureCookies`는 두 인스턴스 모두 `process.env.NODE_ENV === 'production'`일 때만 켠다. Vercel 배포(Preview·Staging·Production)는 production 빌드라 Secure 쿠키이고 이름에 `__Secure-` 접두사가 붙는다(예: `__Secure-web.session_token`, `__Secure-admin.session_token`). 로컬 `pnpm dev`는 Secure를 끄고 접두사 없이 `web.session_token`이다. 로컬 http(특히 Safari)에서 Secure 쿠키가 저장되지 않는 문제를 피하기 위해서다.
- `rememberMe`는 인스턴스 설정이 아니라 로그인 요청 값이고 기본값은 `true`다. "기본 해제"는 로그인 UI의 체크박스 기본값을 `false`로 두어 구현한다. `false`면 브라우저 세션 쿠키가 되고, DB 세션은 1일 뒤 만료된다.

## 회원가입 (web)

- 입력: `email`(아이디), `password`, `passwordConfirm`, `nickname`. 다른 필드 받지 않음.
- 필수 동의: 이용약관(`TERMS`), 개인정보 수집·이용(`PRIVACY`), 만 14세 이상(`AGE_14`). 버전·시각을 `user.consents`에 저장.
- **회원 비밀번호 규칙 (MUST)**: 8자 이상, 영문·숫자 모두 포함. Zod `z.string().min(8).regex(/[A-Za-z]/).regex(/\d/)`. 최대 길이는 Better Auth 기본(128). 필드 아래 "8자 이상, 영문과 숫자를 모두 포함해 주세요." 표시. 비밀번호 확인이 다르면 "비밀번호가 일치하지 않습니다."(화면 폼 스키마, 관리자 비밀번호 확인도 같은 문구, 2026-12-14). Better Auth `emailAndPassword.minPasswordLength: 8`도 함께 설정하고, 서버에서 같은 Zod 스키마로 검증.
- **닉네임 규칙 (MUST)**: 2~12자(앞뒤 공백 제거 후), 한글·영문·숫자만, **중복 불가, 대소문자 구분 없음**(`Abc`와 `abc`는 같은 닉네임. `user.name` unique 인덱스를 collation `{ locale: 'en', strength: 2 }`로 만들고, 가입·변경 때 중복 조회도 같은 collation으로 한다. 탈퇴 계정은 `withdrawn-<userId>`라 충돌하지 않음, 2026-12-13 확정), 변경 횟수 제한 없음. 중복이면 409 `NICKNAME_TAKEN` "이미 사용 중인 닉네임입니다."
- 이메일은 소문자로 정규화해 저장·비교한다.
- 가입 성공 시 자동 로그인. `returnTo`가 있으면 그 주소로 이동(03번 명세의 허용 목록 검사).
- 로그인 화면에서 비밀번호를 비우고 제출하면 "비밀번호를 입력해 주세요."(2026-12-18 PM 결정, #133).
- 로그인 화면의 "로그인 유지" 체크박스는 **기본 해제**. 해제 상태로 로그인하면 브라우저 세션 쿠키(Better Auth `rememberMe: false`, 브라우저 닫으면 로그아웃), 체크하면 7일.

## 관리자 계정

- 관리자 계정은 **데모 계정 3개(super_admin·admin·manager)뿐**이다. prod에도 비공개 super_admin을 두지 않는다. super_admin 아이디는 `super_admin@example.com`이다. 셋 다 비밀번호를 이력서와 포트폴리오로만 안내하고, 값은 환경 변수로 넣는다(17번 "시드 구현 메모") (2026-12-27 PM 결정).
- dev는 `pnpm seed`, prod는 24시간 초기화(17번)가 만들고, 매번 원래 상태로 덮어쓴다.
- **최초 로그인 비밀번호 강제 변경은 없다.** 여러 사람이 같은 데모 계정을 쓰기 때문(콘텐츠 기획서 4.2).
- admin·manager 계정 생성·역할 부여·**삭제**는 super_admin만. super_admin 계정은 납품 때 개발사가 시드로 1개만 넣어 전달하므로 만들거나 지울 수 없다(2026-12-16 PM 결정).
- **관리자 비밀번호는 super_admin만 바꾼다 (2026-12-14 PM 결정)**: 하위 계정(admin·manager)의 비밀번호는 생성 때 super_admin이 정한 초기 비밀번호를 쓰고, 바꿀 때도 super_admin이 ADM-21에서 바꾼다. 관리자 본인이 자기 비밀번호를 바꾸는 기능은 없다. Better Auth `/change-password`도 관리자 인스턴스에서는 모든 계정에 403 `FORBIDDEN` "관리자 비밀번호는 super_admin만 변경할 수 있습니다."(데모 계정은 기존대로 `DEMO_ACCOUNT_LOCKED`가 먼저). 로그인하지 않고 불러도 401이 아니라 같은 403 `FORBIDDEN`이다(이 경로는 누구에게도 열지 않으므로 hook이 세션 확인보다 먼저 막는다, 2026-12-14). `/admin/set-user-password` 등 admin 플러그인 경로는 아래 "Better Auth admin 경로 차단"대로 누구에게나 403 `FORBIDDEN`이다. super_admin 계정(데모)의 비밀번호는 누구도 바꿀 수 없다(시드만). 방문자가 데모 super_admin으로 만든 계정은 `isDemo: false`이고 다음 초기화 때 삭제된다.
- **관리자 비밀번호 규칙 (MUST)**: 10자 이상, 대문자·숫자·특수문자 각 1개 이상. Zod: `z.string().min(10).regex(/[A-Z]/).regex(/\d/).regex(/[^A-Za-z0-9]/)`. 생성·변경 화면의 비밀번호 필드 아래에 항상 "10자 이상, 대문자·숫자·특수문자를 각각 1개 이상 포함해 주세요." 표시. 서버에서도 같은 스키마로 검증. super_admin은 삭제·비활성화 불가.
- 데모 계정 제한은 아래 "데모 계정 보호"를 따른다.

### API (admin)

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/admin-users` | super_admin | 관리자 목록 |
| GET | `/api/admin-users/options` | `COHORTS_EDIT` 또는 `SCHEDULES_EDIT`(21번) | 담당자 선택용 이름·역할 목록(04번, 2026-12-15) |
| POST | `/api/admin-users` | super_admin | `{ email, name, role, tempPassword }` 생성. 초기 비밀번호는 SA가 담당자에게 직접 전달(메일 발송 없음) |
| PATCH | `/api/admin-users/[id]` | super_admin | 역할·활성 변경 (super_admin 대상 불가, `isDemo` 대상이면 403 `DEMO_ACCOUNT_LOCKED`) |
| POST | `/api/admin-users/[id]/password` | super_admin | 하위 계정 비밀번호 변경. 성공하면 그 계정의 모든 세션을 끊는다(2026-12-14) |
| DELETE | `/api/admin-users/[id]` | super_admin | 하위 계정 삭제(아래 "관리자 계정 삭제", 2026-12-16 PM 결정) |

### 관리자 계정 삭제 (MUST, 2026-12-16 PM 결정)

회원 탈퇴처럼 **이름만 남기고** 계정을 지운다. 과거 기록에 누가 처리했는지 남기기 위해서다. 한 트랜잭션으로 한다.

1. `admin_user`: `deletedAt = now`, `email`을 `deleted+<id>@deleted.local`로(같은 이메일로 다시 만들 수 있게), `name`을 `<이름>(삭제됨)`으로 바꾼다.
2. 그 계정의 `admin_account`·`admin_session` 문서를 지운다(로그인 불가, 모든 기기 로그아웃).
3. 모든 기수의 `classManagerIds`·`adminIds`에서 뺀다(`$pull`). 그 관리자의 연차·병가(`type: 'LEAVE'`, `adminUserId`) 일정을 지운다.

- 관리자 목록(`GET /api/admin-users`)과 담당자 선택 목록(`/options`)에는 삭제된 계정이 없다.
- 과거 기록(출결 수정 코멘트, 수강생 메모, 신청·신고 처리자, 글 숨김, 뉴스 작성자 등)의 `AdminRef.name`은 바뀐 이름("홍길동(삭제됨)")으로 보인다. 감사 로그는 기록 시점 이름 그대로다(20번).
- 데모 계정과 super_admin은 지울 수 없다. 방문자가 만든 계정은 지운 것까지 포함해 24시간 초기화 때 모두 사라진다(17번).

## 데모 계정 보호 (MUST)

데모 계정(관리자 3개, 공개 회원 `demo-student`·`member`)은 여러 사람이 접속 정보를 함께 쓰므로, 누가 로그인해도 계정을 망가뜨릴 수 없게 **서버에서** 막는다. 우리 API뿐 아니라 Better Auth 기본 경로를 직접 호출해도 막혀야 한다.

- MUST: `isDemo` 계정은 비밀번호 변경·이메일 변경·삭제(탈퇴)가 불가하다 → 403 `DEMO_ACCOUNT_LOCKED` "데모 계정은 변경하거나 삭제할 수 없습니다."
- MUST: 데모 super_admin을 포함해 누구도 다른 `isDemo` 계정의 역할 변경·비활성화(차단)·비밀번호 설정·정보 수정·삭제를 할 수 없다(403). 방문자가 만든 관리자 계정(`isDemo: false`)은 관리할 수 있다.
- MUST: `isDemo` 값을 바꾸는 API는 만들지 않는다. 값은 시드(`pnpm seed`, 24시간 초기화)만 쓴다. `POST /api/admin-users`로 만든 계정은 항상 `isDemo: false`.
- 구현: 두 인스턴스의 `hooks.before`에서 막는다. 본인 경로 판정 `isDemoSelfLockedRequest`와 403 에러 `demoAccountLocked`는 `@repo/auth/demo-guard` 진입점 하나를 회원·관리자가 같이 쓴다(`packages/auth/src/lib/demo-guard.ts`). 관리자만 쓰는 대상 경로 판정 `demoLockedTargetId`는 `apps/admin/src/lib/auth/demo-guard.ts`에 둔다(2026-12-13). admin은 이 진입점만 import하고 회원 인스턴스는 불러오지 않는다.

| 구분 | 경로 | 판정 |
| --- | --- | --- |
| 본인 (회원·관리자) | `/change-password`, `/change-email`, `/delete-user`, `/unlink-account` | 세션 사용자가 `isDemo`면 403 |
| 본인 (회원·관리자) | `/update-user` | body에 `email`이 있을 때만 403(이름 변경은 허용) |
| 대상 (관리자 admin 플러그인) | `/admin/set-user-password`, `/admin/remove-user`, `/admin/set-role`, `/admin/ban-user`, `/admin/update-user` | HTTP 요청은 모두 403 `FORBIDDEN`(#175). 우리 API가 서버에서 부르는 `auth.api.*`는 `body.userId` 대상이 `isDemo`면 403 `DEMO_ACCOUNT_LOCKED` |
| 우리 API | `POST /api/admin-users/[id]/password`, `PATCH /api/admin-users/[id]`, `DELETE /api/me`, 닉네임 외 프로필 이메일 변경 | Route Handler에서도 같은 검사 |

- **Better Auth admin 경로 차단 (2026-12-17 PM 결정, #175)**: 관리자 인스턴스의 `/api/auth/admin/*` HTTP 요청은 역할·로그인 여부와 관계없이 403 `{ code: "FORBIDDEN", message: "권한이 없습니다." }`(Better Auth 형식, `/change-password`와 같음)이다. 세션도 대상 계정도 확인하지 않는다. 막는 곳은 HTTP 입구 `adminAuthHandler`(`apps/admin/src/lib/auth/auth.ts`)다. 우리 API(`/api/admin-users`)가 서버에서 부르는 `auth.api.*`는 입구를 지나지 않아 그대로 동작하고, 감사 로그(20번)와 "관리자 계정 삭제" 처리를 거친다. 로그인·로그아웃·세션 조회 경로는 막지 않는다.
- 비밀번호 재설정(`/request-password-reset`, `/reset-password`)은 `sendResetPassword`를 설정하지 않아 1차에서는 쓸 수 없다. 2차에서 비밀번호 찾기를 만들 때 데모 계정 차단을 같이 넣는다.

## 관리자 로그인 보호

MUST, 두 단계:

1. Better Auth 내장 rateLimit을 관리자 인스턴스에서 켠다. `storage: "database"` (메모리 저장은 서버리스에서 무효).
2. 실패 횟수 차단: `admin_login_failures` 사용.
   - 로그인 요청 **전**(Better Auth `hooks.before`, 경로 `/sign-in/email`): `blockedUntil > now`면 429 `RATE_LIMITED`, 메시지 "로그인 시도가 너무 많습니다. N분 후 다시 시도해 주세요." (`retryAfterSec`)
   - 메시지의 N은 남은 시간(`blockedUntil - now`)을 **분 단위로 올림**한다(14분 1초 → 15분, 30초 → 1분. 2026-12-13 확정).
   - 요청 **후**(`hooks.after`): 이메일·비밀번호가 틀린 응답(401 `INVALID_EMAIL_OR_PASSWORD`)**만** 실패로 센다. 입력 형식 오류, 비활성 계정(403 `BANNED_USER`)은 세지 않는다(2026-12-13 확정). 실패면 `count += 1`, `count >= 3`이면 `blockedUntil = now + 15분`, `count = 0`. 성공이면 문서 삭제.
   - 기준: IP(`getClientIp`). 자동 해제만 있고 수동 해제 기능은 만들지 않는다.
   - 화면(ADM-01): 429면 **로그인 버튼 바로 아래**에 서버 문구를 그대로 보여 주고(분이 문구에 들어 있으므로 남은 시간 줄은 따로 쓰지 않음) `retryAfterSec` 동안 버튼을 막는다(2026-12-13 확정, FE 가이드 3.4.1).
- 회원 로그인에는 1단계(내장 rateLimit)만 적용.
- **관리자 동시 로그인 차단 (2026-12-28 PM 결정)**: 관리자 계정은 한 곳에서만 로그인된다. 로그인에 성공하면 방금 만든 세션만 남기고 같은 계정의 다른 `admin_session`을 지운다. 새 로그인은 막지 않고, 실패한 로그인은 기존 세션을 끊지 않는다.
  - 데모 계정(`isDemo`)은 예외다. 여러 방문자가 같은 계정을 함께 쓰기 때문이다.
  - 회원은 여러 기기에서 동시에 로그인할 수 있다. PC에 QR을 띄우고 휴대폰으로 스캔해야 하기 때문이다(08번).
- 2단계도 1차에 만든다(2026-12-13 확정. `admin_login_failures` 모델이 이미 있다).

## 규칙

- MUST: 토큰을 localStorage·Authorization 헤더로 다루지 않는다.
- MUST: admin 코드는 회원 쿠키(`web.*`, 배포 환경에서는 `__Secure-web.*`)를 읽지 않는다.
- MUST: 탈퇴(`withdrawnAt`)한 회원은 로그인 불가.
- SHOULD: 로그인 실패 메시지는 "이메일 또는 비밀번호가 올바르지 않습니다"로 통일(계정 존재 여부 노출 금지). Better Auth 응답은 영어이므로 화면에서 `code`(`INVALID_EMAIL_OR_PASSWORD` 등)를 한국어 문구로 바꿔 표시한다.

## API 스키마 (확정 2026-12-11)

00번 "스키마 표기법". 회원가입 검사 스키마(`signUpRequestSchema`·`memberPasswordSchema`·`nicknameSchema`)와 그 상수(회원 비밀번호 최소 길이·안내 문구, 닉네임 2~12자)는 회원 인스턴스의 hook(`packages/auth`)과 web 화면이 같이 쓰므로 `@repo/db/schemas`에 둔다. web의 `apps/web/src/lib/schema/auth/`는 이것을 다시 export하고 화면 전용 스키마(`signUpFormSchema` 등)만 직접 둔다(2026-12-13 확정). 관리자 스키마는 `apps/admin/src/lib/schema/auth/`·`admin-users/`.

### 회원 (web, Better Auth 경로)

회원가입·로그인·로그아웃은 Better Auth 경로(`/api/auth/*`)를 Better Auth 클라이언트(`authClient`)로 호출한다. **이 경로의 응답은 Better Auth 형식**이고 우리 `{ data }` 형식이 아니다. 화면은 `authClient` 결과의 `error.code`를 아래 표의 한국어 문구로 바꿔 보여 준다.

```ts
// authClient.signUp.email(...) → POST /api/auth/sign-up/email
type SignUpRequest = {
  email: string             // emailInput
  emailCode: string         // 인증번호 6자리 (13번, 2026-12-28)
  password: string          // memberPasswordSchema
  name: string              // 닉네임, nicknameSchema
  agreeTerms: true
  agreePrivacy: true
  agreeAge14: true
}
// passwordConfirm은 화면 폼 스키마(signUpFormSchema)에만 있고 서버로 보내지 않는다.
// 서버: hooks.before(/sign-up/email)에서 같은 Zod로 검사하고, 동의 3개는 LEGAL_VERSIONS로 user.consents를 만든다.
// Better Auth가 body의 추가 필드를 넘기지 않으면 consents를 additionalFields로 받는다. 어느 방식이든 위 요청 모양은 바꾸지 않는다.

// authClient.signIn.email(...) → POST /api/auth/sign-in/email
type SignInRequest = { email: string; password: string; rememberMe: boolean }  // 화면 체크박스 기본 false

// 로그아웃: authClient.signOut()
// 로그인 후 회원 정보는 GET /api/me(10번)로 읽는다. 세션 객체의 user를 화면 데이터로 쓰지 않는다.
```

| Better Auth `error.code` 또는 우리 hook 코드 | 화면 문구 |
| --- | --- |
| `INVALID_EMAIL_OR_PASSWORD` (401. 탈퇴 계정 로그인도 틀린 비밀번호와 똑같은 응답이라 탈퇴 여부가 드러나지 않음) | "이메일 또는 비밀번호가 올바르지 않습니다." |
| `USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL` (422, Better Auth 기본 응답) | "이미 가입된 이메일입니다." |
| `NICKNAME_TAKEN` (hooks.before, 409) | "이미 사용 중인 닉네임입니다." |
| `FAILED_TO_CREATE_USER` (422, Better Auth 기본 응답. 거의 동시에 같은 닉네임이나 이메일로 가입해 한쪽 저장이 실패한 경우. 중복 저장은 unique 인덱스가 막는다. 무엇이 겹쳤는지 가릴 수 없어 코드로 바꾸지 않는다, 2026-12-14 확정) | "잠시 후 다시 시도해 주세요." (다시 제출하면 `NICKNAME_TAKEN`이나 이메일 중복이 정확히 나온다) |
| `VALIDATION_ERROR` (hooks.before, 400) | 필드별 메시지 |

- 회원가입 hook 에러의 응답 본문은 Better Auth 형식에 맞춘 `{ code, message, fields? }`다(2026-12-13 확정). 화면은 `authClient` 결과의 `error.code`·`error.fields`로 읽는다. `fields`는 우리 API와 같은 규칙(최상위 필드마다 첫 메시지, `@repo/utils`의 `zodErrorToFields`).
  - 검증 오류: `{ code: 'VALIDATION_ERROR', message: '입력값을 확인해 주세요.', fields: { name: '닉네임은 한글, 영문, 숫자만 사용할 수 있습니다.' } }`
  - 닉네임 중복: `{ code: 'NICKNAME_TAKEN', message: '이미 사용 중인 닉네임입니다.' }`
| `PASSWORD_TOO_LONG` (Better Auth 기본, 129자 이상) | "비밀번호는 128자 이하로 입력해 주세요."(2026-12-18 PM 결정, #133) |
| 그 밖의 오류·네트워크 오류 | "일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요."(00번 `INTERNAL`) |
| `RATE_LIMITED` / HTTP 429 | 회원: "잠시 후 다시 시도해 주세요."(Better Auth 기본 제한이 10초에 3회라 남은 시간 줄을 쓰지 않고 버튼도 막지 않음, 2026-12-18 PM 결정, #133) / 관리자: "로그인 시도가 너무 많습니다. N분 후 다시 시도해 주세요." |
| `BANNED_USER` (관리자 비활성 계정) | "비활성화된 계정입니다. super_admin에게 문의해 주세요." |

- 닉네임 중복 확인 API는 따로 두지 않는다. 제출할 때 409로 알린다.

### 관리자 (admin)

관리자 로그인도 Better Auth(`/api/auth/sign-in/email`, 관리자 인스턴스)를 쓴다. 요청은 `SignInRequest`와 같고 `rememberMe`는 보내지 않는다(세션 12시간 고정).

```ts
type AdminRole = 'super_admin' | 'admin' | 'manager'

type AdminMe = {
  id: Id
  email: string
  name: string
  role: AdminRole
  isDemo: boolean
  permissions: AdminPermission[]  // 21번. super_admin은 전부 (2026-12-22 PM 결정)
}

type AdminUser = {
  id: Id
  email: string
  name: string
  role: AdminRole
  isDemo: boolean
  active: boolean           // false = 비활성(Better Auth admin ban)
  createdAt: IsoDateTime
}

type CreateAdminUserRequest = {
  email: string             // emailInput
  name: string              // trim 2~20자
  role: 'admin' | 'manager' // super_admin은 만들 수 없다
  tempPassword: string      // adminPasswordSchema
}
type UpdateAdminUserRequest = {
  role?: 'admin' | 'manager'
  active?: boolean
}                           // 둘 중 하나 이상
type SetAdminPasswordRequest = {
  newPassword: string       // adminPasswordSchema. "새 비밀번호 확인"은 화면 폼 스키마에만 둔다
}
// ChangeAdminPasswordRequest(본인 변경)는 2026-12-14 삭제
```

| 엔드포인트 | 권한 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- | --- |
| `GET /api/admin-users/me` | 전체 관리자 | | `AdminMe` | 401 |
| `GET /api/admin-users` | super_admin | | `AdminUser[]` (생성순, 페이지 없음. 최대 1000명) | 403 |
| `POST /api/admin-users` | super_admin | `CreateAdminUserRequest` | 201 `AdminUser` | 400, 403, 409 `EMAIL_TAKEN` "이미 사용 중인 이메일입니다." |
| `PATCH /api/admin-users/[id]` | super_admin | `UpdateAdminUserRequest` | `AdminUser` | 404(대상 없음·삭제됨, 2026-12-16 PM 결정) → 403 `DEMO_ACCOUNT_LOCKED`(데모 계정) → 403 `FORBIDDEN`(super_admin 대상) 순서로 확인한다. 데모 super_admin은 `DEMO_ACCOUNT_LOCKED` |
| `POST /api/admin-users/[id]/password` | super_admin | `SetAdminPasswordRequest` | `Ok`. 성공하면 **대상 계정의 모든 세션을 끊는다**(2026-12-14) | 400 `VALIDATION_ERROR`, 404(대상 없음·삭제됨, 2026-12-16 PM 결정) → 403 `DEMO_ACCOUNT_LOCKED`(데모 계정) → 403 `FORBIDDEN`(super_admin 대상) 순서로 확인(PATCH와 같음) |
| `DELETE /api/admin-users/[id]` | super_admin | | `Ok` | 404(대상 없음·이미 삭제) → 403 `DEMO_ACCOUNT_LOCKED`(데모 계정) → 403 `FORBIDDEN`(super_admin 대상) 순서로 확인한다 (2026-12-16 PM 결정) |

- admin 화면의 메뉴 노출은 `AdminMe.permissions`로 정한다(21번, 2026-12-22 PM 결정). super_admin 전용 메뉴만 `role`로 정한다. 권한 판정은 서버가 한다(화면 숨김만 믿지 않는다).

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: web, admin. 관리자 계정 API는 `apps/admin/src/app/api/admin-users/`.
- 회원가입·로그인·로그아웃(Better Auth `/api/auth/*`)은 web·admin 모두 BE가 이미 있다. MSW로 가로채지 않고 `authClient`로 부른다.

## 완료 기준

- [ ] web에서 로그인하면 `qr.bims.kr`에서도 같은 세션이 읽힌다(로컬은 `localhost:3000`/`localhost:3002`로 확인. 브라우저가 `Domain=localhost` 쿠키를 거부해 `web.localhost`/`qr.localhost` 사이 공유는 로컬에서 재현할 수 없다).
- [ ] admin 세션으로 web API를 호출하면 401, 회원 세션으로 admin API를 호출하면 401.
- [ ] 관리자 비밀번호 3회 연속 실패 시 4번째 시도부터 15분간 429, 15분 뒤 정상.
- [ ] 로그인 성공 시 실패 횟수 초기화.
- [ ] 차단 중 ADM-01은 로그인 버튼 바로 아래에 차단 문구를 보여 주고, 남은 시간 동안 버튼이 비활성이다.
- [ ] 데모 계정은 비밀번호 변경·삭제 시도 시 403, 최초 로그인 후 바로 모든 메뉴 사용 가능.
- [ ] 데모 계정으로 Better Auth `/change-password`를 직접 호출하면 403 `DEMO_ACCOUNT_LOCKED`.
- [ ] super_admin을 포함해 누가 `/api/auth/admin/*`(예: `/admin/create-user`·`/admin/remove-user`·`/admin/set-role`)를 직접 부르면 403 `FORBIDDEN`. 같은 작업을 `/api/admin-users`로 하면 성공하고, 데모 계정 대상은 403 `DEMO_ACCOUNT_LOCKED`(#175).
- [ ] 위 "데모 계정 보호" 표의 모든 경로(본인·대상·우리 API)를 더미 요청 크로스체크(backend-guide 7.1) 표에 넣고, 데모 계정 403·일반 계정 200을 확인한다. 자동 테스트는 판정 함수 단위 테스트로 하고, 경로 통합은 이 크로스체크로 확인한다(2026-12-13).
- [ ] 회원가입에 필수 동의 3개가 없으면 400.
- [ ] 인증번호가 없거나 틀리면 가입할 수 없고, 맞으면 `emailVerified: true`로 저장된다.
- [ ] 비밀번호 `abcdefg1`(8자)은 통과, `abcdefgh`·`12345678`·`abc1`은 400.
- [ ] 이미 있는 닉네임으로 가입·변경하면 409. 대소문자만 다른 닉네임(`Abc` 있을 때 `abc`)도 409.
- [ ] 관리자 로그인: 틀린 비밀번호 3번이면 차단되고, 형식 오류·비활성 계정 응답은 횟수에 들어가지 않는다. 차단 문구의 N은 올림이다.
- [ ] super_admin이 하위 계정 비밀번호를 바꾸면 그 계정의 모든 세션이 끊기고 새 비밀번호로만 로그인된다. 데모 계정·super_admin 대상은 403.
- [ ] super_admin이 아닌 관리자가 어떤 경로로든(우리 API, Better Auth `/change-password`, `/admin/set-user-password`) 비밀번호를 바꾸면 403.
- [ ] 로그인하지 않고 관리자 `/change-password`를 부르면 403 `FORBIDDEN`.
- [ ] super_admin이 하위 계정을 지우면 그 계정은 로그인할 수 없고, 관리자 목록·담당자 선택 목록에서 빠지며, 담당 기수에서 빠지고 연차·병가 일정이 사라진다. 그 관리자가 남긴 기록에는 "<이름>(삭제됨)"이 보인다. 데모 계정·super_admin 대상은 403, super_admin이 아니면 403.
- [ ] "로그인 유지" 해제로 로그인 후 브라우저를 다시 열면 로그아웃 상태.
- [ ] 관리자 세션은 12시간 뒤 만료된다.
- [ ] 데모가 아닌 관리자가 다른 곳에서 새로 로그인하면 이전 세션은 401이다. 데모 관리자와 회원은 두 곳에서 모두 로그인되어 있다.
- [ ] 회원가입이 성공하면 `trackEvent('sign_up')`를 보낸다(개인정보 값 없음, dev-guide 17장).

## TBD

없음(2026-12-09 확정, 닉네임 허용 문자 한글·영문·숫자는 2026-12-11 확정).
