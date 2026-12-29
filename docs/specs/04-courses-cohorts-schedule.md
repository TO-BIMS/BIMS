# 04. 과정 · 기수 · 캘린더

> 출처: 콘텐츠 기획서 5.2~5.3, 6.2, 6.6. 데이터: 01번 `courses`, `cohorts`, `schedules`. 기수 상세 화면(ADM-22)은 19번.

## 범위

- 1차: 과정·기수 CRUD, 모집 옵션, 모집 기간에 따른 신청 가능 여부, **과정별 상세 페이지 템플릿 + 기수 데이터 바인딩(수업 시간, 강사진)**, 캘린더 일정 CRUD(반복 포함), 사용자 화면의 과정 목록·기수 상세
- 2차 이후: 템플릿의 고정 콘텐츠를 관리자가 편집(미확정)

## 과정별 템플릿 (MUST)

- 템플릿 컴포넌트: `apps/web/src/components/pages/course-templates/{fe,be,ai}-template.tsx`. 레지스트리 `templates: Record<TemplateKey, Component>`로 `course.templateKey`에 맞는 템플릿을 고른다. 템플릿은 web에만 둔다. admin(ADM-05)의 "상세 페이지 미리보기"는 **저장된 기수의 web 상세 페이지를 새 탭으로 여는 링크**다(`APP_BASE_URL` + `/courses/<slug>/<cohortNo>`). 저장 전 입력값 미리보기는 없다(2026-12-14 PM 결정).
- 템플릿 props(바인딩 데이터): `{ cohortName, recruitState, recruitStartAt, recruitEndAt, startDate, endDate, classTime, capacity, instructors[], applyHref, interviews[] }`.
- 고정 콘텐츠(Hero 제목·설명, 과정 특징, 커리큘럼, 팀 프로젝트, FAQ)는 템플릿 안에 둔다. 문구는 `docs/planning/course-template-texts.md` 원문을 바꾸지 않고 각 템플릿 파일 안 상수로 옮긴다(2026-12-14). 테마 색상은 템플릿별 토큰(값은 디자이너가 Figma에서 정함, 2026-12-14 PM 결정).
- 섹션 순서: Hero → 교육 정보 요약 → 과정 특징 → 커리큘럼 → 팀 프로젝트 → **강사진** → 수강생 후기 → FAQ → 하단 신청 안내(2026-12-21 PM 결정, PM Draft 시안 기준).
- **화면 위 고정 영역 (2026-12-21 PM 결정, 기수 선택 줄은 2026-12-23 PM 결정으로 고정하지 않음, #373)**: 아래 표대로 `sticky`로 고정한다. 데모 안내 배너와 헤더의 고정은 공통 레이아웃(`apps/web/src/app/layout.tsx`)에서 하므로 web의 모든 화면에 적용된다.

  | 영역 | md(800px) 이상 | md 미만 |
  | --- | --- | --- |
  | 데모 안내 배너 | 고정 | 고정 |
  | 헤더 | 고정 | 고정 |
  | 기수 선택 줄(이 페이지에만 있음) | 고정하지 않음. 헤더 바로 아래 | 숨김(`hidden md:block`) |
  | 기수 선택 줄의 "신청하기" 버튼(모집 기간 밖이면 비활성) | 있음. 줄과 함께 스크롤됨 | 없음. Hero와 하단 신청 안내의 버튼만 |

  - 기수 선택 줄의 목록은 `GET /api/courses/[slug]`의 `cohorts`(개강일 내림차순)이고, 고르면 `/courses/<slug>/<number>`로 이동한다.
  - 고정 영역이 가리지 않도록 메인의 `/#courses` 이동 위치에 고정 높이만큼 `scroll-margin-top`을 준다. 모바일 메뉴를 펼쳤을 때 화면보다 길면 메뉴 안에서 스크롤한다.
- **Hero 글자 크기 (2026-12-23 PM 결정, #373)**: 제목·설명은 메인 배너(09번 "공통")와 같은 크기를 쓴다.
- **Hero 배경 이미지 (2026-12-21 PM 결정)**: `apps/web/public/assets/template/`에 템플릿마다 PC용·모바일용 한 장씩 둔다. 템플릿 고정 이미지라 R2와 DB를 쓰지 않는다. 코드 주소는 `/assets/template/template-bg-fe.webp`처럼 쓴다.

  | 템플릿 | md(800px) 이상 | md 미만 | 바탕색 |
  | --- | --- | --- | --- |
  | FE | `template-bg-fe.webp` | `template-bg-mo-fe.webp` | `bg-badge-fe-strong` |
  | BE | `template-bg-be.webp` | `template-bg-mo-be.webp` | `bg-badge-be-strong` |
  | AI | `template-bg-ai.webp` | `template-bg-mo-ai.webp` | `bg-badge-ai-strong` |

  - 원본은 PC 2880×1120, 모바일 750×1200이다. PC는 1440×560으로 가운데에 두고 Hero 최소 높이는 560이다. 모바일은 312.5×500으로 화면 오른쪽 끝에서 50px, 위로 8px 올려 두고 Hero 최소 높이는 500이다(2026-12-21 PM 결정, #296). 이미지 바탕색은 위 토큰 색과 같으므로, 화면이 이미지보다 넓으면 이미지를 늘리거나 자르지 않고 Hero에 바탕색을 칠해 잇는다.
  - 이미지에 큰 "FE"·"BE"·"AI" 글자와 그림이 들어 있다. 같은 글자를 코드로 또 넣지 않는다. 장식이라 스크린리더가 읽지 않게 한다.
- **Hero 배치 (2026-12-21 PM 결정, #296)**: 뱃지·제목·설명은 위쪽, 날짜 3개(모집 기간·교육 기간·정원)와 버튼은 아래쪽에 붙인다(PC·모바일 같음). 날짜는 왼쪽부터 한 줄로 놓고 간격은 PC 32, 모바일 20이다. 모바일에서만 기간의 "~" 뒤에서 줄을 바꾼다.
- **모집 상태 뱃지 색 (2026-12-21 PM 결정)**: "모집 예정"은 시안대로 기수 상세에서 보라색(`brand`), 메인 카드에서 회색(`neutral`)이다. "모집 중"은 두 화면 모두 보라색 계열, "모집 마감"은 회색이다.
- **강사 이미지 (2026-12-21 PM 결정)**: 강사의 사진·이름·경력이 모두 들어 있는 통이미지 한 장이다. 이름과 경력을 화면에 글자로 또 쓰지 않는다. `alt="{name} 강사님의 프로필 이미지"`. 눌러서 크게 보는 기능은 만들지 않는다. 크게 보려면 브라우저의 화면 확대를 쓰므로 viewport에 `maximumScale`·`userScalable: false`를 넣지 않는다(2026-12-21 PM 결정). 강사가 없으면 강사진 구역을 그리지 않는다.

  | 강사 수 | 이미지 비율 | 배치 |
  | --- | --- | --- |
  | 1명 | 16:9 (권장 1920×1080) | 본문 너비 전체 한 장 |
  | 2명 이상 | 3:4 (권장 1080×1440) | PC는 너비 384 카드를 한 줄에 최대 3장, 모바일은 1열 |

- 팀 프로젝트 예시 이미지 4장은 세 템플릿이 함께 쓰는 고정 이미지다: `apps/web/public/assets/template/template-project-1.webp` ~ `template-project-4.webp`(2026-12-21).
- 수강생 후기: `interviews[]`의 제목, 소개 글(`excerpt`), 기수 뱃지를 시안의 말풍선 카드로 보이고, 누르면 `/interviews/<id>`로 간다. 시안의 작성자 이름·이력 줄은 API에 값이 없어 그리지 않는다. "전체 보기"는 `/interviews`(2026-12-21).
- 주소: `/courses/[slug]/[cohortNo]`. `/courses/[slug]`는 대표 기수(모집 중 > 모집 예정 > 최근 기수)로 리다이렉트. `isVisible=false` 과정은 목록·상세 모두 404.

## 규칙

- 정규반·야간반처럼 일정이 다른 반은 **별도 기수**.
- **과정 주소 (MUST)**: `slug`는 관리자가 과정 생성 때 입력한다(Zod `z.string().regex(/^[a-z0-9-]+$/)`, 중복 409, PATCH로 변경 가능). `templateKey`는 admin 폼의 고정 선택 상자(FE / BE / AI, 폼 컴포넌트 안의 상수)로 고르고, 서버는 스키마 enum으로만 검증한다(별도 템플릿 목록 API 없음). web은 `app/courses/[slug]/[cohort-no]/page.tsx`(폴더 이름은 kebab-case, 2026-12-21) 하나의 동적 라우트에서 slug로 과정을 찾아 `templates[course.templateKey]`를 렌더링한다. 없는 slug는 404.
- **slug 변경**: 기수 문서에는 slug를 복사해 두지 않는다(URL은 요청 시 `course.slug + cohort.number`로 조합). 그래서 slug PATCH 한 번으로 모든 기수 주소가 바뀌고, 이전 slug를 정리할 DB 기록도 없다. 리다이렉트는 만들지 않는다(예전 주소는 404). admin은 변경 저장 전 경고 확인창을 띄운다.
- 기수 폼 수업 시간: `classTime.days`(1개 이상) + `start`~`end`('HH:mm'). Zod `.refine(v => v.end > v.start)`, 메시지 "종료 시간은 시작 시간보다 늦어야 합니다".
- 과정 삭제: 기수가 있으면 409 "기수가 있는 과정은 삭제할 수 없습니다. 비공개로 전환할 수 있습니다". 대신 `isVisible=false`(비공개).
  - 화면(2026-12-24 PM 결정, 2026-12-20 결정을 바꿈): 목록에는 삭제 버튼을 두지 않는다. 목록의 관리 칸은 [수정]만 둔다. 공개 상태(`PATCH isVisible`)는 수정 페이지에서 바꾼다(2026-12-27 PM 결정). [과정 삭제]는 수정 페이지 안에 두고 `AdminCourse.cohortCount === 0`일 때만 누를 수 있다. 기수가 있으면 비활성이고 옆에 "기수가 있는 과정은 삭제할 수 없습니다. 비공개로 전환할 수 있습니다."(시안 문구를 습니다 말투로 바꿈, 2026-12-27 PM 결정)를 보여 준다. 409는 다른 관리자가 그사이 기수를 만든 경우의 대비로 남긴다.
- **담당자 (2026-12-15 PM 결정)**: 기수마다 담당 클래스 매니저(`classManagerIds`, manager 계정)와 담당 관리자(`adminIds`, admin 계정)를 각각 0~10명 고른다(아래 `CohortRequest`, 2026-12-20 PM 확인). 이름은 저장하지 않고 조회할 때 계정에서 가져온다. 선택 목록은 `GET /api/admin-users/options`. 저장할 때 활성 계정과 역할을 확인하되, 이미 저장돼 있던 담당자는 나중에 비활성화되거나 역할이 바뀌었어도 통과시킨다(기수 수정이 막히지 않게). 담당자로 지정되어도 권한은 달라지지 않는다. 사용자 화면에는 내보내지 않는다.
- 강사진: 기수 생성·수정에서 이름 + 이미지(jpg·png·webp, 긴 변 1920px·짧은 변 1080px 이하, 10MB 이하, 12번), 여러 명, 순서 변경(드래그 앤 드롭, 키보드로도 가능. 09번 배너와 같은 방식, 2026-12-22 PM 결정). **비율은 강사가 1명이면 16:9, 2명 이상이면 3:4**(2026-12-21 PM 결정, 판정과 오류는 12번). 1명에서 여러 명으로, 또는 여러 명에서 1명으로 바꾸면 남아 있는 강사의 이미지도 새 비율로 다시 올려야 저장된다. 강사를 빼거나 이미지를 바꾸면 이전 R2 파일 삭제.
- 모집 표시 계산(서버 시각 `now`):
  - `now < recruitStartAt` → 예정 (`UPCOMING`)
  - `recruitStartAt ≤ now ≤ recruitEndAt` → 모집 중 (`OPEN`)
  - 그 외 → 마감 (`CLOSED`)
  - web 배지 문구: `UPCOMING` "모집 예정", `OPEN` "모집 중", `CLOSED` "모집 마감" (2026-12-20 PM 결정)
  - 순수 함수 `getRecruitState(cohort, now)`로 만들고 테스트.
- 모집 옵션(`options.portfolio`, `options.essay`): 각각 OFF / OPTIONAL / REQUIRED.
- 첫 신청이 들어오면 `optionsLockedAt` 설정. 이후 옵션 변경 API는 409 `OPTIONS_LOCKED` (아래 API 표, 화면에서 잠금 표시, 2026-12-17).
- 일정 `type=CLASS`만 QR 출결 판정 대상. `canceledAt`(휴강)이 있으면 그날은 "수업 없음"으로 판정.
- **일정 유형**: `CLASS` 수업 / `SPECIAL` 행사(특강, 설명회, 오프라인 행사, 수료식 등) / `PROJECT` 프로젝트(킥오프, 중간 발표 등) / `HOLIDAY` 휴무(운영상 쉬는 날, 공휴일) / `LEAVE` 관리자 연차·병가(2026-12-15 추가).
  - `CLASS`는 기수가 꼭 있어야 한다. `LEAVE`는 대상 관리자(`adminUserId`)가 꼭 있어야 하고 기수는 없다. 다른 유형은 `adminUserId`를 받지 않는다. 연차와 병가는 유형 하나로만 두고 사유를 적지 않도록 안내한다.
  - **`LEAVE`는 제목이 없다 (2026-12-21 PM 결정).** 대상 관리자만 필수이고 제목은 입력받지도 저장하지도 않는다. 조회할 때 서버가 `title`에 관리자 이름을 넣으므로, 캘린더와 대시보드에는 "연차·병가" 뱃지와 이름이 보인다. 다른 유형은 제목이 필수다.
  - `HOLIDAY`는 **표시만** 한다. 공휴일이 아닌 날에 수업을 쉬려면 기수 캘린더에서 그날 수업을 휴강(`canceledAt`) 처리한다. 공휴일 수업은 자동으로 휴강이 된다(아래 "공휴일").
  - 수업과 반복 일정은 시작과 종료가 같은 KST 날짜여야 한다. 그 밖의 일정은 여러 날에 걸칠 수 있다(최대 366일).
- **캘린더 두 가지 (MUST, 2026-12-15 PM 결정)**: 매일 반복되는 수업이 전체 캘린더를 채우지 않게 나눈다. 둘 다 **월 단위로만** 보여 준다(주 보기 없음).

  | | 주요 일정 (캘린더 메뉴 ADM-06 기본 화면) | 기수 캘린더 (ADM-22 탭, ADM-06에서 기수 선택) |
  | --- | --- | --- |
  | 조회 | `cohortId` 없이 | `cohortId` 지정 |
  | 보이는 일정 | `CLASS`가 아닌 모든 일정 + **직접 휴강 처리한 수업** + 공휴일 + 모든 기수의 모집 시작·마감, 개강·수료, 팀 프로젝트 시작·종료 | 그 기수의 모든 일정(수업과 휴강 포함) + 그 기수의 모집 시작·마감, 팀 프로젝트 시작·종료 (**개강·수료는 없음**) |
  | 등록할 수 있는 유형 | 행사·프로젝트·휴무·연차·병가 (전체 일정으로만, `cohortId: null`) | 수업·행사·프로젝트·휴무 (그 기수로 고정) |

  - **두 캘린더는 화면이 같고 컴포넌트 하나를 함께 쓴다(2026-12-16 PM 결정).** ADM-06과 ADM-22 중 먼저 만드는 사람이 `apps/admin/src/components/ui/schedule-calendar.tsx`에 만들고, 나중에 만드는 사람은 복사하지 않고 그것을 가져다 쓴다. 컴포넌트는 `cohortId`(`null`이면 주요 일정)를 받아 위 표대로 조회하고 등록할 수 있는 유형을 정한다. **다른 점은 ADM-06에만 있는 과정·기수 선택 상자**이며, 선택 상자는 컴포넌트 밖 ADM-06 화면에 둔다.
  - 저장은 `schedules` 하나다. 기수 캘린더에서 등록한 행사도 주요 일정에 보이고, 그 반대도 같다.
  - **막대로 이어 그리지 않는다 (2026-12-16 PM 결정).** 달력의 일정은 언제나 날짜 칸 하나 안에 그린다. 진행 중 기수가 5~10개면 이어진 막대가 달력을 다 덮기 때문이다.
    - 모집·교육·팀 프로젝트 기간: **시작일 칸과 종료일 칸에 하나씩만** 보인다. 그 사이 날짜에는 아무것도 없다.
    - 반복 일정: 펼쳐 저장한 일정이 날짜마다 하나씩 보인다.
    - 직접 등록한 여러 날 일정(행사·프로젝트·휴무·연차): 걸친 날짜 칸마다 하나씩 보인다.
  - **모집·교육·팀 프로젝트 기간은 일정으로 저장하지 않고** 기수(`recruitStartAt`·`recruitEndAt`, `startDate`·`endDate`)와 팀 프로젝트 차수(19번)에서 조회할 때 만든다. 서버가 시작과 종료를 **각각 하루짜리 항목**으로 나눠 `title`까지 만들어 돌려주고, 화면은 `title`을 그대로 그린다. 조회 범위에 든 날짜만 돌려준다. 문구는 주요 일정이 "FE 17기 모집 시작 / FE 17기 모집 마감 / FE 16기 개강 / FE 16기 수료 / FE 16기 2차 팀 프로젝트 시작 / FE 16기 2차 팀 프로젝트 종료"이고, 기수 캘린더는 기수 이름을 뺀다("모집 마감", "2차 팀 프로젝트 시작"). 15번 주요 일정과 같은 함수를 쓴다.
  - **기수 캘린더에는 교육 기간(개강·수료)을 넣지 않는다 (2026-12-16 PM 결정).** 이미 그 기수의 화면이고 개강일·수료일은 기본 정보에 있다. 수업은 "수업 · 09:00 ~ 18:00"처럼 시간을 보여 준다.
  - 기수 정보를 고치면 캘린더도 함께 바뀐다. 이렇게 만든 항목과 공휴일(`id: null`)은 캘린더에서 수정·삭제할 수 없다.
  - **월 이동**: 연·월 양옆에 이전 달 `<`, 다음 달 `>` 버튼을 둔다(2026-12-16 PM 결정). `aria-label`은 "이전 달", "다음 달". 과거와 미래 모두 제한 없이 옮길 수 있고, 과정·기수 선택은 달을 옮겨도 유지한다.
  - **ADM-06은 과정을 먼저 고르고 그 과정의 기수를 고른다 (2026-12-16 PM 결정).** 끝난 기수의 지난 일정도 봐야 하는데, 모든 기수를 선택 상자 하나에 넣으면 찾기 어렵기 때문이다.
    - 과정 선택 상자: "주요 일정"(기본) / 과정 이름들. 기수 선택 상자: 과정을 고르기 전에는 비활성, 고르면 그 과정의 **모든 기수**(모집·진행·종료, 개강일 내림차순).
    - 과정만 고르고 기수를 고르지 않은 동안에는 주요 일정이 그대로 보이고 "일정 등록" 버튼은 비활성이다. 다시 "주요 일정"을 고르면 기수 선택이 비워진다.
    - 목록은 `GET /api/cohorts`(전체 관리자) 한 번으로 받아 `courseId`·`courseName`으로 묶는다. 새 API는 없다.
- **일정 등록·수정 모달 (MUST, 2026-12-16 PM 결정)**: 모달 컴포넌트 하나를 등록과 수정에 함께 쓴다.
  - 제목은 "일정 등록" / "일정 수정"이고, **제목 오른쪽에 대상 뱃지**(기수 뱃지 "FE 16", 전체 일정이면 "전체". 표기는 10번 "기수 뱃지" (2026-12-26 PM 결정))를 붙인다. **과정·기수를 고르는 입력은 모달에 없다**(다른 기수에 잘못 등록하는 실수를 막는다). 등록 대상은 지금 보고 있는 캘린더의 기수이고, 수정 대상은 그 일정의 `cohortName`이다.
  - 일정 유형은 버튼이 아니라 **선택 상자**다. 고를 수 있는 유형은 위 표와 같다.
  - **달력의 일정을 누르면 "일정 수정" 모달이 열리고 유형·제목·시작·종료·관리자(연차·병가)가 기존 값으로 채워져 있다.** 연차·병가에는 제목 입력칸이 없다(2026-12-21). 수정에서는 반복 설정을 바꿀 수 없으므로 반복 입력이 없고, 수업과 연차·병가는 유형 선택 상자가 비활성이다(아래 `UpdateScheduleRequest`). 수업이면 "휴강" 체크가 있고, 왼쪽 아래에 "삭제" 버튼이 있다.
  - 반복 일정(`recurrenceId` 있음)은 저장·삭제를 누르면 "이 일정만 / 이후 모두"를 고른다. 이 창에서 "취소"하면 입력한 값이 그대로인 일정 모달로 돌아간다 (2026-12-25 PM 결정).
  - **수정은 바꾼 항목만 보낸다** (2026-12-25 PM 결정): "이후 모두"는 보낸 값을 뒤의 일정에 모두 적용한다. 바꾸지 않은 휴강 여부·제목·시각까지 보내면 뒤의 일정을 덮어쓰므로, 처음 값과 달라진 항목만 보낸다. 시작·종료는 하나라도 바뀌면 함께 보낸다. 바뀐 것이 없으면 요청 없이 닫는다.
  - 모달을 닫아도 작성하던 내용을 남긴다(FE 가이드 3.7 "작성하던 내용 보존"). 수정은 일정마다, 등록은 캘린더의 대상(기수 또는 전체)마다 따로 기억한다 (2026-12-25 PM 결정).
  - **한 칸에 일정이 많을 때 (2026-12-22 PM 결정, #331)**: 날짜 칸에는 일정을 2개까지 그리고, 3개부터는 2개 아래에 "+N개 더" 버튼을 둔다. 버튼을 누르면 "12-24 (목) 일정 4개" 같은 제목(관리자 화면의 날짜 형식)의 **하루 일정 모달**에 그날 일정을 모두 보여 준다. 그 목록에서 일정을 누르면 하루 일정 모달을 닫고 "일정 수정" 모달(manager는 읽기 전용)을 연다. 수정 모달을 닫으면 달력으로 돌아간다(목록으로 돌아가지 않는다). 날짜 칸의 빈 곳은 눌러도 아무것도 열지 않는다.
  - 자동으로 만든 항목(`id: null`)은 눌러도 모달이 열리지 않는다. manager는 등록 버튼이 없고, 일정을 누르면 같은 내용을 읽기 전용으로 본다.
- 기수를 만들 때 기수 출결 QR(`cohort_qr`)도 함께 만든다(08번).
- **수업 일정 자동 생성 (MUST)**: 기수를 만들 때 교육 기간 × 수업 요일(`classTime.days`)로 날짜마다 `type=CLASS`, `source=AUTO` 일정(`classTime.start~end`)을 만들고 `recurrenceId`로 묶는다. 제목은 "<기수 이름> 정규 수업"(예: "FE 16기 정규 수업", 2026-12-17). 기수 이름을 바꿔도 이미 만든 수업 제목은 그대로이고, 다시 만드는 수업에만 새 이름이 들어간다. **공휴일에 해당하는 날짜는 만들 때부터 휴강(`canceledAt` = 생성 시각)으로 저장한다(아래 "공휴일").** 그 밖의 휴강은 캘린더에서 개별 일정을 휴강 처리한다. 교육 기간·수업 요일·시간을 바꾸면 **내일(KST)부터**의 `source=AUTO` 일정만 지우고 다시 만든다(오늘 수업은 이미 출결이 있을 수 있어 그대로 두고, 고쳐야 하면 일정 수정으로 고친다, 2026-12-17 PM 결정. 지난 일정, 직접 만든 `MANUAL` 일정, 출결 기록은 유지). 직접 휴강 처리한 `AUTO` 일정은 다시 만들면 휴강이 풀리므로, 다시 만들기 전에 확인창으로 알린다(공휴일은 다시 휴강이 된다).
- **공휴일 (MUST, 2026-12-16 PM 결정)**: 대한민국 관공서 공휴일(대체공휴일 포함)을 쓴다.
  - **기수 수업**: 기수를 만들거나 수업 일정을 다시 만들 때 공휴일의 수업은 휴강으로 저장한다. 관리자가 따로 할 일이 없고, 기수 캘린더에 "휴강"이 붙어 보인다. 실제로 수업을 하면 일정 수정에서 휴강을 푼다. 수업 요일이 아닌 날(보통 토·일)은 수업을 만들지 않으므로 아무 표시도 없다.
  - **주요 일정**: 공휴일 때문에 자동으로 휴강된 수업은 기수마다 보여 주지 않고, 공휴일 하나를 "휴무 · 성탄절"처럼 한 번만 보여 준다(`type: 'HOLIDAY'`, `id`·`cohortId`·`source`는 `null`, `title`은 공휴일 이름. 저장하지 않고 조회할 때 만든다). **토·일요일에 걸린 공휴일은 보여 주지 않는다.** 관리자가 공휴일 날짜의 수업을 직접 휴강 처리해도 따로 보이지 않고 이 공휴일 항목 하나로만 보인다(자동 휴강과 구분하는 값을 저장하지 않는다, 2026-12-17). 기수 캘린더에는 이 항목이 없다(휴강 표시로 충분하다).
  - **목록**: `@repo/db/constants`의 `KOREAN_HOLIDAYS`(날짜 → 이름) 상수 하나로 둔다. 외부 API나 라이브러리를 쓰지 않는다. 우주항공청이 다음 해 월력요항을 발표하면(해마다 6월쯤) 한 해치를 추가한다. 목록에 없는 해와 나중에 지정된 임시공휴일은 자동으로 처리되지 않으므로 관리자가 직접 휴강 처리한다.
    - 2026년: 2026-01-01 신정, 2026-02-16 설날 연휴, 2026-02-17 설날, 2026-02-18 설날 연휴, 2026-03-01 삼일절, 2026-03-02 삼일절 대체공휴일, 2026-05-01 노동절, 2026-05-05 어린이날, 2026-05-24 부처님오신날, 2026-05-25 부처님오신날 대체공휴일, 2026-06-03 지방선거일, 2026-06-06 현충일, 2026-07-17 제헌절, 2026-08-15 광복절, 2026-08-17 광복절 대체공휴일, 2026-09-24 추석 연휴, 2026-09-25 추석, 2026-09-26 추석 연휴, 2026-10-03 개천절, 2026-10-05 개천절 대체공휴일, 2026-10-09 한글날, 2026-12-25 성탄절
    - 2027년: 2027-01-01 신정, 2027-02-06 설날 연휴, 2027-02-07 설날, 2027-02-08 설날 연휴, 2027-02-09 설날 대체공휴일, 2027-03-01 삼일절, 2027-05-01 노동절, 2027-05-03 노동절 대체공휴일, 2027-05-05 어린이날, 2027-05-13 부처님오신날, 2027-06-06 현충일, 2027-07-17 제헌절, 2027-07-19 제헌절 대체공휴일, 2027-08-15 광복절, 2027-08-16 광복절 대체공휴일, 2027-09-14 추석 연휴, 2027-09-15 추석, 2027-09-16 추석 연휴, 2027-10-03 개천절, 2027-10-04 개천절 대체공휴일, 2027-10-09 한글날, 2027-10-11 한글날 대체공휴일, 2027-12-25 성탄절, 2027-12-27 성탄절 대체공휴일
- 반복 규칙은 "매주 요일 선택"만 둔다. **요일은 월~금만 고를 수 있고, 공휴일에 해당하는 날짜는 만들지 않는다 (2026-12-16 PM 결정).** 주말이나 공휴일에 특별히 일정이 있으면 반복 없이 그 날짜로 직접 등록한다. 일정은 시작일부터 반복 종료일까지 고른 요일마다 하나씩 만든다. (기수의 정규 수업 요일 `classTime.days`는 이 제한과 무관하게 토·일도 고를 수 있다.)
- 반복 일정은 생성 시 개별 문서로 펼쳐 저장하고 `recurrenceId`로 묶는다. 수정·삭제는 "이 일정만 / 이후 모두" 선택. "이후 모두" 삭제 범위에 출결 기록이 있는 일정이 하나라도 있으면 409 `SCHEDULE_HAS_ATTENDANCE`이고 아무것도 지우지 않는다(2026-12-17).

### 기수 상태 (2026-12-13 확정)

- 기수 `status`(`RECRUITING`·`IN_PROGRESS`·`ENDED`)의 모집·진행은 **관리자가 기수 수정에서 바꾼다**.
- **종료 (2026-12-24 PM 결정, "날짜로 자동 전환하지 않는다"를 바꿈)**
  - **자동 종료**: 수료일(`endDate`)이 지나면(수료일 다음 날 0시 KST부터) 저장된 값과 상관없이 `ENDED`다. 예약 작업을 두지 않고 조회할 때 서버 시각으로 계산한다(00번 "예약 작업 없음"). 계산은 함수 하나로 하고, 응답의 `status`는 항상 계산한 값이다.
  - **조기 종료**: 수료일 전에 `ENDED`로 바꾸는 것은 super_admin만 할 수 있다. 다른 역할의 화면에서는 운영 상태의 "종료"를 고를 수 없다.
  - **종료된 기수의 수정**(되돌리기 포함)도 super_admin만 할 수 있다. 다른 역할에게 "기수 수정" 버튼은 비활성이다. 되돌리려면 운영 상태를 "진행"으로 바꾸고, 수료일이 지났으면 수료일도 미룬다. 수료일만 미루면 종료로 저장되므로, 종료된 기수의 수정 화면에는 운영 상태 아래에 "다시 진행하려면 운영 상태를 '진행'으로 바꾸고 수료일도 오늘 이후로 바꿔 주세요." 안내를 둔다.
  - 종료 전에는 `COHORTS_EDIT` 권한이 있으면 수료일 연장을 포함해 나머지 정보를 모두 수정할 수 있다.
  - 서버: super_admin이 아닌데 지금 기수가 종료 상태이거나, 저장한 결과가 종료 상태(수료일을 지난 날짜로 바꾸는 경우 포함)가 되면 403 `FORBIDDEN` "기수 종료와 종료된 기수의 수정은 super_admin만 할 수 있습니다." 기수 등록도 같다.
- "진행 중 기수"(08번 출결 기수 선택, 15번 대시보드)는 위에서 계산한 상태가 `IN_PROGRESS`인 기수다. DB를 조회할 때도 수료일이 지난 기수를 뺀다.
- 모집 상태(`recruitState`)는 `status`와 별개로 모집 기간과 서버 시각으로 계산한다.
- 정원(`capacity`)은 표시용이다. 승인 수를 막지 않는다(관리자가 판단).

## API

### web (공개)

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| GET | `/api/courses` | 노출 과정 목록 + 각 과정의 썸네일, 대표 기수와 모집 표시. 메인 홈 과정 카드(WEB-01)는 이 응답만으로 그린다 (2026-12-20 PM 결정) |
| GET | `/api/courses/[slug]` | 과정 정보 + 기수 목록(리다이렉트 대상 판단용) |
| GET | `/api/courses/[slug]/cohorts/[cohortNo]` | 기수 상세 템플릿 데이터(바인딩 props) |

- 템플릿 props의 `interviews[]`는 게시된 인터뷰(09번) 최신 3개다(과정과 연결하지 않는다). 카드에는 09번 기수 뱃지(`cohortBadge`)가 그대로 보인다(2026-12-15).

### admin

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/courses` | 전체 관리자 | 목록(비공개 과정 포함). manager는 조회만 하며 문의 목록(ADM-18)의 관련 과정 필터에 쓴다 (2026-12-21 PM 결정) |
| POST | `/api/courses` | admin+ | 생성 `CreateCourseRequest`(아래 API 스키마). 공개 여부 `isVisible`도 함께 저장 (2026-12-16 PM 결정) |
| PATCH/DELETE | `/api/courses/[id]` | admin+ | PATCH로 `name`, `slug`, `templateKey`, `isVisible` 변경. DELETE는 기수가 있으면 409 |
| GET | `/api/cohorts` | 전체 관리자 | `?courseId=`. 조회는 모두 되고, `APPLICATIONS` 권한이 없으면 신청 수(`applicationCount`)는 `null`(21번, 2026-12-22 PM 결정) |
| POST | `/api/cohorts` | admin+ | 기수 생성 |
| GET | `/api/cohorts/[id]` | 전체 관리자 | 기수 기본 정보(수정 폼, 기수 상세 ADM-22). 모니터링·탭 API는 19번 |
| GET | `/api/admin-users/options` | admin+ | 담당자·연차 대상 선택 목록. 활성 관리자의 이름과 역할만(이메일 없음, 삭제된 계정 제외) |
| PATCH | `/api/cohorts/[id]` | admin+ | 잠긴 뒤 옵션 변경 시 409 |
| GET | `/api/schedules` | 전체 관리자 | `?cohortId=&from=&to=`. `cohortId`가 없으면 주요 일정 |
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
type ScheduleType = 'CLASS' | 'SPECIAL' | 'PROJECT' | 'HOLIDAY' | 'LEAVE'
```

### web (공개)

```ts
type CohortSummary = {
  id: Id                    // 메인 카드 "지원하기"의 신청 폼 주소 /apply/[cohortId] (2026-12-20 PM 결정)
  number: number
  name: string              // cohorts.name, 예: "FE 16기"
  recruitState: RecruitState
  recruitStartAt: IsoDateTime
  recruitEndAt: IsoDateTime
  startDate: IsoDate
  endDate: IsoDate
  classTime: ClassTime      // 기수 등록 때 입력한 수업 시간. 메인 카드 "수업 시간" (2026-12-20 PM 결정)
  capacity: number          // 정원. 메인 카드 "정원" (2026-12-20 PM 결정)
}

type CourseCard = {
  id: Id                    // 문의 폼의 관련 과정 선택(11번)에 쓴다
  slug: string
  code: string
  name: string
  summary: string
  thumbnailUrl: PublicUrl   // 과정 썸네일(thumbnailKey), 메인 카드 이미지 (2026-12-20 PM 결정)
  featuredCohort: CohortSummary | null  // 모집 중 > 모집 예정(모집 시작이 가장 이른) > 가장 최근 시작. 기수가 없으면 null. 야간반처럼 따로 모집하는 반은 별도 과정으로 만들므로 한 과정에 모집 중 기수가 둘인 경우는 생각하지 않는다(생기면 개강일이 늦은 기수, 2026-12-17 PM 결정)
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
| `GET /api/courses/[slug]/cohorts/[cohortNo]` | | `CohortPage` | 404 (`cohortNo`가 숫자가 아니어도 404, 2026-12-17) |

### admin

```ts
type AdminCourse = {
  id: Id
  code: string
  name: string
  slug: string
  templateKey: TemplateKey
  summary: string
  thumbnailUrl: PublicUrl   // (2026-12-20 PM 결정)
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
  thumbnailKey: StorageKey  // 필수. /api/uploads/admin purpose COURSE_THUMBNAIL로 올린 temp/ 키, 저장하면 cms/courses/로 옮긴다. 비우면 400 fields.thumbnailKey "썸네일 이미지를 올려 주세요." PATCH에서 바꾸면 이전 파일 삭제 (2026-12-20 PM 결정)
  isVisible: boolean        // 공개 / 비공개. 등록 화면에서 고른 값 (2026-12-16 PM 결정)
}                           // order는 맨 뒤
type UpdateCourseRequest = Partial<CreateCourseRequest> & { order?: number }

type AdminCohortListItem = {
  id: Id
  courseId: Id
  courseCode: string        // 과정 code, 예: FE. CMS 미리보기의 기수 뱃지 (2026-12-22 PM 결정)
  courseName: string
  number: number
  name: string
  status: CohortStatus      // 계산한 값(위 "기수 상태")
  recruitState: RecruitState
  recruitStartAt: IsoDateTime
  recruitEndAt: IsoDateTime
  startDate: IsoDate
  endDate: IsoDate
  capacity: number
  studentCount: number      // DROPPED 제외
  acceptedCount: number     // 합격 신청 수(ACCEPTED + CONFIRMED, 합격 취소는 빼고 하차는 그대로, 2026-12-26). 목록의 "정원" 칸. APPLICATIONS 권한이 없어도 보낸다 (2026-12-24 PM 결정)
  createdAt: IsoDateTime    // 목록의 "생성 일자" 칸 (2026-12-24 PM 결정)
  applicationCount: number | null  // APPLICATIONS 권한이 없으면 null (21번)
}
type AdminCohortDetail = AdminCohortListItem & {
  classTime: ClassTime
  instructors: { name: string; imageKey: StorageKey; imageUrl: PublicUrl }[]  // order 순
  classManagers: AdminRef[] // 담당 클래스 매니저
  admins: AdminRef[]        // 담당 관리자
  options: { portfolio: RecruitOption; essay: RecruitOption }
  optionsLockedAt: IsoDateTime | null
  publicPath: string        // '/courses/<slug>/<number>'
}
type CohortRequest = {
  courseId: Id              // 생성 때만. 없는 과정이면 400 fields.courseId "존재하지 않는 과정입니다." PATCH에서는 무시하지 않고 400(바꿀 수 없음, 문구는 Zod 기본, 2026-12-17)
  number: number            // 1 이상 정수, 과정 안에서 unique
  name: string              // trim 1~30자
  capacity: number          // 1~999 정수
  recruitStartAt: IsoDateTime   // 관리자 입력(KST → UTC). 화면(ADM-05)은 날짜만 받고 시작일 00:00:00 KST로 보낸다 (2026-12-20 PM 결정)
  recruitEndAt: IsoDateTime     // > recruitStartAt. 화면은 날짜만 받고 마감일 23:59:59 KST로 보낸다 (마감일 당일 밤까지 신청, 2026-12-20 PM 결정). KST 날짜가 startDate보다 빨라야 한다(개강일 전날까지). 아니면 400 fields.recruitEndAt "모집 마감일은 개강일보다 빨라야 합니다." (2026-12-29 PM 결정)
  startDate: IsoDate
  endDate: IsoDate          // >= startDate
  status: CohortStatus
  classTime: ClassTime
  instructors: { name: string; imageKey: StorageKey }[]  // 0~10명, 이름 trim 1~20자, 배열 순서 = order
  classManagerIds: Id[]     // 0~10명, 중복 없음. role이 manager인 활성 계정
  adminIds: Id[]            // 0~10명, 중복 없음. role이 admin인 활성 계정
  options: { portfolio: RecruitOption; essay: RecruitOption }
}
type UpdateCohortRequest = Omit<CohortRequest, 'courseId'>  // 전체 교체

type AdminUserOption = { id: Id; name: string; role: AdminRole }

type Schedule = {
  id: Id | null             // null = 조회할 때 만든 항목(모집·교육·팀 프로젝트의 시작·종료, 공휴일). 수정·삭제 불가
  cohortId: Id | null       // null = 전체 일정
  cohortName: string | null
  cohortBadge: string | null  // 기수 뱃지 'FE 16', 전체 일정이면 null (10번 "기수 뱃지" 표기, 2026-12-26)
  adminUser: AdminRef | null  // LEAVE만
  type: ScheduleType | 'RECRUIT' | 'COURSE' | 'TEAM_PROJECT'  // 뒤 3개는 모집·교육·팀 프로젝트의 시작·종료일 항목
  title: string             // LEAVE는 서버가 넣은 관리자 이름 (2026-12-21)
  startAt: IsoDateTime      // 만든 항목은 startAt = endAt(모집은 그 시각, 나머지는 그날 KST 00:00)
  endAt: IsoDateTime
  recurrenceId: Id | null
  source: 'AUTO' | 'MANUAL' | null  // 만든 항목은 null
  canceledAt: IsoDateTime | null
}
type ScheduleListQuery = {
  cohortId?: Id             // 생략하면 주요 일정, 주면 그 기수의 캘린더(위 "캘린더 두 가지")
  from: IsoDate
  to: IsoDate               // from 이상, 최대 62일 범위. 이 범위와 하루라도 겹치는 일정을 돌려준다
}
type CreateScheduleRequest = {
  cohortId: Id | null       // CLASS는 필수, LEAVE는 null
  adminUserId?: Id          // LEAVE만, 필수. 활성 관리자(super_admin·admin·manager) 누구나. 아니면 400 "관리자를 선택해 주세요." (2026-12-17)
  type: ScheduleType
  title?: string            // trim 1~50자. LEAVE가 아니면 필수(400 fields.title "제목을 입력해 주세요."). LEAVE는 보내지 않으며, 보내도 저장하지 않는다 (2026-12-21)
  startAt: IsoDateTime
  endAt: IsoDateTime        // > startAt. CLASS이거나 repeat가 있으면 같은 KST 날짜, 그 밖은 최대 366일
  repeat?: { weekdays: Weekday[]; until: IsoDate }  // weekdays는 MON~FRI 중 1~5개(SAT·SUN은 400), until은 시작일 이후 1년 이내. 공휴일은 건너뛴다
}
type UpdateScheduleRequest = {
  type?: ScheduleType       // CLASS ↔ 다른 유형, LEAVE ↔ 다른 유형으로는 바꿀 수 없다(400 fields.type "이 일정은 유형을 바꿀 수 없습니다.", 2026-12-17)
  adminUserId?: Id          // LEAVE만
  title?: string            // trim 1~50자 (생성과 같음). LEAVE는 보내도 저장하지 않는다 (2026-12-21)
  startAt?: IsoDateTime     // scope=following이면 시각(HH:mm)만 각 일정에 적용
  endAt?: IsoDateTime
  canceled?: boolean        // CLASS만(다른 유형은 400 fields.canceled "수업만 휴강 처리할 수 있습니다.", 2026-12-17). true = 휴강, false = 휴강 취소
}
type ScheduleScopeQuery = { scope?: 'one' | 'following' }  // 기본 one
```

| 엔드포인트 | 권한 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- | --- |
| `GET /api/courses` | 전체 관리자 | | `AdminCourse[]` (`order` 순) | |
| `POST /api/courses` | admin+ | `CreateCourseRequest` | 201 `AdminCourse` | 409 `SLUG_TAKEN` "이미 사용 중인 주소입니다." / `CODE_TAKEN` "이미 사용 중인 과정 코드입니다." |
| `PATCH /api/courses/[id]` | admin+ | `UpdateCourseRequest` | `AdminCourse` | 404, 409(위와 같음) |
| `DELETE /api/courses/[id]` | admin+ | | `Ok` | 409 `COURSE_HAS_COHORTS` "기수가 있는 과정은 삭제할 수 없습니다. 비공개로 전환할 수 있습니다" |
| `GET /api/cohorts` | 전체 관리자 | `{ courseId?: Id }` | `AdminCohortListItem[]` (개강일 내림차순) | |
| `GET /api/cohorts/[id]` | 전체 관리자 | | `AdminCohortDetail` | 404 |
| `GET /api/admin-users/options` | admin+ | | `AdminUserOption[]` (이름순) | |
| `POST /api/cohorts` | admin+ | `CohortRequest` | 201 `AdminCohortDetail` | 400(담당자 계정이 없거나 역할이 다름: `fields.classManagerIds` "담당 클래스 매니저를 다시 선택해 주세요." / `fields.adminIds` "담당 관리자를 다시 선택해 주세요."), 409 `COHORT_NUMBER_TAKEN` "이미 있는 기수 번호입니다." |
| `PATCH /api/cohorts/[id]` | admin+ | `UpdateCohortRequest` | `AdminCohortDetail` | 400(위와 같음), 404, 409 `OPTIONS_LOCKED` "신청이 들어온 뒤에는 모집 옵션을 바꿀 수 없습니다.", 409 `COHORT_NUMBER_TAKEN` |
| `GET /api/schedules` | 전체 관리자 | `ScheduleListQuery` | `Schedule[]` (startAt 순) | 400 |
| `POST /api/schedules` | admin+ | `CreateScheduleRequest` | 201 `{ createdCount: number; recurrenceId: Id \| null }` | 400(`fields.cohortId` "기수를 선택해 주세요."(없는 기수도 같음) / `fields.adminUserId` "관리자를 선택해 주세요." / 반복인데 만들 날짜가 하나도 없으면 `fields.repeat` "등록할 날짜가 없습니다. 반복 요일과 종료일을 확인해 주세요.") |
| `PATCH /api/schedules/[id]` | admin+ | `UpdateScheduleRequest` + `ScheduleScopeQuery` | `{ updatedCount: number }` | 404 |
| `DELETE /api/schedules/[id]` | admin+ | `ScheduleScopeQuery` | `{ deletedCount: number }` | 404, 409 `SCHEDULE_HAS_ATTENDANCE` "출결 기록이 있는 일정은 삭제할 수 없습니다. 휴강으로 처리해 주세요." |

- 기수 PATCH에서 교육 기간·수업 요일·시간이 바뀌면 서버가 `AUTO` 일정을 다시 만든다(위 규칙). 화면은 이 값들을 바꿔 저장할 때 항상 확인창("내일부터의 자동 수업 일정을 다시 만듭니다. 직접 휴강 처리한 자동 일정은 휴강이 풀립니다")을 띄운다.

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: web(공개 `/api/courses/...`), admin(`/api/courses`, `/api/cohorts`, `/api/schedules`).
- **이 명세 API 표의 BE(web·admin, `/api/admin-users/options` 포함)는 모두 dev에 있다(#182, #183, 2026-12-17).** 새 FE 작업은 MSW 없이 이 BE 코드에 맞춘다. 캘린더에서 `id: null`인 항목은 서버가 조회할 때 만든 것이라 눌러도 모달을 열지 않는다.
- admin 과정 화면 경로(2026-12-24 PM 결정): 목록 `/courses`, 등록 `/courses/new`, 수정 `/courses/[id]/edit`. 모두 `COURSES` 권한. 등록·수정은 모달이 아니라 기수 등록과 비슷한 페이지다. 과정 하나를 조회하는 API는 두지 않고, 수정 페이지는 서버에서 과정 목록 조회 함수의 결과를 id로 찾는다(없으면 404).
- admin 기수 화면 경로(2026-12-16 PM 결정): 목록 `/cohorts`, 등록 `/cohorts/new`, 상세 `/cohorts/[id]`(19번), 수정 `/cohorts/[id]/edit`. 등록·수정 화면은 admin+만. 상세와 수정은 목록의 "상세 보기"·"기수 수정" 버튼으로 들어가고, 상세에도 "기수 수정" 버튼이 있다(2026-12-24 PM 결정).
- 기수 목록 칸 (2026-12-24 PM 결정): 기수명, 과정, 정원(`acceptedCount/capacity`), 접수(`applicationCount`, null이면 "-"), 생성 일자, 운영 상태, 관리("기수 수정"·"상세 보기"). `COHORTS_EDIT` 권한이 없으면 "기수 수정"을 두지 않는다. 모집 기간·수업 기간·수업 시간·모집 옵션은 목록에 두지 않는다.
- 기수 등록·수정 화면의 버튼 (2026-12-24 PM 결정): 오른쪽 아래에 "등록"(수정 화면은 "저장")·"취소", 제목 줄 오른쪽에 "상세 페이지 미리보기". 등록 화면의 미리보기는 저장된 기수가 없어 비활성이다.
- 과정 목록 칸 순서 (2026-12-27 PM 결정): 과정 이름, 과정 주소, 기수 수, 페이지 템플릿, 공개 상태, 관리. 너비 비율은 3:3:1:1:1:1이다.
- 모집 상태(`recruitState`)처럼 서버가 계산해 주는 값은 응답 필드를 그대로 그린다. FE에서 다시 계산하지 않는다(MSW 핸들러도 응답 필드로 고정 값을 준다).

## 완료 기준

- [ ] 모집 기간 밖이면 상세 페이지 신청 버튼 비활성, 신청 API도 409.
- [ ] 기수를 등록하거나 수정할 때 모집 마감일이 개강일 전날이면 저장되고, 개강일 당일이거나 그 뒤면 400이다. 화면도 저장하기 전에 모집 마감일 칸에 알려 준다(2026-12-29 PM 결정).
- [ ] 기수를 저장하면 과정 템플릿에 기수 이름·기간·수업 시간·정원·강사진이 바인딩된 상세 페이지가 `/courses/fe/16` 같은 주소로 바로 보인다.
- [ ] 기수가 있는 과정 삭제 → 409, 비공개 처리하면 사용자 화면에서 404.
- [ ] 관리자가 입력한 slug(예: `frontend`)로 `/courses/frontend/1`이 열리고, 같은 slug 재사용은 409, 형식 위반과 enum 밖 `templateKey`는 400.
- [ ] slug를 `fe` → `frontend`로 바꾸면 `/courses/frontend/16`이 열리고 `/courses/fe/16`은 404. 기수 문서는 바뀌지 않는다.
- [ ] 첫 신청 후 모집 옵션 변경 시도는 409.
- [ ] 수료일 다음 날부터 기수 목록·상세·대시보드·출결의 기본 기수에서 그 기수가 종료로 보인다(저장된 `status`가 진행이어도).
- [ ] admin이 진행 중 기수의 수료일을 미룰 수 있다. admin이 종료로 바꾸거나, 수료일을 지난 날짜로 바꾸거나, 종료된 기수를 수정하면 403. super_admin은 모두 된다.
- [ ] manager는 과정 목록·기수·캘린더 조회(GET)만 되고, 과정·기수·일정 등록·수정·삭제는 403. manager의 기수 목록에서 `applicationCount`는 null.
- [ ] 주요 일정(`cohortId` 없음)에 일반 수업은 없고 직접 휴강 처리한 수업은 있다. 기수 캘린더에는 수업이 모두 있다.
- [ ] 6개월짜리 교육 기간은 주요 일정에서 개강일과 수료일 두 칸에만 보이고, 기수 캘린더에는 없다.
- [ ] 기수의 모집 마감일을 바꾸면 캘린더의 모집 마감 항목도 바로 옮겨진다(`schedules` 문서는 바뀌지 않음).
- [ ] 월말에 시작해 다음 달에 끝나는 행사가 두 달 모두에 보인다.
- [ ] 교육 기간에 2026-12-25(금)가 든 월~금 기수를 만들면 그날 수업이 휴강으로 저장되고 출결 대상에서 빠진다. 진행 중 기수가 여러 개여도 주요 일정의 그날에는 "휴무 · 성탄절" 하나만 보인다.
- [ ] 매주 월·금 반복으로 등록하면 공휴일인 금요일에는 일정이 생기지 않는다. 반복 요일에 토·일을 보내면 400.
- [ ] 캘린더 메뉴에서 과정과 종료된 기수를 골라 지난달 일정을 볼 수 있다(manager 포함).
- [ ] 일정을 누르면 "일정 수정" 모달이 기존 값이 채워진 채 열리고, 제목 옆에 그 일정의 기수 뱃지("전체" 포함)가 보인다. 등록·수정 모달에 기수를 고르는 입력이 없다.
- [ ] 휴강인 수업의 제목만 바꿔 "이후 모두"로 저장해도 뒤의 수업이 휴강이 되지 않고, 따로 옮긴 수업 시각도 그대로다.
- [ ] 일정 모달에 입력하다 Esc로 닫고 같은 일정을 다시 열면 입력한 값이 남아 있고, 다른 일정에는 보이지 않는다.
- [ ] 기수 없는 수업 등록, 관리자 없는 연차 등록은 400.
- [ ] 연차·병가는 제목 없이 등록되고 캘린더와 대시보드에 관리자 이름이 보인다. 다른 유형은 제목이 없으면 400(2026-12-21).
- [ ] 담당 클래스 매니저에 admin 계정을 넣으면 400. 담당자가 비활성화된 뒤에도 그 기수를 수정할 수 있다.
- [ ] KST 09:00으로 입력한 수업이 DB에 00:00Z로 저장되고 화면에 09:00으로 보인다.

## TBD

없음(2026-12-15 확정). 템플릿 고정 콘텐츠 문구는 `course-template-texts.md` 원문, 테마 색상은 Figma 디자인을 따르고, 코드에서는 각 템플릿 파일 안 상수로 둔다(2026-12-14).
