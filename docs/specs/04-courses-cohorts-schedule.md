# 04. 과정 · 기수 · 캘린더

> 출처: 콘텐츠 기획서 5.2~5.3, 6.2, 6.6. 데이터: 01번 `courses`, `cohorts`, `schedules`.

## 범위

- 1차: 과정·기수 CRUD, 모집 옵션, 모집 기간에 따른 신청 가능 여부, **과정별 상세 페이지 템플릿 + 기수 데이터 바인딩(수업 시간, 강사진)**, 캘린더 일정 CRUD(반복 포함), 사용자 화면의 과정 목록·기수 상세
- 2차 이후: 템플릿의 고정 콘텐츠를 관리자가 편집(미확정)

## 과정별 템플릿 (MUST)

- 템플릿 컴포넌트: `apps/web/src/components/pages/course-templates/{fe,be,ai}-template.tsx`. 레지스트리 `templates: Record<TemplateKey, Component>`로 `course.templateKey`에 맞는 템플릿을 고른다. admin 미리보기도 같은 컴포넌트를 써야 하므로 템플릿은 `packages/ui`에 두는 것을 검토한다.
- 템플릿 props(바인딩 데이터): `{ cohortName, recruitState, recruitStartAt, recruitEndAt, startDate, endDate, classTime, capacity, instructors[], applyHref, interviews[] }`.
- 고정 콘텐츠(과정 소개, 커리큘럼, FAQ)는 템플릿 안에 둔다. 테마 색상은 템플릿별 토큰(디자인 단계에서 값 결정).
- 섹션 순서: Hero → 과정 소개 → 커리큘럼 → **강사진** → 교육 정보 요약 → 수강생 후기 → FAQ → 하단 신청 안내. 상단 고정 신청 버튼(모집 기간 밖이면 비활성).
- 강사 이미지: `alt="강사 {name} 소개"`, PC 2~3열·모바일 1열, 클릭 시 확대.
- 주소: `/courses/[slug]/[cohortNo]`. `/courses/[slug]`는 모집 중 기수(없으면 최근 기수)로 리다이렉트. `isVisible=false` 과정은 목록·상세 모두 404.

## 규칙

- 정규반·야간반처럼 일정이 다른 반은 **별도 기수**.
- **과정 주소 (MUST)**: `slug`는 관리자가 과정 생성 때 입력한다(Zod `z.string().regex(/^[a-z0-9-]+$/)`, 중복 409, PATCH로 변경 가능). `templateKey`는 admin 폼의 고정 선택 상자(FE / BE / AI, 폼 컴포넌트 안의 상수)로 고르고, 서버는 스키마 enum으로만 검증한다(별도 템플릿 목록 API 없음). web은 `app/courses/[slug]/[cohortNo]/page.tsx` 하나의 동적 라우트에서 slug로 과정을 찾아 `templates[course.templateKey]`를 렌더링한다. 없는 slug는 404.
- **slug 변경**: 기수 문서에는 slug를 복사해 두지 않는다(URL은 요청 시 `course.slug + cohort.number`로 조합). 그래서 slug PATCH 한 번으로 모든 기수 주소가 바뀌고, 이전 slug를 정리할 DB 기록도 없다. 리다이렉트는 만들지 않는다(예전 주소는 404). admin은 변경 저장 전 경고 확인창을 띄운다.
- 기수 폼 수업 시간: `classTime.days`(1개 이상) + `start`~`end`('HH:mm'). Zod `.refine(v => v.end > v.start)`, 메시지 "종료 시간은 시작 시간보다 늦어야 합니다".
- 과정 삭제: 기수가 있으면 409 "기수가 있는 과정은 삭제할 수 없습니다. 비공개로 전환할 수 있습니다". 대신 `isVisible=false`(비공개).
- 강사진: 기수 생성·수정에서 이름 + 이미지(jpg·png·webp, FHD 이하, 10MB 이하), 여러 명, 순서 변경. 강사를 빼거나 이미지를 바꾸면 이전 R2 파일 삭제.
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

## API

### web (공개)

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| GET | `/api/courses` | 노출 과정 목록 + 각 과정의 대표 기수와 모집 표시 |
| GET | `/api/courses/[slug]` | 과정 정보 + 기수 목록(리다이렉트 대상 판단용) |
| GET | `/api/courses/[slug]/cohorts/[cohortNo]` | 기수 상세 템플릿 데이터(바인딩 props) |

### admin

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET/POST | `/api/courses` | admin+ | 목록, 생성 `{ name, slug, templateKey }` |
| PATCH/DELETE | `/api/courses/[id]` | admin+ | PATCH로 `name`, `slug`, `templateKey`, `isVisible` 변경. DELETE는 기수가 있으면 409 |
| GET/POST | `/api/cohorts` | admin+ | `?courseId=`. manager는 쓰지 않음(출결 화면의 기수 선택 목록은 08번 출결 API가 이름만 제공) |
| PATCH | `/api/cohorts/[id]` | admin+ | 잠긴 뒤 옵션 변경 시 409 |
| GET | `/api/schedules` | 전체 관리자 | `?cohortId=&from=&to=` |
| POST | `/api/schedules` | admin+ | `{ cohortId?, type, title, startAt, endAt, repeat? }`. `repeat`: `{ weekdays: number[] (0=일~6=토), until: Date }`. `source`는 요청으로 받지 않고 서버가 `MANUAL`로 저장 |
| PATCH/DELETE | `/api/schedules/[id]` | admin+ | `?scope=one|following` |

"admin+" = super_admin, admin. 일정 생성의 `startAt`, `endAt`은 관리자가 입력하는 값이라 시간 필드 금지 규칙의 예외(KST 입력 → UTC 저장).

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

없음(2026-12-11 확정). 템플릿 고정 콘텐츠 문구와 테마 색상은 Figma 디자인을 따르고, 코드에서는 각 템플릿 파일 안 상수로 둔다.
