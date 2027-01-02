# BE 개발 가이드

BIMS의 서버 코드(Route Handler, 서버 로직, DB)를 만드는 사람과 AI 에이전트가 읽는 문서입니다. 이 문서는 **어떤 순서로, 어디에, 어떻게** 만드는지를 정리한 작업 안내이고, **무엇을 만드는지는 모두 `docs/specs/`에 있습니다.**

- MUST: 엔드포인트, 요청·응답 필드, 에러 코드와 문구, 상수 값, 처리 순서, 권한은 **명세에서 직접 읽고** 그대로 구현한다. 이 문서의 요약이나 예시로 대신하지 않는다.
- 이 문서와 명세가 다르면 명세가 우선이다. 다른 곳을 PR의 전달 문서(8.2)에 적는다.
- 1차 BE 기능의 TBD는 모두 정해져 있다(2026-12-13 재확인). 명세에 `TBD`가 보이면 구현하지 말고 PM에게 묻는다.

- 기준: dev 브랜치, 2026-12-13
- 함께 읽을 것: `AGENTS.md`, `docs/specs/00-conventions.md`, `docs/specs/01-data-model.md`, 작업할 기능의 명세

---

## 1. 작업 시작 전에

### 1.1 읽는 순서

1. 이슈 본문의 "할 일"과 "추가 정보"(명세 번호, 선행 이슈)
2. `docs/specs/00-conventions.md`: 응답 형식, 에러 코드, 스키마 표기법, 공개 POST 보호, 시간, 공용 상수
3. `docs/specs/01-data-model.md`: 쓸 컬렉션과 필드
4. 기능 명세 전체. 특히 "API 스키마" 절과 "완료 기준"
5. 화면이 MSW로 먼저 만들어진 기능이면 `apps/<앱>/src/mocks/handlers/<관심사>.ts`(MSW 핸들러). 실서버는 이 핸들러와 같은 응답을 내야 한다(둘 다 명세 기준)

### 1.2 이슈별로 읽을 명세

이슈마다 아래 명세를 **처음부터 끝까지** 읽는다. 모든 이슈에 공통으로 00번(특히 "API 응답 형식", "API 스키마", "시간", "서버 구현 공통 결정", "공개 POST 보호")과 01번(쓰는 컬렉션)을 함께 읽는다.

| 이슈 | 기능 명세 | 함께 읽을 명세 |
| --- | --- | --- |
| 공통 기반 | 00, 03 | 02(권한 헬퍼) |
| 파일 업로드 | 12 | 05·09·10(어떤 purpose를 쓰는지) |
| 이메일 알림 | 13 | 05·07·11(호출하는 곳), 콘텐츠 기획서 7.4장(문구) |
| 인증·관리자 계정 | 02 | 16(동의), 17(데모 계정 보호) |
| 과정·기수·일정 | 04 | 09(인터뷰 카드), 08(일정과 출결 관계) |
| 수강신청·선발 | 05 | 12(포트폴리오), 13(메일), 06(초대 코드 생성), 16 |
| 초대 코드·수강 확정 | 06 | 07(수강생 상태), 16 |
| 수강생 관리 | 07 | 06(코드 상태), 13 |
| 출결·QR | 08 | 04(일정), 07(DROP) |
| CMS | 09 | 12 |
| 커뮤니티·마이페이지·회원 관리 | 10 | 12, 02(탈퇴·데모), MSW 핸들러(있으면) |
| 문의 | 11 | 13 |
| 보고서 | 14 | 08(`computeFinalStatus`), 20(위험 신호 기준) |
| 기수 상세(모니터링·과제·팀 프로젝트) | 19 | 04, 08, 12, 14(`calcAttendanceRate`), 20(위험 신호 기준) |
| 감사 로그·운영 설정 | 20 | 02(권한), 쓰기 API가 있는 모든 명세 |
| 대시보드 | 15 | 08, 14(`calcAttendanceRate`), 04(주요 일정), 19(모니터링 계산), 20 |
| 데모 초기화 | 17 | 01, dev-guide 16장 |

명세 안에서 특히 볼 절: **"API" 표**(경로·권한), **"API 스키마"**(요청·응답·에러 코드), **처리 순서가 번호로 적힌 절**(예: 05번 "승인", 06번 "POST 처리", 10번 "회원 탈퇴"), **"완료 기준"**(테스트 목록).

### 1.3 구현 전 결정 목록 (MUST)

코드를 쓰기 전 첫 응답은 아래 형식이다. 사용자(PM)가 답하기 전에는 코드를 쓰지 않는다. **명세가 정하지 않은 것을 "가장 단순한 값"으로 스스로 정하지 않는다.** 구현 뒤에 "이렇게 정했다"고 알리는 방식은 허용하지 않는다.

```markdown
## 읽은 명세
- docs/specs/00-conventions.md, 01-data-model.md, <기능 명세>, ...

## 만들 것
| 앱 | 메서드·경로 | 권한 | 요청 스키마 | 응답 스키마 |
| --- | --- | --- | --- | --- |

## 새로 만들 파일·위치
- (공용 패키지·공용 폴더에 새로 만드는 것은 모두 적는다)

## 구현 전 결정 목록
| # | 무엇 | 단계 | 명세 근거(없으면 "없음") | 선택지 | 추천 | 영향받는 코드·사람 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 저장 단계 재확인 실패 에러 코드 | ③ PM | 12번 51행: 확인 MUST, 실패 코드 없음 | ① INVALID_UPLOAD ② 새 코드 | ① | web·admin 업로드 화면 에러 처리 |
| 2 | 업로드 중 진행률 표시 방식 | ② 팀원 | 없음(화면설계서 범위 안) | ① 막대 ② 퍼센트 글자 | ① | 이 화면만 |

(없으면 "결정 목록 없음")
```

- 단계(① 에이전트, ② 담당 팀원, ③ PM)와 기준은 `AGENTS.md` 작업 순서 3번이다. 판단 기준은 "내 PR 밖의 코드나 사람에게 영향을 주는가"이고, 애매하면 ③이다.
- ③이 있으면 그 부분은 구현하지 않고 멈춘다. 사용자에게 "PM과 협의가 필요합니다"라고 알리고, PM에게 그대로 보여 줄 수 있게 ③ 항목만 따로 정리해 준다. ③과 무관한 부분은 계속 진행해도 된다.
- 이전 이슈 전달 문서에 나온 결정(예: #64 A-1~C-2, #65 A-1~C)과 같은 종류가 이번에도 있으면 반드시 올린다.
- ③ PM 답은 전달 문서(8.2) "A", ② 팀원 답은 "D"에 그대로 옮긴다. 명세에는 docs 전용 PR로 반영한다.

여러 파일에 걸친 작업은 plan mode로 계획부터 세운다(`CLAUDE.md`).

### 1.4 멈추고 PM에게 물을 때

아래는 코드를 쓰기 전에 PM에게 확인받는다(`AGENTS.md` "기획 문서와 다를 때").

| 상황 | 예 |
| --- | --- |
| 명세에 없는 요청·응답 필드, 에러 코드, 상수, 타입이 필요 | 화면에 필요한데 응답 스키마에 없는 값 |
| 데이터 모델 변경 | 새 컬렉션, 새 필드, 인덱스 변경 |
| 권한 변경 | 권한 목록·기본값이나 API에 필요한 권한(명세 21번)을 바꾸는 경우 |
| 새 라이브러리·외부 서비스 | DB 테스트 도구, 큐, 캐시 서비스 |
| 명세끼리 충돌 | 00번과 기능 명세의 값이 다름 |

위 표에 없는 것도 명세가 정하지 않았으면 1.3 결정 목록에 올린다. 스스로 정해도 되는 것은 `AGENTS.md` 작업 순서 3번의 목록(내부 이름, 비공개 헬퍼 분리, 파일 안 배치, 테스트 가짜 값, 주석)뿐이다.

---

## 2. 코드 위치

### 2.1 패키지와 앱

| 위치 | 담는 것 | 클라이언트 import |
| --- | --- | --- |
| `apps/<앱>/src/app/api/<엔드포인트>/route.ts` | Route Handler. 얇게 유지한다(검사·권한·서비스 호출·응답) | - |
| `apps/<앱>/src/lib/server/<관심사>/<함수>.ts` | **그 앱만 쓰는 서버 로직**(조회·저장·계산). 파일 첫 줄 `import 'server-only'` | 금지 |
| `packages/db` (`@repo/db`) | `connectDB()`, Mongoose 모델, 시드, **여러 앱이 쓰는 DB 로직**(`src/services/<관심사>/`) | 금지 |
| `@repo/db/schemas` | 요청·응답 Zod 스키마(여러 앱 공용), 공통 래퍼·입력 규칙 | 가능 |
| `@repo/db/constants` | 값 목록 상수(`as const`, TypeScript `enum` 금지), 공용 상수, 순수 계산 함수(`getNextDemoResetAt` 등) | 가능 |
| `packages/api` (`@repo/api`) | `ApiError`·`apiErrors`, 응답 헬퍼(`respondData`·`respondPage`·`respondError`·`buildPageMeta`), `createRouteHandler` | 금지 |
| `packages/auth` (`@repo/auth`) | Better Auth 회원 설정, `requireMember`·`requireActiveMember` | 금지 |
| `packages/utils` (`@repo/utils`) | 의존성 없는 순수 함수(`getClientIp` 등) | 가능 |
| `packages/storage` (`@repo/storage`) | R2 발급·이동·삭제, `toStorageHtml`·`toDisplayHtml`. 앱은 `src/lib/storage`에서 다시 export해 `@/lib/storage`로 쓴다 | 금지 |
| `packages/email` (`@repo/email`) | 메일 발송(Resend)·템플릿(React Email)·`notify` 6종(13번). 앱은 `src/lib/email`에서 다시 export해 `@/lib/email`로 쓴다 | 금지 |
| `apps/web/src/lib/public-form` | 공개 POST 보호(`publicFormGuard`) | 금지 |
| `apps/<앱>/src/lib/schema/<관심사>/` | 그 앱만 쓰는 요청·응답 스키마 | 가능 |

- **여러 앱이 쓰는 서버 로직의 판단**: DB를 읽거나 쓰면 `packages/db/src/services/<관심사>/`, 순수 계산이면 `@repo/utils` 또는 `@repo/db/constants`. 예: `getMemberBadges`(web 게시판·`/api/me`, admin 회원 관리)와 회원 조회 헬퍼 `memberUsers()`·`findMemberUsers(ids)`·`toObjectId(id)`·타입 `MemberUserDoc`은 `packages/db/src/services/members/`(web이 `mongoose`·`mongodb`를 직접 의존하지 않게, #74). 차단 판정 `isBannedMember(user, now)`는 순수 함수라 `@repo/db/constants`(`member-ban.ts`)에 두고 `@repo/auth`가 다시 export한다(#74). `calcAttendanceRate`는 지금 admin(14·15번)만 쓰므로 `apps/admin/src/lib/server/attendance/`에 두고, 다른 앱이 쓰게 되면 옮긴다.
- Route Handler 파일에 DB 조회 로직을 길게 쓰지 않는다. 같은 조회를 두 엔드포인트가 쓰면 서버 로직 파일로 뺀다.
- `src/app/api/` 아래에는 `route.ts`만 둔다. 헬퍼 파일을 두면 Next.js 라우트와 섞인다.

### 2.2 엔드포인트가 어느 앱에 있는가

같은 경로라도 앱마다 다른 Route Handler다(예: web `GET /api/board/posts`와 admin `GET /api/board/posts`). 앱은 명세 API 표의 "앱"·"권한" 열로 정한다.

| 앱 | 인증 | 대표 엔드포인트 |
| --- | --- | --- |
| web | 회원(Better Auth `web`) 또는 공개 | 과정·기수 조회, 수강신청, 문의, 게시판, `/api/me`, 수강 확정, 회원 업로드 |
| admin | 관리자(Better Auth `admin`) | 관리 화면 전부, 보고서, 대시보드 |
| qr | 회원 | `/api/qr/me`, `/api/qr/scan` |

---

## 3. Route Handler 작성법

### 3.1 기본 형태

모든 Route Handler는 `@repo/api`의 `createRouteHandler`로 만든다. `NextResponse.json`으로 응답 모양을 직접 만들지 않는다.

```ts
// apps/web/src/app/api/board/posts/[id]/route.ts
import { createRouteHandler } from '@repo/api';
import { dataResponse, idParam } from '@repo/db/schemas';
import { z } from 'zod';

import { postDetailSchema } from '@/lib/schema/board';
import { findPostDetail } from '@/lib/server/board';
import { getOptionalMember } from '@/lib/auth';

export const GET = createRouteHandler({
  params: z.object({ id: idParam }),
  response: dataResponse(postDetailSchema),
  handler: async ({ request, params }) => {
    const viewer = await getOptionalMember(request.headers);
    return { data: await findPostDetail(params.id, viewer) };
  },
});
```

`createRouteHandler`가 하는 일:

1. 경로 매개변수·쿼리·본문을 스키마로 검사한다. 틀리면 400 `VALIDATION_ERROR` + `fields`
2. `before` 훅(공개 폼 보호 등)을 먼저 실행한다
3. 핸들러가 던진 `ApiError`를 00번 실패 응답으로 바꾼다. 예상 못 한 오류는 Sentry에 보고하고 500 `INTERNAL`
4. 핸들러 결과를 응답 스키마로 **다시 걸러** 내보낸다. 스키마에 없는 필드(전화번호 등)는 빠지고, 모양이 틀리면 500

`getOptionalMember`처럼 예시에 쓴 이름이 아직 없으면 만들기 전에 기존 헬퍼를 찾고, 없으면 알린다.

### 3.2 핸들러 안의 순서

1. 연결: `await connectDB()`(서버 로직 함수 안에서 불러도 된다. 여러 번 불러도 연결은 하나)
2. 권한: `requireMember(request.headers)`, `requireActiveMember(...)`, `requireAdmin(request.headers, 'STUDENTS_VIEW')`(권한 값은 명세 21번). **Route Handler마다** 확인한다. `proxy.ts`는 1차 관문일 뿐이다
3. 대상 조회: 없거나 숨김·삭제면 `apiErrors.notFound('<명세 문구>')`
4. 상태 검사: 명세의 409·410 조건 → `new ApiError(409, 'ALREADY_DECIDED', '이미 처리된 신청입니다.')`
5. 저장: 여러 컬렉션을 함께 바꾸면 트랜잭션(4.3)
6. 부수 작업: 메일 발송, R2 이동·삭제(실패가 본 작업을 되돌리지 않는 것은 저장 뒤에)
7. 응답: 응답 스키마 모양의 객체를 돌려준다

- **한 요청 안에서 여러 번 읽는 값은 React `cache`로 감싼다** (2026-12-26, #439): layout·page·서버 함수가 각각 부르는 조회(예: `getAdminSession`, `getRolePermissions`, `getOperationSettings`, `findCohort`)가 대상이다. 서버 컴포넌트를 그리는 동안에만 값을 함께 쓰므로 다음 요청은 새로 읽는다. 인자가 배열·객체면 같은 참조일 때만 줄어든다. 여러 요청이 함께 쓰는 캐시는 만들지 않는다.
- **파일을 옮기기 전에 DB에 먼저 연결한다** (2026-12-26, #439): `connectDB()`를 이미지 이동(`temp/` → 정식 경로)보다 먼저 부른다. DB에 연결하지 못했을 때 이미지만 남지 않게 한다.

### 3.3 에러

- 공통 8개는 `apiErrors.*`(unauthenticated, forbidden, banned, demoAccountLocked, notFound, validation, rateLimited, internal)
- 기능별 코드는 `new ApiError(status, code, message)`. **code와 message는 명세 "API 스키마" 절의 표를 글자 그대로** 쓴다. 명세에 없는 코드를 만들지 않는다
- 검증 실패의 `fields`는 최상위 필드 이름마다 첫 메시지 하나(00번)
- 에러 메시지에 내부 정보(쿼리, 스택, 다른 사람의 데이터)를 넣지 않는다

### 3.4 응답

- 단건: `dataResponse(schema)` → `{ data }`
- 목록: `pageResponse(itemSchema)` → `{ data[], page }`. `page`는 `buildPageMeta`로 만든다
- 데이터 없는 성공: `dataResponse(okSchema)` → `{ data: { ok: true } }`
- 생성은 `status: 201`
- 파일 응답(보고서)은 `response` 없이 `Response`를 직접 돌려준다(14번)

### 3.5 공개 POST (신청, 신청용 업로드, 문의)

`before`에 `apps/web/src/lib/public-form`의 `publicFormGuard`를 붙인다. 신청용 업로드 발급은 횟수 제한만 적용한다(00번). 순서는 ① 횟수 제한(폼별 `APPLICATION`·`APPLICATION_UPLOAD`·`INQUIRY`) → ② honeypot `website` → ③ 요청 검증이다(00번 "공개 POST 보호"). honeypot에 걸리면 저장 없이 성공처럼 응답한다.

---

## 4. DB 작업

### 4.1 기본

- 연결은 `@repo/db`의 `connectDB()`만 쓴다. `mongoose.connect()`를 직접 부르지 않는다
- 모델은 `@repo/db`에서 import한다. 앱 안에서 스키마를 새로 정의하지 않는다
- 읽기는 `.lean()`으로 일반 객체를 받는다. 응답에서 `_id`는 `id: string`, Date는 ISO 문자열로 바꾼다(응답 스키마가 마지막에 검사한다)
- 필드 이름은 01번 그대로 쓴다. 화면용으로 계산한 값(모집 상태, 출석률, 뱃지, 댓글 수)만 응답에서 새 이름을 붙인다

### 4.2 지우지 않는 데이터

- 신청 이력, 수강생(DROP 포함), 출결 기록은 **삭제하지 않는다.** 상태로 표현한다
- 게시글·댓글은 `deletedAt`(soft 삭제), 숨김은 `hiddenAt`. 사용자 화면 조회는 둘 다 제외
- 이력 필드(`statusHistory`, `infoHistory`, `history`)는 덮어쓰지 않고 추가한다

### 4.3 트랜잭션

여러 문서를 함께 바꿔야 하는 작업은 Mongoose 세션 트랜잭션으로 묶는다(00번 "서버 구현 공통 결정").

| 작업 | 함께 바뀌는 것 |
| --- | --- |
| 신청 승인(05번) | applications 상태, students 생성, invite_codes 생성 |
| 수강 확정(06번) | invite_codes 사용 처리, students 생성, applications 상태 |
| 합격 취소(05번) | applications 상태, invite_codes 무효 |
| 하차(07번) | students 상태·drop, invite_codes 무효화 |
| 회원 탈퇴(10번) | user 상태, 글·댓글 `authorWithdrawn` |

메일 발송과 R2 작업은 트랜잭션 안에 넣지 않는다. 커밋 뒤에 실행하고 결과만 응답에 담는다(`EmailResult`).

### 4.4 시간이 지나면 바뀌는 값

예약 작업(cron)은 데모 초기화(17번) 하나뿐이다(00번). 모집 상태, 차단 만료, 출결 미확인(`computeFinalStatus`), 초대 코드 만료는 저장된 상태값을 믿지 말고 **조회할 때 서버 시각으로 계산**한다. 날짜 필드(`IsoDate`)의 저장·변환은 00번 "시간"의 `kstDateToUtc`·`utcToKstDate`만 쓴다.

### 4.5 N+1 피하기

목록에서 작성자·뱃지·댓글 수처럼 항목마다 붙는 값은 **id를 모아 한 번에** 조회한다(`$in`, `aggregate`의 `$group`). 완료 기준에 "쿼리 한 번"이 있는 곳(10번 댓글 수)은 테스트로 확인한다.

### 4.6 모델을 바꿀 때

모델·인덱스 변경은 PM 확인을 받은 뒤 같은 PR에서 아래를 함께 고친다.

- `docs/specs/01-data-model.md` 반영 요청(문서는 docs 전용 PR에서 고친다)
- `packages/db/src/models/`와 인덱스
- 시드(`packages/db/src/seed/`)와 시드 테스트
- 데모 초기화 대상(17번) 반영 요청

---

## 5. 꼭 지킬 규칙

| 분류 | 규칙 | 근거 |
| --- | --- | --- |
| 시간 | 판단은 서버 시각으로만. 클라이언트가 보낸 시각을 받지 않는다(QR 스캔 요청은 strict). DB는 UTC `Date`, 날짜·요일·"오늘" 계산은 `Asia/Seoul` | 00번 "시간" |
| 권한 | Route Handler마다 확인. 화면 숨김을 믿지 않는다 | `AGENTS.md` 절대 규칙 |
| 인증 | `@/lib/auth`의 `getMemberSession(headers)`(admin은 `getAdminSession`)과 `require*` 헬퍼. `auth.api.getSession`을 직접 부르지 않는다(2026-12-23 PM 결정). 토큰을 헤더·localStorage에 두지 않는다. admin은 회원 쿠키를 읽지 않는다 | 02·03번 |
| 개인정보 | 응답 스키마에 없는 필드는 내보내지 않는다. 수강생 전화번호·성별은 수강생용 API로 조회·수정할 수 없다. 로그·Sentry·GA4에 이름·이메일·전화번호를 넣지 않는다 | 00·07·16번 |
| 데모 | `isDemo` 계정은 비밀번호·이메일 변경, 탈퇴, 역할 변경, 비활성화 금지 → 403 `DEMO_ACCOUNT_LOCKED` | 02·17번 |
| HTML | 사용자·관리자 HTML은 서버에서 sanitize 후 저장. 저장은 `toStorageHtml`(이미지 URL → 키), 응답은 `toDisplayHtml` | 10·12번 |
| 파일 | DB에는 정식 경로 키만(`board/<uuid>.webp`). `temp/` 키와 전체 URL은 저장 금지. 저장할 때 `temp/` → 정식 경로로 이동, 빠진 이미지는 R2에서 삭제 | 12번 |
| 메일 | `lib/email/notify.ts`만 쓴다. 하루 90통 상한, 결과는 `EmailResult`로 응답 | 13번 |
| 상수 | TypeScript `enum` 금지. 값 목록은 `as const` 배열(또는 객체) 상수와 `z.enum(상수)`, Mongoose `enum: 상수` (2026-12-16 PM 결정) | `AGENTS.md` 코드 스타일 |
| 로그 | `console.log` 금지(CI 실패). 예외는 개발 모드 초대 링크 로그 한 곳 | `AGENTS.md` |
| 뱃지 | `getMemberBadges` 하나로만 계산. 수강생만, 차단 중·탈퇴·수강생 아님은 `[]`, DROP 기수 제외 | 10번 |
| 출석률 | `calcAttendanceRate` 하나로만 계산. 수업일수 0이면 `null` | 14번 |

---

## 6. 테스트

- 기능 명세의 **"완료 기준"마다 Vitest 테스트**를 만든다. 테스트 이름에 완료 기준 문장을 그대로 쓰면 리뷰가 쉽다
- 반드시 단위 테스트할 것: 판정·계산 함수(모집 상태, 출결 판정, 출석률, 뱃지, 다음 초기화 시각), 입력 스키마의 경계값(길이 1·최대, 최대+1)
- 경계 시각: 지각·조퇴 기준 정각, KST 자정 전후, 모집 시작·마감 정각
- Route Handler는 `createRouteHandler`를 거친 응답 모양(상태 코드, `error.code`, `fields`)까지 확인한다. 테스트 파일은 `apps/<앱>/src/tests/api/<관심사>.test.ts`에 두고 첫 줄에 `// @vitest-environment node`를 쓴다(`src/app/api/` 아래에는 `route.ts`만 둔다)
- 참고: `createRouteHandler`는 요청 본문 검사가 인증 확인보다 먼저라, 비로그인이 잘못된 본문을 보내면 401이 아니라 400을 받는다. 테스트 기대값을 이 순서에 맞춘다
- DB가 필요한 테스트를 위해 새 테스트 도구(메모리 MongoDB 등)가 필요하면 새 라이브러리 규칙대로 먼저 PM에게 묻는다
- 끝내기 전에 `pnpm lint`, `pnpm typecheck`, `pnpm test`를 통과시킨다

---

## 7. FE와 맞추기 (MSW)

- BE가 늦어진 기능의 화면은 MSW 핸들러(`apps/<앱>/src/mocks/handlers/`, web·admin·qr)로 먼저 만들어져 있을 수 있다(00번 "FE 구현 기준"). BE가 먼저 끝난 기능은 FE가 이 BE 코드에 맞춰 만들므로, Route Handler와 스키마는 명세와 정확히 같아야 한다. 실서버는 **같은 경로, 같은 응답 모양, 같은 에러 코드·문구**를 낸다. 다르면 명세 기준으로 어느 쪽이 틀렸는지 PR에 적는다
- MSW 가짜 데이터의 규칙(뱃지, 댓글 수, `isMine`)과 서버 결과가 같은지 PR에서 확인한다
- MSW는 브라우저 요청만 가로챈다. 실서버가 dev에 있으면 FE는 page·layout에서 `src/lib/server` 함수를 직접 불러 prefetch한다(`AGENTS.md` "서버 prefetch와 HydrationBoundary", 2026-12-16 PM 결정). 그래서 조회용 서버 함수는 Route Handler 밖에서도 부를 수 있게 요청 객체가 아닌 값(id, page, userId)을 인자로 받는다
- 실서버가 dev에 머지돼도 MSW 핸들러는 지우지 않는다. 개발 모드에서 MSW를 켤 때만 응답한다(2026-12-14 PM 결정)

### 7.1 더미 요청 크로스체크 (MUST, 2026-12-13)

BE 기능을 다 만들면 PR을 올리기 전에 **실제 서버에 더미 요청을 보내** 응답이 명세와 FE 코드에 맞는지 확인한다. 단위 테스트가 통과해도, 화면이 받는 실제 응답(쿠키·권한·직렬화 결과)이 다를 수 있기 때문이다.

**언제**: 이슈의 엔드포인트를 모두 만든 뒤, PR을 Ready로 바꾸기 전. 엔드포인트를 고친 PR도 고친 것만 다시 한다.

**어디서**: 로컬 `pnpm dev`(development DB). 로그인은 시드의 데모 계정(17번)으로 한다.
- 더미 데이터의 이름·제목에는 `[크로스체크]`를 붙인다. 확인이 끝나면 API로 지울 수 있는 것은 지운다. 지울 수 없는 것(신청·출결처럼 삭제하지 않는 데이터)은 남겨 두고, 다음 시드 때 정리된다.
- 다른 팀원의 데이터를 바꾸거나 지우지 않는다. 데모 계정 보호(403 `DEMO_ACCOUNT_LOCKED`)는 확인만 하고 우회하지 않는다.

**무엇을 보내나** (엔드포인트마다):

| 경우 | 최소 개수 |
| --- | --- |
| 성공 | 1개 이상(목록은 빈 목록과 2쪽 이상도) |
| 명세 "API 스키마" 에러 표의 각 코드 | 코드마다 1개 |
| 권한 | 비로그인, 권한이 꺼진 역할, 권한이 켜진 역할 각 1개 |
| 입력 경계 | 필수 필드 누락 1개, 최대 길이+1 1개 |

**무엇을 확인하나**:
1. **명세**: HTTP 상태, `error.code`, `error.message`가 명세 표와 글자까지 같다
2. **스키마**: 응답 본문이 `@repo/db/schemas`·`lib/schema`의 응답 스키마(`dataResponse(...)`, `pageResponse(...)`, `errorResponseSchema`)로 `parse`된다. 스키마에 없는 필드(특히 전화번호·이메일 등 개인정보)가 없다
3. **FE 요청 함수**: 그 엔드포인트를 부르는 FE 함수(`apps/<앱>/src/api/<관심사>/`)가 있으면 경로·메서드·요청 본문·쿼리 이름이 서버와 같다. 아직 없으면 "FE 함수 없음"으로 적는다
4. **MSW**: 그 엔드포인트의 MSW 핸들러가 있으면 같은 요청에 대해 응답 모양(필드 이름·타입·null 여부·에러 코드)이 같다. 값은 달라도 된다

더미 요청은 `curl`, 짧은 스크립트, Vitest 중 편한 방법으로 보낸다. 같은 요청을 다시 돌릴 수 있게 스크립트로 남기는 것을 권한다(새 라이브러리 없이 `fetch`로).

**결과 기록**: PR 본문 "변경사항" 아래에 표로 남긴다.

```markdown
### 크로스체크 결과
| 엔드포인트 | 요청 | 기대(명세) | 실제 | 스키마 | FE 함수 | MSW |
| --- | --- | --- | --- | --- | --- | --- |
| GET /api/board/posts | page=1, 비로그인 | 200 Page<PostListItem> | 200 | 통과 | getPosts 일치 | 일치 |
| POST /api/board/posts | 차단 회원 | 403 BANNED | 403 BANNED | 통과 | createPost 일치 | 일치 |
```

**어긋나면**:
- 서버가 명세와 다르면 서버를 고친다.
- FE 함수·MSW가 명세와 다르면 서버를 거기에 맞추지 않는다. PR에 적고 FE 담당에게 알린다(고치는 것은 FE 담당의 작업).
- 명세가 모호하거나 명세끼리 다르면 멈추고 PM에게 묻는다. 전달 문서(8.2)의 "C"에 적는다.

---

## 8. PR과 전달 문서

### 8.1 브랜치와 PR

- 브랜치 `<작업자>-<feat|fix|docs>/<무엇을>`, dev에서 분기. 이슈 하나에 PR 하나를 기본으로 한다
- PR 제목·본문은 한국어, 본문에 `Closes #이슈번호`. 이슈가 없는 후속·docs PR은 `관련: #번호`(AGENTS.md "Git")
- "기획과 다른 점"에는 `// SPEC:` 주석을 남긴 곳과 정한 내용을 모두 적는다. 없으면 체크박스에 표시한다
- 문서(`docs/`, `AGENTS.md`)는 BE 작업 브랜치에서 고치지 않는다. 고칠 내용은 아래 전달 문서에 적고, PM 확인 뒤 docs 전용 PR로 고친다

### 8.2 전달 문서 형식

전달 문서는 명세와 달라진 점을 PM에게 알리는 글이다. 아래 형식으로 **PR 본문의 "기획과 다른 점"**에 적는다(③은 협의할 때마다, ②는 PR이 끝날 때 모아서). PR이 없으면 이슈 댓글에 적는다. PM이 확인하면 이 내용을 보고 명세를 고친다(`docs/planning/handover.md` 4장).

```markdown
# 이슈 #<번호> <제목>: 기획·명세와 다른 점
작업 브랜치: <브랜치> (PR #<번호> 또는 "커밋·PR 전")
비교한 문서: <읽은 명세 파일>

## A. PM과 협의해 정한 것 (③) → 명세 반영 필요
(항목마다: 기존 기획 / 결정 / 이유 / 영향받는 코드·사람 / 반영할 곳)

## B. 명세와 표현·시그니처가 다른 점 → 문서 갱신 제안

## C. 아직 답을 못 받은 ③ 질문 (구현하지 않고 남겨 둔 부분)

## D. 담당 팀원이 정한 것 (②) → 참고·필요하면 명세 반영
(항목마다: 무엇 / 결정 / 영향 범위가 이 PR 안이라고 본 이유)

## E. 참고: 기획과 같은 내용 (문서 수정 불필요)

## F. 이번 이슈에서 하지 않은 것
```

---

## 9. 엔드포인트 하나를 끝냈을 때 체크리스트

- [ ] 명세 API 표의 앱·경로·메서드·권한과 같다
- [ ] 요청·응답은 기존 스키마를 썼다(새 타입 없음, 있으면 PM 확인)
- [ ] `createRouteHandler`를 썼고 성공 상태(200·201)가 명세와 같다
- [ ] 권한 확인을 Route Handler 안에서 했다
- [ ] 에러 코드·문구가 명세 표와 글자까지 같다
- [ ] 시간 판단은 서버 시각, 날짜 계산은 KST
- [ ] 응답에 명세에 없는 필드(특히 개인정보)가 없다
- [ ] 여러 문서를 바꾸면 트랜잭션, 메일·R2는 커밋 뒤
- [ ] 목록 조회에 N+1이 없다
- [ ] 완료 기준마다 테스트가 있고 lint·typecheck·test를 통과했다
- [ ] 더미 요청 크로스체크(7.1)를 했고 결과 표를 PR에 남겼다(명세·스키마·FE 함수·MSW)
- [ ] `// SPEC:` 주석과 PR "기획과 다른 점"을 적었다
- [ ] `/ponytail-review`를 실행해 삭제 목록을 처리했고, 결과를 PR "단순화 확인"에 적었다(AGENTS.md "코드 단순성")

---

## 10. BE 이슈 순서

| 순서 | 이슈 | 명세 | 선행 |
| --- | --- | --- | --- |
| 1 | 공통 기반 (#64) | 00·03 | - |
| 2 | 파일 업로드 | 12 | 1 |
| 3 | 이메일 알림 | 13 | 1 |
| 4 | 인증·관리자 계정 | 02·16 | 1 |
| 5 | 과정·기수·일정 | 04 | 1, 2, 16 |
| 6 | 수강신청·선발 | 05 | 1, 2, 3, 5 |
| 7 | 초대 코드·수강 확정 | 06 | 1, 4, 6 |
| 8 | 수강생 관리 | 07 | 1, 3, 6 |
| 9 | 출결·QR | 08 | 1, 5, 7 |
| 10 | CMS | 09 | 1, 2 |
| 11 | 커뮤니티·마이페이지·회원 관리 | 10 | 1, 2, 4 |
| 12 | 문의 | 11 | 1, 3 |
| 13 | 보고서 | 14 | 1, 9, 16 |
| 14 | 기수 상세 | 19 | 1, 2, 5, 9, 13, 16 |
| 15 | 대시보드 | 15 | 1, 5, 6, 9, 12, 14, 16 |
| 16 | 감사 로그·운영 설정 | 20 | 1, 4. **5번(과정·기수·일정)보다 먼저** 한다(다른 쓰기 API가 `recordAudit`를 쓰고, 보고서가 운영 설정을 읽는다) |
| 17 | 데모 초기화 | 17 | 기능 이슈 대부분 이후 |

이슈 번호는 GitHub의 BE 이슈 목록을 확인한다.
