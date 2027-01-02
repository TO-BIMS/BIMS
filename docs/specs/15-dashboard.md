# 15. 대시보드

> 출처: 콘텐츠 기획서 6.7 (2026-12-15 PM 결정으로 전면 개편). 화면: ADM-03. 시안: [프로젝트 Figma](https://www.figma.com/design/gpEHnFBnyxeBhapj5HPdxy/Bootcamp-Final-Project---T-O?node-id=2599-38205)의 ADM-03.
> 시안과 이 문서가 다르면 이 문서가 기준이다(시안의 숫자·문구는 예시).

## 원칙

- "오늘 관리자가 해야 할 일"을 먼저 보여 준다. 여기서는 모든 기수를 요약하고, 기수 하나의 자세한 내용은 기수 상세(19번, ADM-22)에서 본다.
- 블록마다 API를 따로 둔다(`GET /api/dashboard/<block>`).
- "오늘"은 `Asia/Seoul` 기준 날짜 경계로 계산.
- 계산 규칙은 19번 "모니터링"과 같은 함수를 쓴다. 위험 신호 기준 값은 운영 설정(20번)에서 읽는다.

## 1차 블록 (확정 2026-12-15, 금일 출결 요약과 처리 대기의 게시판 신고는 2026-12-16 PM 결정)

| 블록 | 내용 | 보는 역할 |
| --- | --- | --- |
| 금일 출결 요약 · 진행 중 기수 | 위: 진행 중 기수 전체의 오늘 합계(출석률 89%, 출석 62/70, 지각, 미확인). 아래: 진행 중 기수마다 한 줄(기수, 상태 "수업 중 09:00 ~ 18:00", 출석 24/28, 지각, 미확인, 출석률 %) | 전체 |
| 처리 대기 | 미확인 출결, 신청 접수, 검토 대기, 미처리 문의, 게시판 신고(누르면 ADM-16 "신고" 탭 `/cms/board?tab=reports`) | 전체 (신청 접수·검토 대기는 `APPLICATIONS`, 나머지 줄은 21번 "화면") |
| 기수 요약 카드 | 수업 중: 위험 신호·학습 진행·수료 현황 / 모집 중: 신청 검토 대기·모집 파이프라인·수강 확정 현황. "상세 보기" → ADM-22 | 전체 (모집 중 카드는 `APPLICATIONS`) |
| 주요 일정 | 이번 주(월~일)의 주요 일정만. 매일 수업은 넣지 않는다. "캘린더 이동" → ADM-06 | 전체 |
| 수강생 현황 | 재적·휴학·하차·수료 인원, 하차율. "수강생 목록 이동" → ADM-09 | `STUDENTS_VIEW` |
| 시스템 | 최근 감사 로그 5건. "감사 로그 이동" → ADM-23 | super_admin |

- **대시보드에는 출석률 그래프를 두지 않는다** (2026-12-16 PM 결정). 진행 중 기수가 늘수록 선이 많아져 읽기 어렵기 때문이다. 기수별 출석률 추이는 기수 상세(19번)의 월별 출석률 그래프에서 본다.
- 시안과 다른 점(MUST 이 문서대로)
  - **주요 일정은 이번 주만** 보인다(시안 예시에는 다음 달 일정도 있음).
  - **수업 중 카드의 세 번째 칸은 항상 수료 현황**이다(시안 FE 16기 카드는 옛 이름인 인증 현황으로 그려져 있음).
  - 시안의 "월별 출석률 · 과정별" 그래프는 만들지 않는다. "오늘 현황" 표는 위에 전체 합계를 더해 **금일 출결 요약**으로 바꾼다.
  - 상단의 수강생·신청자 통합 검색창과 알림 종 아이콘은 1차 기능이 아니라 만들지 않는다.

## 계산 규칙 (MUST)

- **금일 출결 요약**: `status = IN_PROGRESS`인 모든 기수. 오늘 `CLASS`(휴강 제외) 하나를 기준으로 하고, 여러 개면 08번과 같이 `now`에 가장 가까운 수업(거리 계산은 `@repo/utils`의 함수를 qr 앱과 함께 쓴다, 2026-12-17).
  - `state`: 수업 없음 `NO_CLASS`, 시작 전 `BEFORE`("수업 전"), 진행 중 `IN_CLASS`("수업 중"), 끝남 `ENDED`("수업 종료").
  - 오늘이 팀 프로젝트 차수 기간(19번) 안이면 `isTeamProject: true`이고, 진행 중일 때 "수업 중" 대신 "팀 프로젝트"로 표시한다.
  - 출석·지각은 입실 결과로 센다. 관리자가 확정한 값(`source: ADMIN`)이 있으면 확정값이 우선이고, 공결은 출석에 넣는다. 미확인은 입실 기록도 확정값도 없는 수강생 수.
  - 관리자가 **조퇴**로 확정했으면 입실 결과로 세고, 입실 기록이 없으면 출석으로 센다. **결석** 확정은 출석·지각·미확인 어디에도 세지 않는다(2026-12-17 PM 결정).
  - 오늘 수업이 없으면(`NO_CLASS`) 출석·지각·미확인은 모두 0이다. 수업 전(`BEFORE`)의 미확인은 규칙대로 아직 입실하지 않은 수강생 수다(2026-12-17 PM 결정).
  - 출석률 = 출석 ÷ 대상 × 100, 정수 반올림(지각은 출석에 넣지 않는다). 수업이 없거나 시작 전이면 `null`. **오늘 화면용 값이며 14번 출석률과 다른 값**이다.
  - `summary`(전체 합계, 2026-12-16 PM 결정): 수업이 시작된 기수(`IN_CLASS`·`ENDED`)만 더한 값. 출석률은 출석 합계 ÷ 대상 합계 × 100, 정수 반올림(기수별 출석률의 평균이 아니다). 시작된 수업이 없으면 `null`이고 합계 자리에 "오늘 시작한 수업이 없습니다."를 보여 준다. 시작된 수업은 있는데 대상 합계가 0명이면 합계는 그대로 주고("출석 0/0") `rate`만 `null`이다(2026-12-18 PM 결정). 기수별 줄은 그대로 보인다.
- **처리 대기**: 미확인 출결은 08번 미확인 목록 수와 어제·오늘 수, 신청 접수는 `SUBMITTED` 수와 그 신청이 있는 기수 이름(모집 마감이 빠른 순, 같은 이름은 한 번만, 2026-12-18), 검토 대기는 `REVIEWING` 수, 미처리 문의는 `OPEN` 수와 접수 후 24시간이 지난 수. **게시판 신고** (2026-12-16 PM 결정)는 `board_reports` 중 `PENDING` 수와 그중 글·댓글 수이며, 같은 대상에 온 신고도 각각 센다(ADM-16 "신고" 탭의 대기 목록과 같은 수). 항목을 누르면 `/cms/board?tab=reports`로 이동한다.
- **기수 요약 카드 대상**: `IN_PROGRESS`(개강일 순) 다음에 `RECRUITING` 중 모집이 시작된 기수(`recruitState`가 `OPEN` 또는 `CLOSED`, 모집 마감 순). 모집 예정·종료 기수는 나오지 않는다.
  - 수업 중 카드는 `risks`·`learning`·`completion`만, 모집 중 카드는 `recruitment`·`enrollment`만 채우고 나머지는 `null`.
- **주요 일정**: 04번 "주요 일정"과 같은 대상. 모집·교육·팀 프로젝트 기간은 **시작일과 종료일만** 이번 주에 들면 각각 한 줄로 보인다("FE 17기 모집 시작", "FE 17기 모집 마감", "FE 16기 개강", "FE 16기 수료", "FE 16기 1차 팀 프로젝트 시작" 등). 문구와 날짜는 캘린더의 주요 일정과 같은 함수로 만든다(04번). 그 밖의 일정은 이번 주와 겹치면 한 줄로 보인다.
- **수강생 현황**: 끝난 기수까지 **모든 기수**의 수강생을 센다(ADM-09 목록과 같은 대상)(2026-12-18 PM 결정). 하차는 `DROP_OUT`만 세고 개강 전 취소는 어디에도 넣지 않는다. 하차율 = 하차 ÷ (재적 + 휴학 + 하차 + 수료) × 100, 소수점 첫째 자리(14번 하차 보고서와 같은 기준).

## API 스키마 (확정 2026-12-15)

00번 "스키마 표기법". `apps/admin/src/lib/schema/dashboard/`. 요청 파라미터 없음(서버 시각 기준). `CohortMonitor`는 19번, `OperationSettings`·`AuditLog`는 20번.

```ts
type TodayCohort = {
  cohortId: Id
  cohortName: string
  cohortBadge: string           // 기수 뱃지 'FE 16' (10번 "기수 뱃지" 표기, 2026-12-26)
  courseCode: string
  state: 'NO_CLASS' | 'BEFORE' | 'IN_CLASS' | 'ENDED'
  isTeamProject: boolean
  startAt: IsoDateTime | null   // 수업이 없으면 null
  endAt: IsoDateTime | null
  total: number                 // DROPPED 제외
  present: number
  late: number
  unconfirmed: number
  rate: number | null
}
type TodayBlock = {
  date: IsoDate
  summary: { total: number; present: number; late: number; unconfirmed: number; rate: number | null } | null  // 수업이 시작된 기수 합계 (2026-12-16). rate는 대상이 0명이면 null (2026-12-18)
  cohorts: TodayCohort[]        // 개강일 순
}

type PendingBlock = {
  unconfirmed: { total: number; yesterday: number; today: number }
  submitted: { total: number; cohortNames: string[] } | null       // APPLICATIONS 권한이 없으면 null (21번)
  reviewing: { total: number; withPortfolio: number } | null       // APPLICATIONS 권한이 없으면 null
  inquiries: { total: number; over24h: number }
  reports: { total: number; posts: number; comments: number }      // 대기 중인 게시판 신고 (2026-12-16)
}

type RiskStudent = {
  studentId: Id
  name: string
  attendanceRate: number | null   // 개강일~어제
  consecutiveAbsences: number     // 최근 연속 결석 일수
  lateCount: number               // 누적 지각
  reasons: ('LOW_RATE' | 'CONSECUTIVE_ABSENCE' | 'LATE_COUNT')[]
}                                 // 정렬: LOW_RATE·CONSECUTIVE_ABSENCE가 있는 수강생 먼저, 그다음 출석률 오름차순

type CohortsBlock = {
  cohorts: CohortMonitor[]        // APPLICATIONS 권한이 없으면 IN_PROGRESS만
  criteria: OperationSettings     // "위험 기준: 연속 결석 3일 · 누적 지각 4회 · 출석률 80% 미만" 문구에 쓴다
}

type WeekItem = {
  date: IsoDate                   // 보여 줄 날짜. 이번 주 전에 시작한 일정은 월요일
  type: Schedule['type']          // 04번
  title: string                   // 서버가 만든 문구 그대로 표시
  cohortId: Id | null
  cohortName: string | null
  cohortBadge: string | null      // 기수 뱃지 'FE 16', null이면 "전체" (10번 "기수 뱃지" 표기, 2026-12-26)
  canceledAt: IsoDateTime | null  // CLASS만. 있으면 제목 옆에 캘린더처럼 "휴강" 뱃지(2026-12-18 PM 결정)
}
type WeekBlock = { from: IsoDate; to: IsoDate; items: WeekItem[] }  // 날짜 순

type StudentsBlock = {
  enrolled: number
  onLeave: number
  dropped: number
  completed: number
  dropoutRate: number | null      // 대상이 0명이면 null
}

type SystemBlock = { logs: AuditLog[] }  // 최신 5건
```

| 엔드포인트 | 권한 | 응답 |
| --- | --- | --- |
| `GET /api/dashboard/today` | 전체 관리자 | `TodayBlock` |
| `GET /api/dashboard/pending` | 전체 관리자 | `PendingBlock` |
| `GET /api/dashboard/cohorts` | 전체 관리자 | `CohortsBlock` |
| `GET /api/dashboard/week` | 전체 관리자 | `WeekBlock` |
| `GET /api/dashboard/students` | `STUDENTS_VIEW` | `StudentsBlock` (권한이 없으면 403) |
| `GET /api/dashboard/system` | super_admin | `SystemBlock` (그 밖은 403) |

- 이전 `GET /api/dashboard/attendance-trend`(과정별 월별 출석률)는 없앴다(2026-12-16 PM 결정). 스키마 파일 `attendance-trend-block-schema.ts`도 지운다.
- 이전 `GET /api/dashboard/risks`는 없앴다. 위험 신호는 `cohorts` 블록의 기수마다 들어 있다.
- FE는 역할에 맞지 않는 블록의 API를 부르지 않는다.

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: admin(`/api/dashboard/<block>`). 블록마다 BE 여부를 따로 확인한다. 같은 화면 안에서 어떤 블록은 실서버, 어떤 블록은 MSW일 수 있다.
- 값이 `null`인 지표는 줄째 그리지 않는다.
- **블록은 항상 그린다**(2026-12-16 PM 결정). 데이터가 없다고 블록을 숨기거나 빈 화면으로 바꾸지 않는다. 진행 중 기수가 없으면 금일 출결 요약은 제목과 "진행 중인 기수가 없습니다."만 보이고 수업 중 카드가 없다. 처리 대기, 모집 중 카드, 주요 일정, 수강생 현황, 시스템은 그대로 보인다(역할별로 보이는 블록은 위 표와 같다).

## 완료 기준

- [ ] 진행 중 기수는 오늘 수업이 없어도 금일 출결 요약에 "수업 없음"으로 나온다.
- [ ] 진행 중 기수가 하나도 없어도 나머지 블록은 그대로 보인다.
- [ ] 수강생 28명, 출석 24·지각 2·기록 없음 2 → 출석률 86%.
- [ ] 오늘 출석이 20/22·18/20·24/28인 세 기수 → 전체 합계 62/70, 89%. 아직 수업 전인 기수는 합계에 들어가지 않는다.
- [ ] 글이나 댓글을 신고하면 처리 대기의 게시판 신고가 1 늘고, 승인·반려하면 처리한 만큼 준다. 누르면 ADM-16의 신고 탭이 열린다. manager에게도 보인다.
- [ ] 주요 일정에 매일 수업은 나오지 않고, 직접 휴강 처리한 수업은 "휴강" 뱃지와 함께 나온다. 평일 공휴일은 기수마다가 아니라 한 줄로 나온다(04번 "공휴일").
- [ ] 6개월짜리 교육 기간은 개강 주와 수료 주에만 주요 일정에 나온다.
- [ ] `APPLICATIONS` 권한이 없는 관리자에게 신청 관련 숫자(신청 접수·검토 대기·모집 중 카드)가 응답에 없다.
- [ ] `system`은 super_admin만, `students`는 admin+만 200이다.
- [ ] 개강 전 취소는 하차율에 들어가지 않는다.

## 후보 블록 (참고, 요청 없으면 만들지 않음)

| 블록 | 데이터 |
| --- | --- |
| 출결 지표(추가) | 요일별 결석 분포 |
| 보고 | 이번 달 내보내기 여부, 마지막 내보내기 시각 |

## TBD

없음(2026-12-15 확정).
