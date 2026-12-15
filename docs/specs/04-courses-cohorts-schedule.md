# 04. 과정 · 기수 · 캘린더

> 출처: 콘텐츠 기획서 5.2~5.3, 6.2, 6.6. 데이터: 01번 `courses`, `cohorts`, `schedules`.

## 범위

- 1차: 과정·기수 CRUD, 모집 옵션, 모집 기간에 따른 신청 가능 여부, **과정별 상세 페이지 템플릿 + 기수 데이터 바인딩(수업 시간, 강사진)**, 캘린더 일정 CRUD(반복 포함), 사용자 화면의 과정 목록·기수 상세
- 2차 이후: 템플릿의 고정 콘텐츠를 관리자가 편집(미확정)

## 과정별 템플릿 (MUST)

- 템플릿 컴포넌트: `apps/web/src/components/pages/course-templates/{fe,be,ai}-template.tsx`. 레지스트리 `templates: Record<TemplateKey, Component>`로 `course.templateKey`에 맞는 템플릿을 고른다. 템플릿은 web에만 둔다. admin(ADM-05)의 "상세 페이지 미리보기"는 **저장된 기수의 web 상세 페이지를 새 탭으로 여는 링크**다(`APP_BASE_URL` + `/courses/<slug>/<cohortNo>`). 저장 전 입력값 미리보기는 없다(2026-12-14 PM 결정).
- 템플릿 props(바인딩 데이터): `{ cohortName, recruitState, recruitStartAt, recruitEndAt, startDate, endDate, classTime, capacity, instructors[], applyHref, interviews[] }`.
- 고정 콘텐츠(과정 소개, 커리큘럼, FAQ)는 템플릿 안에 둔다. 문구는 `docs/planning/course-template-texts.md` 원문을 바꾸지 않고 각 템플릿 파일 안 상수로 옮긴다(2026-12-14). 테마 색상은 템플릿별 토큰(값은 디자이너가 Figma에서 정함, 2026-12-14 PM 결정).
- 섹션 순서: Hero → 과정 소개 → 커리큘럼 → **강사진** → 교육 정보 요약 → 수강생 후기 → FAQ → 하단 신청 안내. 상단 고정 신청 버튼(모집 기간 밖이면 비활성).
- 강사 이미지: `alt="강사 {name} 소개"`, PC 2~3열·모바일 1열, 클릭 시 확대.
- 주소: `/courses/[slug]/[cohortNo]`. `/courses/[slug]`는 모집 중 기수(없으면 최근 기수)로 리다이렉트. `isVisible=false` 과정은 목록·상세 모두 404.

## 규칙

- 정규반·야간반처럼 일정이 다른 반은 **별도 기수**.
- **과정 주소 (MUST)**: `slug`는 관리자가 과정 생성 때 입력한다(Zod `z.string().regex(/^[a-z0-9-]+$/)`, 중복 409, PATCH로 변경 가능). `templateKey`는 admin 폼의 고정 선택 상자(FE / BE / AI, 폼 컴포넌트 안의 상수)로 고르고, 서버는 스키마 enum으로만 검증한다(별도 템플릿 목록 API 없음). web은 `app/courses/[slug]/[cohortNo]/page.tsx` 하나의 동적 라우트에서 slug로 과정을 찾아 `templates[course.templateKey]`를 렌더링한다. 없는 slug는 404.
- **slug 변경**: 기수 문서에는 slug를 복사해 두지 않는다(URL은 요청 시 `course.slug + cohort.number`로 조합). 그래서 slug PATCH 한 번으로 모든 기수 주소가 바뀌고, 이전 slug를 정리할 DB 기록도 없다. 리다이렉트는 만들지 않는다(예전 주소는 404). admin은 변경 저장 전 경고 확인창을 띄운다.
- 기수 폼 수업 시간: `classTime.days`(1개 이상) + `start`~`end`('HH:mm'). Zod `.refine(v => v.end > v.start)`, 메시지 "종료 시간은 시작 시간보다 늦어야 합니다".
- 과정 삭제: 기수가 있으면 409 "기수가 있는 과정은 삭제할 수 없습니다. 비공개로 전환할 수 있습니다". 대신 `isVisible=false`(비공개).
- 강사진: 기수 생성·수정에서 이름 + 이미지(jpg·png·webp, 긴 변 1920px·짧은 변 1080px 이하, 10MB 이하, 12번), 여러 명, 순서 변경. 강사를 빼거나 이미지를 바꾸면 이전 R2 파일 삭제.
- 모집 표시 계산(서버 시각 `now`):
  - `now < recruitStartAt` → 예정 (`UPCOMING`)
  - `recruitStartAt ≤ now ≤ recruitEndAt` → 모집 중 (`OPEN`)
  - 그 외 → 마감 (`CLOSED`)
  - 순수 함수 `getRecruitState(cohort, now)`로 만들고 테스트.
- 모집 옵션(`options.portfolio`, `options.essay`): 각각 OFF / OPTIONAL / REQUIRED.
- 첫 신청이 들어오면 `optionsLockedAt` 설정. 이후 옵션 변경 API는 409 `CONFLICT` (화면에서 잠금 표시).
- 일정 `type=CLASS`만 QR 출결 판정 대상. `canceledAt`(휴강)이 있으면 그날은 "수업 없음"으로 판정.
- 기수를 만들 때 기수 출결 QR(`cohort_qr`)도 함께 만든다(08번).
- **수업 일정 자동 생성 (MUST)**: 기수를 만들 때 교육 기간 × 수업 요일(`classTime.days`)로 날짜마다 `type=CLASS`, `source=AUTO` 일정(`classTime.start~end`)을 만들고 `recurrenceId`로 묶는다. 공휴일·휴강은 캘린더에서 개별 일정을 휴강(`canceledAt`) 처리한다. 교육 기간·수업 요일·시간을 바꾸면 **오늘(KST) 이후**의 `source=AUTO` 일정만 지우고 다시 만든다(지난 일정, 직접 만든 `MANUAL` 일정, 출결 기록은 유지). 휴강(`canceledAt`) 처리한 `AUTO` 일정도 다시 만들면 휴강이 풀리므로, 다시 만들기 전에 확인창으로 알린다.
- 반복 규칙은 "매주 요일 선택"만 둔다.
- 반복 일정은 생성 시 개별 문서로 펼쳐 저장하고 `recurrenceId`로 묶는다. 수정·삭제는 "이 일정만 / 이후 모두" 선택.

### 기수 상태 (2026-12-13 확정)

- 기수 `status`(`RECRUITING`·`IN_PROGRESS`·`ENDED`)는 **관리자가 기수 수정에서 바꾼다**. 날짜로 자동 전환하지 않는다.
- "진행 중 기수"(08번 출결 기수 선택, 15번 대시보드)는 `status = IN_PROGRESS`인 기수다.
- 모집 상태(`recruitState`)는 `status`와 별개로 모집 기간과 서버 시각으로 계산한다.
- 정원(`capacity`)은 표시용이다. 승인 수를 막지 않는다(관리자가 판단).

## API

### web (공개)

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| GET | `/api/courses` | 노출 과정 목록 + 각 과정의 대표 기수와 모집 표시 |
| GET | `/api/courses/[slug]` | 과정 정보 + 기수 목록(리다이렉트 대상 판단용) |
| GET | `/api/courses/[slug]/cohorts/[cohortNo]` | 기수 상세 템플릿 데이터(바인딩 props) |

- 템플릿 props의 `interviews[]`는 게시된 인터뷰(09번) 최신 3개다(과정과 연결하지 않는다). 카드에는 09번 기수 뱃지(`cohortBadge`)가 그대로 보인다(2026-12-15).

### admin

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET/POST | `/api/courses` | admin+ | 목록, 생성 `{ name, slug, templateKey }` |
| PATCH/DELETE | `/api/courses/[id]` | admin+ | PATCH로 `name`, `slug`, `templateKey`, `isVisible` 변경. DELETE는 기수가 있으면 409 |
| GET/POST | `/api/cohorts` | admin+ | `?courseId=`. manager는 쓰지 않음(출결 화면과 캘린더 ADM-06의 기수 필터는 08번 `GET /api/attendances/options`가 이름만 제공, 2026-12-14) |
| GET | `/api/cohorts/[id]` | admin+ | 기수 상세(수정 폼) |
| PATCH | `/api/cohorts/[id]` | admin+ | 잠긴 뒤 옵션 변경 시 409 |
| GET | `/api/schedules` | 전체 관리자 | `?cohortId=&from=&to=` |
| POST | `/api/schedules` | admin+ | `CreateScheduleRequest`(아래 API 스키마). `source`는 요청으로 받지 않고 서버가 `MANUAL`로 저장 |
| PATCH/DELETE | `/api/schedules/[id]` | admin+ | `?scope=one|following` |

"admin+" = super_admin, admin. 일정 생성의 `startAt`, `endAt`은 관리자가 입력하는 값이라 시간 필드 금지 규칙의 예외(KST 입력 → UTC 저장).

## API 스키마 (확정 2026-12-11)

00번 "스키마 표기법". web·admin이 모두 쓰는 enum, `RecruitState`, `ClassTime`은 `@repo/db/schemas/courses/`, 나머지는 각 앱 `src/lib/schema/courses/`·`cohorts/`·`schedules/`.

### 공통 타입

```ts
type TemplateKey = 'fe' | 'be' | 'ai'
type RecruitState = 'UPCOMING' | 'OPEN' | 'CLOSED'   // getRecruitState(cohort, now)
type RecruitOption = 'OFF' | 'OPTIONAL' | 'REQUIRED'
type CohortStatus = 'RECRUITING' | 'IN_PROGRESS' | 'ENDED'
type ClassTime = { days: Weekday[]; start: HHmm; end: HHmm }  // days 1~7개, 중복 없음, 요일 순 정렬. end > start
type ScheduleType = 'CLASS' | 'SPECIAL' | 'PROJECT' | 'HOLIDAY'
```

### web (공개)

```ts
type CohortSummary = {
  number: number
  name: string              // cohorts.name, 예: "FE 16기"
  recruitState: RecruitState
  recruitStartAt: IsoDateTime
  recruitEndAt: IsoDateTime
  startDate: IsoDate
  endDate: IsoDate
}

type CourseCard = {
  id: Id                    // 문의 폼의 관련 과정 선택(11번)에 쓴다
  slug: string
  code: string
  name: string
  summary: string
  featuredCohort: CohortSummary | null  // 모집 중 > 모집 예정(모집 시작이 가장 이른) > 가장 최근 시작. 기수가 없으면 null
}

type CourseDetail = {
  slug: string
  code: string
  name: string
  summary: string
  cohorts: CohortSummary[]  // 개강일 내림차순
  redirectCohortNo: number | null  // /courses/[slug]가 보낼 기수 = featuredCohort의 number
}

type CohortPage = {         // 템플릿 props
  course: { slug: string; code: string; name: string; templateKey: TemplateKey }
  cohortId: Id
  cohortName: string
  number: number
  recruitState: RecruitState
  recruitStartAt: IsoDateTime
  recruitEndAt: IsoDateTime
  startDate: IsoDate
  endDate: IsoDate
  classTime: ClassTime
  capacity: number
  instructors: { name: string; imageUrl: PublicUrl }[]   // order 순
  applyHref: string         // '/apply/<cohortId>'
  interviews: CmsPostCard[] // 09번 타입, 게시된 인터뷰 최신 3개
}
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `GET /api/courses` | | `CourseCard[]` (`order` 오름차순, 비공개 제외) | |
| `GET /api/courses/[slug]` | | `CourseDetail` | 404 (없음·비공개) |
| `GET /api/courses/[slug]/cohorts/[cohortNo]` | | `CohortPage` | 404 |

### admin

```ts
type AdminCourse = {
  id: Id
  code: string
  name: string
  slug: string
  templateKey: TemplateKey
  summary: string
  order: number
  isVisible: boolean
  cohortCount: number
  createdAt: IsoDateTime
}
type CreateCourseRequest = {
  code: string              // /^[A-Z]{2,10}$/, 예: FE
  name: string              // trim 1~50자
  slug: string              // /^[a-z0-9-]+$/, 2~50자
  templateKey: TemplateKey
  summary: string           // trim 0~200자
}                           // 새 과정은 isVisible=false(비공개), order는 맨 뒤
type UpdateCourseRequest = Partial<CreateCourseRequest> & { isVisible?: boolean; order?: number }

type AdminCohortListItem = {
  id: Id
  courseId: Id
  courseName: string
  number: number
  name: string
  status: CohortStatus
  recruitState: RecruitState
  recruitStartAt: IsoDateTime
  recruitEndAt: IsoDateTime
  startDate: IsoDate
  endDate: IsoDate
  capacity: number
  studentCount: number      // DROPPED 제외
  applicationCount: number
}
type AdminCohortDetail = AdminCohortListItem & {
  classTime: ClassTime
  instructors: { name: string; imageKey: StorageKey; imageUrl: PublicUrl }[]  // order 순
  options: { portfolio: RecruitOption; essay: RecruitOption }
  optionsLockedAt: IsoDateTime | null
  publicPath: string        // '/courses/<slug>/<number>'
}
type CohortRequest = {
  courseId: Id              // 생성 때만. PATCH에서는 무시하지 않고 400(바꿀 수 없음)
  number: number            // 1 이상 정수, 과정 안에서 unique
  name: string              // trim 1~30자
  capacity: number          // 1~999 정수
  recruitStartAt: IsoDateTime   // 관리자 입력(KST → UTC)
  recruitEndAt: IsoDateTime     // > recruitStartAt
  startDate: IsoDate
  endDate: IsoDate          // >= startDate
  status: CohortStatus
  classTime: ClassTime
  instructors: { name: string; imageKey: StorageKey }[]  // 0~10명, 이름 trim 1~20자, 배열 순서 = order
  options: { portfolio: RecruitOption; essay: RecruitOption }
}
type UpdateCohortRequest = Omit<CohortRequest, 'courseId'>  // 전체 교체

type Schedule = {
  id: Id
  cohortId: Id | null       // null = 공통 일정
  cohortName: string | null
  type: ScheduleType
  title: string
  startAt: IsoDateTime
  endAt: IsoDateTime
  recurrenceId: Id | null
  source: 'AUTO' | 'MANUAL'
  canceledAt: IsoDateTime | null
}
type ScheduleListQuery = {
  cohortId?: Id             // 생략하면 모든 기수 + 공통 일정
  from: IsoDate
  to: IsoDate               // from 이상, 최대 62일 범위
}
type CreateScheduleRequest = {
  cohortId: Id | null
  type: ScheduleType
  title: string             // trim 1~50자
  startAt: IsoDateTime
  endAt: IsoDateTime        // > startAt, 같은 KST 날짜
  repeat?: { weekdays: Weekday[]; until: IsoDate }  // weekdays 1~7개, until은 시작일 이후 1년 이내
}
type UpdateScheduleRequest = {
  type?: ScheduleType
  title?: string            // trim 1~50자 (생성과 같음)
  startAt?: IsoDateTime     // scope=following이면 시각(HH:mm)만 각 일정에 적용
  endAt?: IsoDateTime
  canceled?: boolean        // true = 휴강, false = 휴강 취소
}
type ScheduleScopeQuery = { scope?: 'one' | 'following' }  // 기본 one
```

| 엔드포인트 | 권한 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- | --- |
| `GET /api/courses` | admin+ | | `AdminCourse[]` (`order` 순) | |
| `POST /api/courses` | admin+ | `CreateCourseRequest` | 201 `AdminCourse` | 409 `SLUG_TAKEN` "이미 사용 중인 주소입니다." / `CODE_TAKEN` "이미 사용 중인 과정 코드입니다." |
| `PATCH /api/courses/[id]` | admin+ | `UpdateCourseRequest` | `AdminCourse` | 404, 409(위와 같음) |
| `DELETE /api/courses/[id]` | admin+ | | `Ok` | 409 `COURSE_HAS_COHORTS` "기수가 있는 과정은 삭제할 수 없습니다. 비공개로 전환할 수 있습니다" |
| `GET /api/cohorts` | admin+ | `{ courseId?: Id }` | `AdminCohortListItem[]` (개강일 내림차순) | |
| `GET /api/cohorts/[id]` | admin+ | | `AdminCohortDetail` | 404 |
| `POST /api/cohorts` | admin+ | `CohortRequest` | 201 `AdminCohortDetail` | 409 `COHORT_NUMBER_TAKEN` "이미 있는 기수 번호입니다." |
| `PATCH /api/cohorts/[id]` | admin+ | `UpdateCohortRequest` | `AdminCohortDetail` | 404, 409 `OPTIONS_LOCKED` "신청이 들어온 뒤에는 모집 옵션을 바꿀 수 없습니다.", 409 `COHORT_NUMBER_TAKEN` |
| `GET /api/schedules` | 전체 관리자 | `ScheduleListQuery` | `Schedule[]` (startAt 순) | 400 |
| `POST /api/schedules` | admin+ | `CreateScheduleRequest` | 201 `{ createdCount: number; recurrenceId: Id \| null }` | 400 |
| `PATCH /api/schedules/[id]` | admin+ | `UpdateScheduleRequest` + `ScheduleScopeQuery` | `{ updatedCount: number }` | 404 |
| `DELETE /api/schedules/[id]` | admin+ | `ScheduleScopeQuery` | `{ deletedCount: number }` | 404, 409 `SCHEDULE_HAS_ATTENDANCE` "출결 기록이 있는 일정은 삭제할 수 없습니다. 휴강으로 처리해 주세요." |

- 기수 PATCH에서 교육 기간·수업 요일·시간이 바뀌면 서버가 `AUTO` 일정을 다시 만든다(위 규칙). 화면은 이 값들을 바꿔 저장할 때 항상 확인창("오늘 이후의 자동 수업 일정을 다시 만듭니다. 휴강 처리한 자동 일정은 휴강이 풀립니다")을 띄운다.

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: web(공개 `/api/courses/...`), admin(`/api/courses`, `/api/cohorts`, `/api/schedules`).
- 모집 상태(`recruitState`)처럼 서버가 계산해 주는 값은 응답 필드를 그대로 그린다. FE에서 다시 계산하지 않는다(MSW 핸들러도 응답 필드로 고정 값을 준다).

## 완료 기준

- [ ] 모집 기간 밖이면 상세 페이지 신청 버튼 비활성, 신청 API도 409.
- [ ] 기수를 저장하면 과정 템플릿에 기수 이름·기간·수업 시간·정원·강사진이 바인딩된 상세 페이지가 `/courses/fe/16` 같은 주소로 바로 보인다.
- [ ] 기수가 있는 과정 삭제 → 409, 비공개 처리하면 사용자 화면에서 404.
- [ ] 관리자가 입력한 slug(예: `frontend`)로 `/courses/frontend/1`이 열리고, 같은 slug 재사용은 409, 형식 위반과 enum 밖 `templateKey`는 400.
- [ ] slug를 `fe` → `frontend`로 바꾸면 `/courses/frontend/16`이 열리고 `/courses/fe/16`은 404. 기수 문서는 바뀌지 않는다.
- [ ] 첫 신청 후 모집 옵션 변경 시도는 409.
- [ ] manager는 캘린더 조회(GET)만 되고, 일정 등록·수정·삭제는 403.
- [ ] KST 09:00으로 입력한 수업이 DB에 00:00Z로 저장되고 화면에 09:00으로 보인다.

## TBD

없음(2026-12-11 확정). 템플릿 고정 콘텐츠 문구는 `course-template-texts.md` 원문, 테마 색상은 Figma 디자인을 따르고, 코드에서는 각 템플릿 파일 안 상수로 둔다(2026-12-14).
