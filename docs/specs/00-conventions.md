# 00. 공통 규칙

모든 기능 명세가 이 파일을 전제로 한다. 기능 명세와 충돌하면 기능 명세를 따르되, 충돌 사실을 사람에게 알린다.

## 명세 표기

- **MUST**: 반드시 지킨다. **SHOULD**: 특별한 이유가 없으면 지킨다.
- **TBD**: 아직 정해지지 않음. 구현 전에 사람에게 묻는다. 임의 값으로 채우지 않는다.
- **[제안]**: 기획에서 제안 상태. 그대로 구현해도 되지만, 바꿀 수 있음을 PR에 적는다. (2026-12-11 1차 명세의 [제안]은 모두 확정으로 바꿨다.)
- **1차 / 2차 / 3차**: 구현 우선순위. 2차 이상은 요청이 없으면 만들지 않는다.

## API 응답 형식

서버 공통 처리는 `@repo/api`(`packages/api`, 서버 전용)를 쓴다: `ApiError`와 공통 에러 팩토리, 응답 헬퍼(`respondData`·`respondPage`·`respondError`·`buildPageMeta`), 라우트 래퍼 `createRouteHandler`(요청 검사 → 핸들러 → 응답 스키마로 다시 걸러 내보냄, 응답 검사 실패는 500). Route Handler에서 `NextResponse.json`으로 응답 모양을 직접 만들지 않는다.

```ts
// 성공
{ data: T }
// 목록 (페이지 번호 방식)
{ data: T[], page: { page: number, limit: number, total: number, totalPages: number } }
// 실패
{ error: { code: string, message: string, fields?: Record<string, string>, retryAfterSec?: number } }
```

| HTTP | code 예시 | 의미 |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Zod 검증 실패 (`fields`에 필드별 메시지: 최상위 필드 이름마다 첫 메시지 하나. `tags[2]` 오류는 `fields.tags`. 경로 없는 오류는 `fields` 없이). 변환은 `@repo/utils`의 `zodErrorToFields(issues)` 하나로 한다(zod를 import하지 않고 `{ path, message }[]`를 받음, 서버 `@repo/api`와 MSW 핸들러 공용, 2026-12-13) |
| 401 | `UNAUTHENTICATED` | 로그인 필요 |
| 403 | `FORBIDDEN` | 권한 없음 (역할 부족, 차단 상태 등) |
| 404 | `NOT_FOUND` | 대상 없음 |
| 409 | `CONFLICT` | 중복·상태 충돌 (예: 이미 신청, 이미 사용된 코드) |
| 410 | `EXPIRED` | 만료·무효 (재발급된 QR, 초대 코드) |
| 429 | `RATE_LIMITED` | 횟수 제한 (`error.retryAfterSec?: number` 포함 가능) |
| 500 | `INTERNAL` | 서버 오류 (내부 정보 노출 금지) |

- 사용자에게 보이는 `message`는 한국어. `code`는 영문 대문자 스네이크.
- 목록은 **페이지 번호 방식**(`?page=1&limit=`). 사용자 화면 게시물 목록은 **커뮤니티 페이지당 10개, 뉴스·인터뷰 페이지당 8개**로 고정(뉴스·인터뷰 8개는 2026-12-15 PM 결정). 관리자 목록은 페이지당 20개(최대 100). 정렬 기본값은 최신순.
- MUST: 페이지네이션 UI는 위 응답의 `page.totalPages` 기준으로 `totalPages >= 2`일 때만 렌더링한다(`total <= limit` 또는 0개면 컴포넌트 자체를 렌더링하지 않음). 사용자·관리자 모든 목록에 공통. web·admin이 함께 쓰는 `packages/ui`의 `Pagination` 컴포넌트가 `totalPages < 2`면 `null`을 반환하도록 만들어 화면마다 조건을 반복하지 않는다.

## API 스키마 (요청·응답 타입)

- MUST: API의 **요청과 응답을 모두 Zod 스키마로 정의**하고, TypeScript 타입은 `z.infer`로 뽑는다. 같은 모양의 `interface`·`type`을 따로 손으로 쓰지 않는다.
- MUST: 서버 Route Handler(요청 검증·응답 타입), FE 요청 함수·폼, MSW 핸들러가 **같은 스키마 파일을 import**한다.
- 위치
  - 두 앱 이상이 쓰는 스키마: `packages/db/src/schemas/<관심사>/<이름>-schema.ts`, 진입점 `@repo/db/schemas`. 이 진입점은 `@repo/db/constants`처럼 mongoose·DB 연결을 import하지 않아 `"use client"`에서도 쓸 수 있다.
  - 한 앱만 쓰는 스키마: 그 앱의 `src/lib/schema/<관심사>/<이름>-schema.ts` (예: 회원 비밀번호·닉네임은 web, 관리자 비밀번호는 admin).
  - 한 파일에 스키마 하나, 관심사 폴더마다 barrel `index.ts` (AGENTS.md 폴더 규칙).
- 이름: 요청 `<동작><대상>RequestSchema` → 타입 `<동작><대상>Request` (예: `createPostRequestSchema`, `CreatePostRequest`). 응답은 `{ data }` 안의 `data` 모양만 정의해 `<대상>ResponseSchema` → `<대상>Response` (예: `postDetailResponseSchema`). 목록은 항목 스키마(`postListItemSchema`)를 만들고 공통 래퍼로 감싼다.
- 공통 래퍼는 `packages/db/src/schemas/core/`에 둔다: `dataResponse(schema)` → `{ data }`, `pageResponse(itemSchema)` → `{ data[], page }`, `errorResponseSchema` (위 "API 응답 형식").
- 응답 스키마 규칙
  - 시각은 ISO 8601 문자열(`z.iso.datetime()`), ObjectId는 문자열.
  - 필드 이름은 01번 데이터 모델 이름을 그대로 쓴다. 화면용으로 만든 값(예: 모집 상태, 출석률)만 새 이름을 붙인다.
  - 응답에 내보내면 안 되는 필드(phone·gender를 web 회원 API에, 신청 개인정보 등)는 **스키마에 아예 두지 않는다**. 서버는 문서를 그대로 내보내지 않고 응답 스키마 모양으로 골라 담는다.
- MUST: 각 기능 명세의 **"API 스키마" 절이 요청·응답의 기준**이다(2026-12-11 1차 전체 확정). Zod 스키마는 그 절을 그대로 옮긴다. 필드 이름·타입·nullable·enum 값을 바꾸지 않는다.
- MUST: 명세에 없는 응답 필드, 요청 필드, 에러 코드, 상수를 FE·BE 어느 쪽에서도 **임의로 만들지 않는다**. 필요하면 "기획 문서와 다를 때" 기준대로 멈추고 PM에게 묻는다.
- MUST: 목업은 MSW만 쓴다(MockAPI 등 외부 목업 서버 금지). BE가 아직 없는 API에만 쓴다(아래 "FE 구현 기준", 2026-12-14 PM 결정). MSW 핸들러는 이 스키마 모양 그대로 응답하고, 가짜 데이터도 스키마 타입으로 작성한다(목업 전용 원본 타입을 만들지 않는다). 화면 코드는 API 스키마 타입(`z.infer`)만 쓴다.

### 스키마 표기법 (기능 명세의 "API 스키마" 절)

TypeScript 문법으로 적고, 아래 공통 타입을 쓴다. 공통 타입은 `packages/db/src/schemas/core/`에 Zod로 둔다.

```ts
type Id = string            // ObjectId 24자 hex. 요청에서는 형식 검사, 틀리면 404가 아니라 400
type IsoDateTime = string   // ISO 8601 UTC, 예: '2026-12-11T01:00:00.000Z'
type IsoDate = string       // 'YYYY-MM-DD', KST 날짜 (생일·기간 선택처럼 날짜만 다룰 때)
type HHmm = string          // 'HH:mm', KST
type PublicUrl = string     // 공개 버킷 이미지의 전체 URL (R2_PUBLIC_URL + '/' + key). 응답 전용
type StorageKey = string    // R2 키. 요청에서 새 업로드는 'temp/...', 기존 이미지는 정식 경로
type Ok = { ok: true }      // 돌려줄 데이터가 없는 성공 (삭제, 상태 변경)
type PageQuery = { page?: number }                 // 1부터, 기본 1. 사용자 목록은 limit을 받지 않는다(커뮤니티 10 고정). 예외: 09번 CmsPostListQuery는 limit 1~8, 기본 8(메인 최신 글용: 후기 4개·뉴스 6개, 2026-12-20)
type AdminPageQuery = { page?: number; limit?: number } // 기본 20, 최대 100
type Weekday = 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN'
type AdminRef = { id: Id; name: string }   // 처리한 관리자 표시용
type EmailResult = 'SENT' | 'SKIPPED_NO_KEY' | 'SKIPPED_DAILY_LIMIT' | 'FAILED'  // 13번. SENT가 아니면 관리자 화면에 경고(문의 답변의 SKIPPED_NO_KEY는 제외, 11번)
```

공통 입력 규칙 (Zod, `packages/db/src/schemas/core/`):

| 이름 | 규칙 |
| --- | --- |
| `emailInput` | trim, 소문자로 변환, 이메일 형식, 254자 이하. 실패 문구: 빈 값 "이메일을 입력해 주세요.", 형식·길이 "올바른 이메일 주소를 입력해 주세요."(2026-12-14) |
| `personNameInput` | trim, 2~20자 (`NAME_MIN_LENGTH`·`NAME_MAX_LENGTH`) — 수강신청·문의·수강생 이름. 실패 문구: 빈 값 "이름을 입력해 주세요.", 길이 "이름은 2~20자로 입력해 주세요."(2026-12-14) |
| `phoneInput` | 한국 휴대폰 `/^01[016789]-?\d{3,4}-?\d{4}$/`, 하이픈을 지운 숫자만 결과로 낸다 |
| `idParam` | `Id` 형식. 경로의 `[id]`도 이 규칙으로 검사(틀리면 400) |
| `agree` | `z.literal(true)` — 필수 동의 체크. 실패 문구 "필수 약관에 동의해 주세요."(모든 동의 필드 공통, 2026-12-14 확정). 요청 필드 이름은 `agreeTerms`·`agreePrivacy`·`agreeAge14`·`agreeApplication`·`agreeLink`·`agreeInquiry`(16번) |

공통 에러 코드 (모든 API):

| 상황 | HTTP · code | message |
| --- | --- | --- |
| 비로그인 | 401 `UNAUTHENTICATED` | "로그인이 필요합니다." |
| 역할 부족 | 403 `FORBIDDEN` | "권한이 없습니다." |
| 차단된 회원의 쓰기 | 403 `BANNED` | "커뮤니티 이용이 제한된 계정입니다." |
| 데모 계정 보호 | 403 `DEMO_ACCOUNT_LOCKED` | "데모 계정은 변경하거나 삭제할 수 없습니다." |
| 대상 없음 | 404 `NOT_FOUND` | 기능 명세 문구, 없으면 "대상을 찾을 수 없습니다." |
| 검증 실패 | 400 `VALIDATION_ERROR` | "입력값을 확인해 주세요." + `fields` |
| 횟수 제한 | 429 `RATE_LIMITED` | "잠시 후 다시 시도해 주세요." + `retryAfterSec` |
| 서버 오류 | 500 `INTERNAL` | "일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." |

기능별 에러 코드는 각 명세의 "API 스키마" 절에 있다. 거기 없는 코드는 만들지 않는다.

- `?`가 붙은 필드는 생략 가능, `| null`은 값이 없을 때 `null`로 보낸다(응답은 생략하지 않고 `null`을 넣는다).
- 응답 타입 `X`는 `{ data: X }`로, `Page<X>`는 `{ data: X[], page }`로 감싸진다.
- 성공 HTTP 상태: 생성(POST로 새 문서)은 201, 그 밖은 200.
- 쿼리 문자열의 숫자는 `z.coerce.number()`로 받는다. 불리언은 `z.coerce`를 쓰지 않고(`'false'`도 true가 된다) **`'true'`·`'false'` 문자열만** 받아 변환한다. 빈 문자열 검색어(`q=''`)는 없는 것으로 본다.
- 기간 제한("최대 62일", "최대 366일")은 시작일과 종료일을 **모두 포함한 날짜 수**다(12/1~1/31 = 62일, 통과).
- 명세에 길이 규정이 없는 수정 요청 필드는 같은 이름의 생성 요청 필드 규칙을 따른다.
- 문자열 입력은 앞뒤 공백을 제거(`trim`)한 뒤 길이를 검사한다(비밀번호 제외).

## FE 구현 기준: BE API가 있으면 BE, 없으면 MSW (MUST, 2026-12-14 PM 결정)

기능 명세마다 있는 "FE 구현 기준" 절이 이 규칙을 따른다. FE 작업(화면, 요청 함수, 폼, 훅)을 시작하기 전에, 그 명세 API 표의 **엔드포인트마다** BE가 dev에 있는지 먼저 확인한다. 확인 방법: `git show origin/dev:apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드(`export const GET` 등)가 있으면 "BE 있음"이다. 경로의 `[id]`는 폴더 이름 그대로 쓴다.

1. **BE 있음 → BE 코드에 맞춰 엄격히 만든다.**
   - 요청·응답 타입은 그 Route Handler가 import한 Zod 스키마를 그대로 import해 `z.infer`로 쓴다. 같은 모양을 FE에서 다시 정의하지 않는다.
   - 경로, 메서드, 쿼리 이름, 요청 본문 필드, 성공 상태(201·200), 에러 `code`를 Route Handler와 같게 쓴다. 응답에 없는 필드를 기대하지 않고, 필드 이름을 바꾸는 변환(mapper)도 두지 않는다.
   - MSW 핸들러를 새로 만들지 않는다. MSW는 BE가 늦어질 때 쓰는 도구라, BE가 끝난 뒤 시작하는 FE 작업에는 필요 없다. 개발과 확인은 development DB에 연결된 실서버로 한다(MSW를 끈다: `NEXT_PUBLIC_API_MOCKING`을 비운다).
   - BE 코드가 명세의 "API 스키마" 절과 다르면 FE를 어느 쪽에도 맞추지 않고 멈춘다. BE 담당과 PM에게 알린다(전달 문서 "C. 확인 필요").
2. **BE 없음(BE 개발이 늦어짐) → MSW로 만든다.**
   - 요청 함수는 처음부터 명세 API 표의 실제 경로로 `src/api/<관심사>/`에 쓴다. 목업 전용 요청 함수를 만들지 않는다(AGENTS.md "API 코드 위치").
   - MSW 핸들러는 그 앱의 `src/mocks/handlers/<관심사>.ts`에 둔다. 명세 "API 스키마" 절의 요청·응답 스키마(`@repo/db/schemas`, 앱 `src/lib/schema/<관심사>/`)를 import해 같은 모양, 같은 에러 코드·문구로 응답한다(AGENTS.md "MSW 목업 구조").
   - web·admin·qr 모두 이 규칙을 따른다. admin·qr에서 MSW가 처음 필요해지면 그 PR에서 web과 같은 구성을 만든다: `msw` 개발 의존성, `src/mocks/`, `MswProvider`, `instrumentation.ts`, `NEXT_PUBLIC_API_MOCKING`(`.env.example`에 이름만). 이 라이브러리·환경 변수 추가는 PM이 이미 승인했으므로 ③이 아니다(전달 문서 "E"에 적는다). 이미 있는 BE(로그인 `/api/auth/*` 등)는 가로채지 않고 실서버로 넘긴다(`onUnhandledFrame: 'bypass'`).
3. **BE가 나중에 dev에 병합되면**
   - FE는 MSW를 끄고 실서버로 같은 화면 흐름을 한 번 확인한다(`docs/conventions/frontend-guide.md` 7장). 어긋나면 1번 마지막 줄대로 한다.
   - MSW 핸들러는 **지우지 않는다**. MSW는 개발 모드에서 `NEXT_PUBLIC_API_MOCKING=enabled`일 때만 켜지므로 배포된 서버 동작에 영향이 없다. 다만 MSW를 켜면 남은 핸들러가 실서버 대신 응답하므로, BE 있는 엔드포인트를 확인할 때는 MSW를 끈다.

## 시간

- MUST: 모든 시간 판단(구간, 만료, 지각, 모집 상태)은 **서버가 요청을 받은 시각**(`new Date()` on server)으로 한다.
- MUST: 클라이언트가 보낸 시각 필드를 판단에 쓰지 않는다. 요청 스키마에 시각 필드를 두지 않는다(일정 생성처럼 사람이 입력하는 값은 예외).
- 저장: UTC `Date`. 표시: `Asia/Seoul`. 날짜 계산(오늘, 월별)은 `Asia/Seoul` 기준으로 경계를 잡는다.
- 응답에는 ISO 8601 문자열(UTC)로 내보낸다. 카운트다운 등은 응답의 만료 시각으로 계산한다.
- **날짜만 다루는 값(`IsoDate`)의 저장 (2026-12-13 확정)**: 기수 `startDate`·`endDate`처럼 DB 타입이 `Date`인 날짜 필드는 **그 날짜의 KST 00:00을 UTC로 바꾼 값**으로 저장한다(예: `'2026-12-01'` → `2026-11-30T15:00:00.000Z`). 응답에서는 다시 KST 날짜 문자열로 바꾼다. 변환은 `@repo/utils`의 `kstDateToUtc(isoDate)`·`utcToKstDate(date)` 두 함수로만 한다.
- 날짜까지 유효한 값(차단 `expiresAt` 입력 등)은 그 날짜 KST 23:59:59.999를 UTC로 바꿔 저장한다.

## 인증·권한 헬퍼

```ts
// 회원: packages/auth에 구현, apps/web·apps/qr의 src/lib/auth/index.ts에서 다시 export
getMemberSession(headers)         // 회원 세션, 없으면 null. React cache로 요청 하나에 한 번만 조회 (2026-12-23 PM 결정, #377)
requireMember(headers)            // 회원 세션 없으면 401 UNAUTHENTICATED
requireActiveMember(headers)      // + 차단 중이면 403 BANNED. 판정은 @repo/db/constants의 isBannedMember(만료된 차단은 통과)
requireLinkedStudent(headers)     // + 연결된 수강생(students.userId) 없으면 403 (06번 작업 때 추가)
// 관리자: apps/admin/src/lib/auth/index.ts
requireAdmin(headers, access?)    // 관리자 세션 + 권한 확인(21번). access 생략 시 모든 관리자 허용
```

- 인자는 웹 표준 `Headers`다(`requireMember(request.headers)`).
- 실패하면 결과 객체를 돌려주지 않고 `ApiError`를 던진다. `createRouteHandler`가 이를 실패 응답으로 바꾼다.

## 역할 (관리자)

`super_admin` / `admin` / `manager`. **admin과 manager의 권한은 super_admin이 화면에서 바꾼다(21번, 2026-12-22 PM 결정).** 각 기능 명세의 `admin+`와 "manager는 …"은 기본값을 적은 것이고, 실제 판정은 21번의 권한 값으로 한다. 기본값의 출처는 콘텐츠 기획서 4.3.

## 공용 상수 (`@repo/db/constants`에서 export)

여러 앱이 함께 쓰는 상수(값 목록은 `as const` 배열, TypeScript `enum`은 쓰지 않음, 2026-12-16 PM 결정)는 `packages/db/src/constants/`에 두고 진입점 `@repo/db/constants`로 가져온다. 이 진입점은 mongoose·DB 연결을 포함하지 않아 `"use client"` 컴포넌트에서도 import할 수 있다(`@repo/db` 본체는 서버 전용이며 같은 상수를 다시 export한다). enum(`ADMIN_ROLES`, `APPLICATION_STATUSES` 등)과 약관 버전 `LEGAL_VERSIONS`(16번)도 여기 있다. 요청·응답 Zod 스키마의 위치는 위 "API 스키마"를 따른다.

여러 앱이 함께 쓰는 상수만 여기에 둔다. 한 앱만 쓰는 상수는 그 앱의 `src/lib/constants/`, 인증 인스턴스 설정값은 인스턴스가 있는 곳(`MEMBER_SESSION_DAYS`는 `packages/auth`, `ADMIN_SESSION_HOURS`는 admin)에 둔다.

위치 기준: **모델이 쓰거나 두 앱 이상이 쓰면 `packages/db/src/constants/limits.ts`(`@repo/db/constants`)**, 한 앱만 쓰면 그 앱의 `src/lib/constants/`. 한 앱 전용 상수를 다른 앱도 쓰게 되면(예: web 마이페이지에 출석률 표시) 계산 함수와 함께 `packages/db`로 올린다.

| 상수 | 값 | 설명 | 위치 |
| --- | --- | --- | --- |
| `INVITE_CODE_EXPIRE_DAYS` | 30 | 초대 코드 만료 일수 | `@repo/db/constants` |
| `PORTFOLIO_MAX_BYTES` | 10MB | 포트폴리오 pdf·docx 1개 | `@repo/db/constants` |
| `PORTFOLIO_MIME` | pdf, docx MIME | | `@repo/db/constants` |
| `ESSAY_MAX_LENGTH` | 1000 | 자기소개서 | `@repo/db/constants` |
| `NAME_MIN_LENGTH`·`NAME_MAX_LENGTH` | 2·20 | 수강신청·문의 이름 | `@repo/db/constants` |
| `INQUIRY_CONTENT_MAX_LENGTH` | 2000 | 문의 내용(2026-12-21 PM 결정, 이전 1000) | `@repo/db/constants` |
| `BOARD_REPORT_TARGET_TYPES`·`BOARD_REPORT_STATUSES` | `POST`·`COMMENT` / `PENDING`·`APPROVED`·`REJECTED` | 게시판 신고 대상·상태 (01·10번, #164) | `@repo/db/constants` |
| `BANNER_MAX` | 8 | 배너 전체 개수(활성 여부와 무관, 01·09번) | `@repo/db/constants` |
| `STUDENT_INFO_FIELDS` | `['name','email','phone','gender']` | 수강생 `infoHistory.field` 값 (01·07번) | `@repo/db/constants` |
| `BANNER_ALT_MAX_LENGTH` | 100 | 배너 대체 텍스트 (09번) | `@repo/db/constants` |
| `BANNER_SUBTITLE_MAX_LENGTH`·`BANNER_TITLE_MAX_LENGTH`·`BANNER_DESCRIPTION_MAX_LENGTH` | 50·60·150 | 배너 소제목·제목·설명 (09번, 2026-12-16) | `@repo/db/constants` |
| `EMAIL_DAILY_LIMIT` | 90 | 일일 발송 상한 (Resend 무료 100통보다 낮게, 2026-12-28 PM 결정, 이전 80) | `@repo/db/constants` |
| `EMAIL_CODE_DAILY_LIMIT` | 70 | 인증번호는 오늘 보낸 메일이 이 수 미만일 때만 발송 (13번, 2026-12-28 PM 결정) | `@repo/db/constants` |
| `ATTENDANCE_REFETCH_MS` | 5000 | 관리자 출결 화면 자동 갱신 간격 (QR 자체는 시간 제한 없음) | `@repo/db/constants` |
| `ADMIN_LOGIN_MAX_FAILS`·`ADMIN_LOGIN_BLOCK_MIN` | 3·15 | 관리자 로그인 실패 차단 | `@repo/db/constants` |
| `MEMBER_SESSION_DAYS` | 7 | 회원 세션 | `packages/auth` (인증 인스턴스 설정) |
| `ADMIN_SESSION_HOURS` | 12 | 관리자 세션 | admin (인증 인스턴스 설정) |
| `HOME_INTERVIEW_COUNT` | 4 | 메인 후기 최신 개수 (09번) | web `src/lib/constants/` |
| `HOME_NEWS_COUNT` | 6 | 메인 뉴스 최신 개수 (09번, 2026-12-20 PM 결정) | web `src/lib/constants/` |
| `CMS_PAGE_SIZE` | 8 | 뉴스·후기 목록 페이지당 개수, `limit` 기본값이자 최댓값 (09번, 2026-12-15) | web `src/lib/constants/` |
| `NEWS_NEW_BADGE_DAYS` | 30 | 뉴스 "NEW" 뱃지: `publishedAt`부터 이 일수가 지나기 전 (09번, 2026-12-22 PM 결정) | `@repo/db/constants` |
| `PUBLIC_FORM_RATE_LIMIT` | `{ windowMs: 600000, max: 5 }` | 공개 폼 IP당 10분 5회 | web `src/lib/constants/` |
| `QR_SCAN_RATE_LIMIT` | `{ windowMs: 60000, max: 10 }` | QR 스캔 회원당 1분 10회(키 `QR_SCAN:<userId>`, 2026-12-14) | qr `src/lib/constants/` |
| 글·댓글 작성 제한 | 10분 5개·10분 10개 | 회원당(키 `BOARD_POST:<userId>`, `BOARD_COMMENT:<userId>`, 10번, 2026-12-28 PM 결정) | web `src/lib/constants/` |
| `BOARD_IMAGE_MAX` | 5 | 게시판 글당 이미지 장수 (10번) | web `src/lib/constants/board.ts` |
| `POST_TITLE_MAX` | 100 | 게시판 글 제목 길이 (10번) | web `src/lib/constants/board.ts` |
| `POST_CONTENT_TEXT_MAX` | 2000 | 게시판 글 본문 길이. HTML 태그를 뺀 글자 수, `getHtmlTextLength`로 셈 (10번) (2026-12-18 PM 결정, 1만 자에서 줄임) | web `src/lib/constants/board.ts` |
| `MEMBER_IMAGE_MAX_MB`·`MEMBER_IMAGE_MAX_BYTES` | 5·`5 * 1024 * 1024` | 회원 이미지(BOARD·PROFILE) 용량 (12번) | `@repo/db/constants` (2026-12-13) |
| `MEMBER_IMAGE_EXTENSIONS_BY_MIME` | jpeg → jpg·jpeg, png → png, webp → webp, gif → gif | 회원 이미지 허용 형식 (12번) | `@repo/db/constants` |
| `MEMBER_IMAGE_TYPE_MESSAGE` | "jpg, png, webp, gif 이미지만 올릴 수 있습니다" | 회원 이미지 형식 오류 문구 | `@repo/db/constants` |
| `MEMBER_IMAGE_SIZE_MESSAGE` | "5MB 이하 이미지만 올릴 수 있습니다" | 회원 이미지 용량 오류 문구 | `@repo/db/constants` |
| `COMMENT_CONTENT_MAX` | 500 | 댓글 길이 (10번). 모델은 검사하지 않고 API 스키마에서만 검사 | web `src/lib/constants/board.ts` |
| `BOARD_REPORT_REASON_MAX` | 300 | 신고 사유 길이 (10번, 2026-12-16) | web `src/lib/constants/board.ts` |
| `STUDENT_MEMO_MAX` | 1000 | 수강생 관리자 메모 길이 (07번, 2026-12-16) | admin `src/lib/constants/` |
| `LATE_EARLY_PER_ABSENCE` | 3 | 지각·조퇴 3회 = 결석 1회 (14번) | admin `src/lib/constants/attendance.ts` |
| `DEFAULT_OPERATION_SETTINGS` | `{ attendanceRateMin: 80, consecutiveAbsenceAlert: 3, lateCountAlert: 4 }` | 위험 신호 기준의 기본값(20번). 실제 값은 `operation_settings`에서 읽는다. 이전 상수 `ATTENDANCE_RATE_MIN`·`CONSECUTIVE_ABSENCE_ALERT`는 없앤다(2026-12-15) | `@repo/db/constants` |
| `AUDIT_ACTIONS` | 20번 표 | 감사 로그 작업 종류 (2026-12-15) | `@repo/db/constants` |
| `CMS_IMAGE_MAX`·`ADMIN_IMAGE_MAX_BYTES` | 5·10MB | CMS 본문 이미지 장수, 관리자 업로드 용량 | admin `src/lib/constants/cms.ts` |
| `ADMIN_IMAGE_MAX_DIMENSIONS` | `{ width: 1920, height: 1080 }` | 관리자 이미지 FHD 상한(긴 변 1920·짧은 변 1080으로 판정, 12번) | `@repo/db/constants` |
| `IMAGE_TOO_LARGE_MESSAGE` | "긴 변 1920px, 짧은 변 1080px 이하 이미지만 올릴 수 있습니다" | 400 `IMAGE_TOO_LARGE` 문구. 서버와 브라우저 사전 검사가 같이 씀 | `@repo/db/constants` |

- `REPORT_FORMATS` enum은 `['PDF', 'DOCX', 'XLSX']`를 유지하되(2차 Word 대비), 1차 API는 `PDF`·`XLSX`만 받는다(14번).

## 서버 구현 공통 결정 (2026-12-13 확정)

BE 구현 중 판단이 갈릴 수 있는 것들을 미리 정한다.

- **정렬 동률**: 목록 정렬 기준이 같으면 `_id` 내림차순을 보조 기준으로 붙인다(페이지가 바뀌어도 순서가 흔들리지 않게).
- **검색어 `q`**: trim 후 1~50자(넘으면 400). 정규식 특수문자를 escape하고 대소문자 무시 부분 일치(`$regex` + `i`). 빈 문자열은 없는 것으로 본다. 관리자 목록과 사용자 목록 검색(09번 후기·뉴스, 10번 커뮤니티, 2026-12-14)이 같은 규칙을 쓴다(공용 스키마 `optionalQueryText`가 trim·빈 값·50자 상한을 모두 맡는다. 51자 이상이면 400 `VALIDATION_ERROR`).
- **추측 불가 문자열**: 초대 코드·QR 토큰은 `crypto`로 만든 base62 24자. 충돌하면 다시 만든다(unique 인덱스 오류 시 최대 3회).
- **동시 요청**: 같은 대상에 대한 중복 요청(QR 두 번 탭, 승인 버튼 두 번)은 unique 인덱스와 상태 조건부 업데이트(`findOneAndUpdate({ _id, status: { $in: ['SUBMITTED', 'REVIEWING'] } }, ...)`)로 막는다. 조건이 맞지 않으면 명세의 409를 돌려준다.
- **예약 작업 없음**: 1차에는 서버 예약 작업(cron)을 두지 않는다(데모 초기화 Vercel Cron만 예외, 17번). 시간이 지나면 바뀌는 값(모집 상태, 차단 만료, 출결 미확인, 초대 코드 만료)은 **조회할 때 계산**한다.
- **감사 로그**: 관리자 API의 쓰기가 성공하면 `recordAudit`로 기록을 하나 남긴다(20번, 2026-12-15 PM 결정).
- **트랜잭션**: 여러 문서를 함께 바꾸는 처리(신청 승인, 합격 취소, 수강 확정, 하차, 회원 탈퇴)는 Mongoose 세션 트랜잭션으로 묶는다. 메일 발송·R2 작업은 커밋 뒤에 실행한다.
- **요청 출처 검사**: 회원·관리자 쿠키는 `SameSite=Lax`(Better Auth 기본)로 다른 사이트의 POST에 실리지 않는다. 1차에는 우리 Route Handler에 별도 Origin 검사를 두지 않는다.

## 공개 POST 보호

비로그인으로 열린 POST(신청, 신청용 업로드 발급, 문의)는 MUST:

- IP 기준 횟수 제한: **IP당 10분에 5회**(`PUBLIC_FORM_RATE_LIMIT = { windowMs: 600000, max: 5 }`). 초과 시 429 `RATE_LIMITED` "잠시 후 다시 시도해 주세요." + 본문 `error.retryAfterSec`와 같은 초 값의 HTTP `Retry-After` 헤더
- **폼(엔드포인트)마다 따로 센다**: 키는 `<폼 이름>:<IP>`, 폼 이름은 `APPLICATION`(신청)·`APPLICATION_UPLOAD`(신청용 업로드 발급)·`INQUIRY`(문의). 기록은 `public_form_rate_limits`(01번)
- 같은 컬렉션을 QR 스캔 횟수 제한에도 쓴다: 키 `QR_SCAN:<userId>`, `QR_SCAN_RATE_LIMIT = { windowMs: 60000, max: 10 }`(회원당 1분 10회, 08번). 초과 응답은 위와 같은 429 `RATE_LIMITED`(2026-12-14 PM 결정). web·qr이 같이 쓰므로 계산 유틸은 `@repo/utils`(rate-limit), DB 카운터는 `packages/db/src/services/rate-limit/`에 둔다(2026-12-17, #72). `publicFormGuard`는 web에 그대로 있다
- 글·댓글 작성 제한(10번)과 인증번호 발송 제한(13번)도 같은 컬렉션과 카운터를 쓴다(2026-12-28 PM 결정)
- 처리 순서: ① 횟수 제한 → ② honeypot → ③ 요청 검증. honeypot 요청도 횟수에 포함하고, 다른 필드가 틀려도 honeypot이 채워졌으면 성공처럼 응답한다. 공백만 있으면 빈 값, 문자열이 아닌 값이면 봇으로 본다. 공통 처리는 `apps/web/src/lib/public-form`의 `publicFormGuard`(공개 POST는 web에만 있다)
- **신청용 업로드 발급(`POST /api/uploads/application`)은 횟수 제한만 적용한다.** 파일을 고르면 자동으로 나가는 요청이라 honeypot 자리가 없고, 봇 차단은 신청 제출(`APPLICATION`)의 honeypot이 맡는다
- 봇 방지: 숨김 필드(honeypot) `website`가 채워지면 성공처럼 응답하고 저장하지 않음. 요청 스키마에는 `website?: string`으로 둔다(값 검사로 400을 내지 않는다)

## IP 얻기

Vercel 환경에서는 `x-forwarded-for`의 첫 값, 없으면 `x-real-ip`, 둘 다 없으면(로컬) `'127.0.0.1'`. 헬퍼 `getClientIp(headers: Headers)`는 web(공개 폼)과 admin(로그인 보호)이 함께 쓰므로 `packages/utils/src/request/get-client-ip.ts`(`@repo/utils`)에 둔다. Next.js 타입에 기대지 않도록 웹 표준 `Headers`를 받는다(`getClientIp(req.headers)`).

## 테스트

- 비즈니스 규칙(시간 구간, 판정, 상태 전이)은 순수 함수로 분리해 Vitest로 테스트한다. 시간은 인자로 주입한다(`now: Date`).
- E2E(Playwright)는 web만.
