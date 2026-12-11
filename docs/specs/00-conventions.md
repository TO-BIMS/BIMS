# 00. 공통 규칙

모든 기능 명세가 이 파일을 전제로 한다. 기능 명세와 충돌하면 기능 명세를 따르되, 충돌 사실을 사람에게 알린다.

## 명세 표기

- **MUST**: 반드시 지킨다. **SHOULD**: 특별한 이유가 없으면 지킨다.
- **TBD**: 아직 정해지지 않음. 구현 전에 사람에게 묻는다. 임의 값으로 채우지 않는다.
- **[제안]**: 기획에서 제안 상태. 그대로 구현해도 되지만, 바꿀 수 있음을 PR에 적는다. (2026-12-11 1차 명세의 [제안]은 모두 확정으로 바꿨다.)
- **1차 / 2차 / 3차**: 구현 우선순위. 2차 이상은 요청이 없으면 만들지 않는다.

## API 응답 형식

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
| 400 | `VALIDATION_ERROR` | Zod 검증 실패 (`fields`에 필드별 메시지) |
| 401 | `UNAUTHENTICATED` | 로그인 필요 |
| 403 | `FORBIDDEN` | 권한 없음 (역할 부족, 밴 상태 등) |
| 404 | `NOT_FOUND` | 대상 없음 |
| 409 | `CONFLICT` | 중복·상태 충돌 (예: 이미 신청, 이미 사용된 코드) |
| 410 | `EXPIRED` | 만료·무효 (재발급된 QR, 초대 코드) |
| 429 | `RATE_LIMITED` | 횟수 제한 (`error.retryAfterSec?: number` 포함 가능) |
| 500 | `INTERNAL` | 서버 오류 (내부 정보 노출 금지) |

- 사용자에게 보이는 `message`는 한국어. `code`는 영문 대문자 스네이크.
- 목록은 **페이지 번호 방식**(`?page=1&limit=`). 사용자 화면 게시물 목록(커뮤니티, 뉴스, 인터뷰)은 **페이지당 10개**로 고정. 관리자 목록은 페이지당 20개(최대 100). 정렬 기본값은 최신순.
- MUST: 페이지네이션 UI는 위 응답의 `page.totalPages` 기준으로 `totalPages >= 2`일 때만 렌더링한다(`total <= limit` 또는 0개면 컴포넌트 자체를 렌더링하지 않음). 사용자·관리자 모든 목록에 공통. web·admin이 함께 쓰는 `packages/ui`의 `Pagination` 컴포넌트가 `totalPages < 2`면 `null`을 반환하도록 만들어 화면마다 조건을 반복하지 않는다.

## API 스키마 (요청·응답 타입)

- MUST: API의 **요청과 응답을 모두 Zod 스키마로 정의**하고, TypeScript 타입은 `z.infer`로 뽑는다. 같은 모양의 `interface`·`type`을 따로 손으로 쓰지 않는다.
- MUST: 서버 Route Handler(요청 검증·응답 타입), FE 요청 함수·폼, MSW 핸들러(web)가 **같은 스키마 파일을 import**한다.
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
- 명세 API 표에 응답 필드가 없으면, 스키마 PR이 응답 정의를 맡는다. 필드는 위 규칙으로 정하고 PR 본문에 적어 PM과 FE·BE 담당이 확인한다. 명세에 없는 **새 데이터**(DB에 없는 값)가 필요하면 "기획 문서와 다를 때" 기준대로 멈추고 묻는다.

## 시간

- MUST: 모든 시간 판단(구간, 만료, 지각, 모집 상태)은 **서버가 요청을 받은 시각**(`new Date()` on server)으로 한다.
- MUST: 클라이언트가 보낸 시각 필드를 판단에 쓰지 않는다. 요청 스키마에 시각 필드를 두지 않는다(일정 생성처럼 사람이 입력하는 값은 예외).
- 저장: UTC `Date`. 표시: `Asia/Seoul`. 날짜 계산(오늘, 월별)은 `Asia/Seoul` 기준으로 경계를 잡는다.
- 응답에는 ISO 8601 문자열(UTC)로 내보낸다. 카운트다운 등은 응답의 만료 시각으로 계산한다.

## 인증·권한 헬퍼 (구현 위치 제안)

```ts
// apps/web, apps/qr: src/lib/auth.ts
requireMember(req)            // 회원 세션 없으면 401
requireActiveMember(req)      // + BANNED면 403 (글쓰기 등)
requireLinkedStudent(req)     // + 연동된 수강생(students.userId) 없으면 403
// apps/admin: src/lib/auth.ts
requireAdmin(req, roles?)     // 관리자 세션 + 역할 확인
```

## 역할 (관리자)

`super_admin` / `admin` / `manager`. 권한 표는 각 기능 명세에 있으며 출처는 콘텐츠 기획서 4.3(초안).

## 공용 상수 (`@repo/db/constants`에서 export)

여러 앱이 함께 쓰는 상수·enum은 `packages/db/src/constants/`에 두고 진입점 `@repo/db/constants`로 가져온다. 이 진입점은 mongoose·DB 연결을 포함하지 않아 `"use client"` 컴포넌트에서도 import할 수 있다(`@repo/db` 본체는 서버 전용이며 같은 상수를 다시 export한다). enum(`ADMIN_ROLES`, `APPLICATION_STATUSES` 등)과 약관 버전 `LEGAL_VERSIONS`(16번)도 여기 있다. 요청·응답 Zod 스키마의 위치는 위 "API 스키마"를 따른다.

여러 앱이 함께 쓰는 상수만 여기에 둔다. 한 앱만 쓰는 상수는 그 앱의 `src/lib/constants/`, 인증 인스턴스 설정값은 인스턴스가 있는 곳(`MEMBER_SESSION_DAYS`는 `packages/auth`, `ADMIN_SESSION_HOURS`는 admin)에 둔다.

위치 기준: **모델이 쓰거나 두 앱 이상이 쓰면 `packages/db/src/constants/limits.ts`(`@repo/db/constants`)**, 한 앱만 쓰면 그 앱의 `src/lib/constants/`. 한 앱 전용 상수를 다른 앱도 쓰게 되면(예: web 마이페이지에 출석률 표시) 계산 함수와 함께 `packages/db`로 올린다.

| 상수 | 값 | 설명 | 위치 |
| --- | --- | --- | --- |
| `INVITE_CODE_EXPIRE_DAYS` | 30 | 초대 코드 만료 일수 | `@repo/db/constants` |
| `PORTFOLIO_MAX_BYTES` | 10MB | 포트폴리오 pdf·docx 1개 | `@repo/db/constants` |
| `PORTFOLIO_MIME` | pdf, docx MIME | | `@repo/db/constants` |
| `ESSAY_MAX_LENGTH` | 1000 | 자기소개서 | `@repo/db/constants` |
| `NAME_MIN_LENGTH`·`NAME_MAX_LENGTH` | 2·20 | 수강신청·문의 이름 | `@repo/db/constants` |
| `INQUIRY_CONTENT_MAX_LENGTH` | 1000 | 문의 내용 | `@repo/db/constants` |
| `BANNER_MAX` | 8 | 활성 배너 수 | `@repo/db/constants` |
| `BANNER_ALT_MAX_LENGTH` | 100 | 배너 대체 텍스트 (09번) | `@repo/db/constants` |
| `EMAIL_DAILY_LIMIT` | 80 | 일일 발송 상한 (Resend 무료 100통보다 낮게) | `@repo/db/constants` |
| `ATTENDANCE_REFETCH_MS` | 5000 | 관리자 출결 화면 자동 갱신 간격 (QR 자체는 시간 제한 없음) | `@repo/db/constants` |
| `ADMIN_LOGIN_MAX_FAILS`·`ADMIN_LOGIN_BLOCK_MIN` | 3·15 | 관리자 로그인 실패 차단 | `@repo/db/constants` |
| `MEMBER_SESSION_DAYS` | 7 | 회원 세션 | `packages/auth` (인증 인스턴스 설정) |
| `ADMIN_SESSION_HOURS` | 12 | 관리자 세션 | admin (인증 인스턴스 설정) |
| `HOME_LATEST_COUNT` | 4 | 메인 뉴스·후기 최신 개수 (09번) | web `src/lib/constants/` |
| `PUBLIC_FORM_RATE_LIMIT` | `{ windowMs: 600000, max: 5 }` | 공개 폼 IP당 10분 5회 | web `src/lib/constants/` |
| `BOARD_IMAGE_MAX`·`MEMBER_IMAGE_MAX_BYTES` | 5·5MB | 게시판 이미지 장수, 회원 업로드 용량 | web `src/lib/constants/board.ts` |
| `LATE_EARLY_PER_ABSENCE` | 3 | 지각·조퇴 3회 = 결석 1회 (14번) | admin `src/lib/constants/attendance.ts` |
| `ATTENDANCE_RATE_MIN` | 80 | 기준 미달 출석률(%) (14·15번) | admin `src/lib/constants/attendance.ts` |
| `CONSECUTIVE_ABSENCE_ALERT` | 2 | 기준 미달 연속 결석 일수 | admin `src/lib/constants/attendance.ts` |
| `CMS_IMAGE_MAX`·`ADMIN_IMAGE_MAX_BYTES` | 5·10MB | CMS 본문 이미지 장수, 관리자 업로드 용량 | admin `src/lib/constants/cms.ts` |

- `REPORT_FORMATS` enum은 `['PDF', 'DOCX', 'XLSX']`를 유지하되(2차 Word 대비), 1차 API는 `PDF`·`XLSX`만 받는다(14번).

## 공개 POST 보호

비로그인으로 열린 POST(신청, 신청용 업로드 발급, 문의)는 MUST:

- IP 기준 횟수 제한: **IP당 10분에 5회**(`PUBLIC_FORM_RATE_LIMIT = { windowMs: 600000, max: 5 }`). 초과 시 429 `RATE_LIMITED` "잠시 후 다시 시도해 주세요."
- 봇 방지: 숨김 필드(honeypot)가 채워지면 성공처럼 응답하고 저장하지 않음

## IP 얻기

Vercel 환경에서는 `x-forwarded-for`의 첫 값, 없으면 `x-real-ip`. 로컬은 고정값. 헬퍼 `getClientIp(req)`를 `src/lib/utils`에 둔다.

## 테스트

- 비즈니스 규칙(시간 구간, 판정, 상태 전이)은 순수 함수로 분리해 Vitest로 테스트한다. 시간은 인자로 주입한다(`now: Date`).
- E2E(Playwright)는 web만.
