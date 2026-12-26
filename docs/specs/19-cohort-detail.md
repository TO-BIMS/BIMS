# 19. 기수 상세 (모니터링 · 수업 과제 · 팀 프로젝트)

> 출처: 콘텐츠 기획서 6.11 (2026-12-15 PM 결정). 화면: ADM-22. 데이터: 01번 `cohorts`, `students`, `schedules`, `attendances`, `applications`, `assignments`, `assignment_submissions`, `team_projects`.
> 대시보드(15번)는 모든 기수를 요약해 보여 주고, 이 화면은 **기수 하나**를 자세히 보여 준다. 두 화면의 숫자는 같은 함수로 계산한다.

## 범위

- 1차: 기수 상세 화면(기본 정보, 모니터링, 탭 4개), 수업 과제 차수 관리와 제출 체크, 제출 파일 다운로드, 팀 프로젝트 차수·팀 관리
- 2차: **수강생이 직접 과제를 제출하는 화면과 API**(제출하면 제출 여부가 자동으로 기록됨). 1차에는 만들지 않는다.
- 만들지 않음: 과제 채점, 과제·팀 프로젝트 탭을 켜고 끄는 설정(쓰지 않는 고객사는 차수를 만들지 않으면 된다), 관리자가 수강생 대신 파일을 올리는 기능

## 화면 구성 (ADM-22, `/cohorts/[id]`)

기수 목록(ADM-05)의 "상세 보기"나 대시보드(ADM-03) 기수 카드의 "상세 보기"로 들어온다. 제목 줄 오른쪽의 **"기수 수정" 버튼**은 기수 수정 화면(ADM-05, `/cohorts/[id]/edit`)으로 이동하며 super_admin·admin에게만 보인다(2026-12-16 PM 결정). 종료된 기수에서는 super_admin이 아니면 비활성이다(04번, 2026-12-24 PM 결정).

1. **기본 정보**: 첫 줄에 모집 기간(2026-12-24 PM 결정), 교육 기간(개강일·수료일), 수업 시간. 그다음 강사진, 담당 클래스 매니저, 담당 관리자, D-day
2. **모니터링**(아래 "모니터링")
3. **탭**: `수강생 목록`(기본) · `기수 캘린더` · `수업 과제` · `팀 프로젝트`. 탭은 주소 쿼리 `?tab=students|calendar|assignments|team-projects`로 구분한다(새로고침해도 유지).

| 탭 | 내용 | 명세 |
| --- | --- | --- |
| 수강생 목록 | 이 기수 수강생만. "상세 보기" 버튼으로 수강생 상세(ADM-10)로 이동(`STUDENTS_VIEW` 권한이 있을 때만 보임, 2026-12-26 PM 결정). 전체 수강생 목록(ADM-09)은 그대로 둔다 | 이 문서, 07번 |
| 기수 캘린더 | 이 기수의 모든 일정(매일 수업 포함), 월 단위, 일정 등록·수정·삭제. ADM-06과 같은 컴포넌트를 쓰고 과정·기수 선택 상자만 없다. 교육 기간(개강·수료)은 넣지 않는다(04번 "캘린더 두 가지", 2026-12-16) | 04번 `GET /api/schedules?cohortId=` |
| 수업 과제 | 1차~n차 과제와 수강생별 제출 여부, 제출 파일 다운로드 | 이 문서 |
| 팀 프로젝트 | 1차~n차 팀 프로젝트와 팀 배정·팀 정보 | 이 문서 |

## 권한 (2026-12-15 PM 결정)

- 조회는 모든 관리자. 수강생 이메일·전화번호는 이 화면에 없다.
- 나머지는 권한(21번)을 따른다: 지원 내역(`recruitment`)은 `APPLICATIONS`, 과제·팀 프로젝트의 등록·수정·삭제는 `ASSIGNMENTS`, "기수 수정" 버튼은 `COHORTS_EDIT`, 수강생 상세 이동은 `STUDENTS_VIEW`.
- 기본값에서 manager는 **조회만** 된다.

## 모니터링

기수 상태에 따라 보이는 항목이 다르다. 해당하지 않는 항목은 `null`로 응답하고 화면에서 그리지 않는다.

| 항목 | 모집(`RECRUITING`) | 진행(`IN_PROGRESS`) | 종료(`ENDED`) |
| --- | --- | --- | --- |
| D-day | 모집 시작 전·모집 중이면 모집 마감까지(모집 기간 함께), 마감 뒤에는 개강까지 | 수료까지 | 없음 |
| 이번 주 일정 | O | O | |
| 당일 출결 현황 | | O | |
| 월별 출석률(Recharts) | | O | O |
| 위험 신호 명단 | | O | |
| 학습 진행 | | O | O |
| 수료 현황 | | O | O |
| 수강 확정 현황 | O | O | |
| 지원 내역 | O | O | O |

- **지원 내역은 수업 중·종료 기수에서도 보인다.** 마케팅과 통계에 쓰기 위해서다.
- 계산 규칙(MUST, 15번과 공용. 대상 수강생은 `status != DROPPED`. 단 월별·누적 출석률에는 하차한 수강생을 하차 시점까지 넣는다. 07번 "하차한 수강생의 출결", 2026-12-24 PM 결정)
  - **이번 주 일정** (2026-12-17 PM 결정): 15번 "주요 일정" 가운데 이 기수의 일정과 전체 일정(공휴일·행사 등)만. 매일 수업과 관리자 연차·병가(`LEAVE`)는 뺀다. 문구와 직접 휴강한 수업의 "휴강" 뱃지는 대시보드와 같다.
  - **당일 출결**: 15번 `TodayBlock`의 기수 한 줄과 같다.
  - **월별 출석률**: 개강한 달부터 이번 달(종료 기수는 수료한 달)까지. 그 달 수강생별 출석률(14번 `calcAttendanceRate`)의 평균, 소수점 첫째 자리까지. **평균은 수강생별로 반올림한 값을 더해 낸다**(보고서 14번과 같은 공용 함수, 누적 출석률도 같다, 2026-12-17 PM 결정). 이번 달은 어제까지로 계산한다. 수업일수가 0인 달은 `null`.
  - **누적 출석률**: 개강일부터 어제까지 수강생별 출석률의 평균.
  - **진도율**: 끝난 수업 수 ÷ 전체 수업 수 × 100(`CLASS`, 휴강 제외, `endAt <= now`면 끝난 수업). 정수로 반올림. 수업이 없으면 `null`.
  - **과제 제출률**: 마감이 지난 과제만 대상. 제출 수 ÷ (대상 수강생 수 × 과제 수) × 100, 정수로 반올림. **미제출 과제**는 제출하지 않은 건수(수강생 × 과제)다. 마감이 지난 과제가 없으면 둘 다 `null`.
  - **프로젝트 진척**: 가장 높은 차수에 속한 팀들의 `progress` 평균, 정수로 반올림. 팀이 없으면 `null`.
  - **위험 신호**: 14번 "위험 신호 기준"과 같은 함수 `getRiskReasons`(`apps/admin/src/lib/utils/attendance/`, #196). 개강일부터 어제까지의 수업을 이른 것부터 넘긴다. 기준 값은 운영 설정(20번)을 쓴다.
  - **수료 현황**: 누적 출석률이 운영 설정의 `attendanceRateMin` 이상인 수강생을 "수료 기준 충족"으로 센다. 수업일수가 0이면 `met`은 `null`. 실제 수료 처리는 지금처럼 관리자가 한다(07번).
  - **수강 확정 현황** (2026-12-26 PM 결정): 수강 확정 신청 수(`CONFIRMED`) / 합격 신청 수(`ACCEPTED` + `CONFIRMED`). 신청으로 세므로 하차한 수강생도 확정에 들어간다. `APPLICATIONS` 권한이 없어도 두 숫자는 보낸다.
  - **지원 내역**: 접수 = 그 기수의 전체 신청 수, 검토 = 검토를 시작한 신청 수(`SUBMITTED`가 아닌 신청), 합격 = `ACCEPTED` + `CONFIRMED`(합격 취소는 빼고 검토에는 넣는다, 2026-12-26), 불합격 = `REJECTED`, **접수율 = 접수 ÷ 정원 × 100**(정수 반올림, 100을 넘을 수 있음, 2026-12-15 PM 결정). 화면에는 정원을 함께 보여 준다(예: "접수 36/30 · 접수율 120%").

## 수업 과제

- 과제 하나가 차수 하나다. 차수(`round`)는 서버가 그 기수의 가장 큰 차수 + 1로 매기고 바꿀 수 없다.
- 제출 여부는 관리자가 수강생마다 체크한다. `assignment_submissions` 문서가 있으면 제출, 없으면 미제출이다.
- 제출 파일(`file`)은 2차의 수강생 제출 기능이 채운다. 1차에는 시드 데이터에만 파일이 있고, 다운로드 버튼은 파일이 있는 제출에만 보인다.
- 파일이 있는 제출은 체크를 해제할 수 없다(파일을 잃지 않게). 제출 기록이 있는 과제는 삭제할 수 없다. 하차한 수강생의 제출만 남아 화면에 제출 0으로 보여도 409로 막는다(2026-12-17 PM 결정).
- 마감일은 지난 날짜도 받는다(2026-12-17 PM 결정).
- 파일은 비공개 버킷 `assignments/`에 둔다. 다운로드는 5분짜리 GET presigned URL(12번). 내려받는 파일에 원래 이름을 붙이는 것은 2차 제출 기능에서 한다(2026-12-17).

## 팀 프로젝트

- 차수마다 기간과 팀들을 관리한다. 차수는 과제와 같은 방법으로 서버가 매긴다.
- 차수의 시작일과 종료일은 주요 일정과 기수 캘린더에 각각 한 칸으로 자동으로 보인다(04번 `TEAM_PROJECT`). 캘린더에 따로 등록하지 않는다.
- 팀 번호(`number`)는 서버가 그 차수의 가장 큰 번호 + 1로 매긴다. 팀 명칭(별명)은 선택이다.
- 한 수강생은 같은 차수에서 **한 팀에만** 속한다. 그 기수의 수강생(`status != DROPPED`)만 넣을 수 있다. 배정 뒤 하차한 수강생은 팀 명단에 남기고 `dropped: true`로 표시하며, 팀을 수정할 때 그대로 보내도 된다. 하차한 수강생을 그 팀에 새로 넣으면 400 `fields.members` "이 기수의 수강생만 배정할 수 있습니다."다(2026-12-17 PM 결정).
- 차수 기간이 교육 기간 밖이거나 다른 차수와 겹쳐도 막지 않는다(2026-12-17 PM 결정).
- 역할은 자유 입력이다(예: "팀장", "개발", "디자인, 개발", "기획, 개발").
- 팀이 있는 차수는 삭제할 수 없다. 팀을 먼저 삭제한다.

## API (admin)

"admin+" = super_admin, admin. 모든 쓰기는 감사 로그에 남긴다(20번).

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/cohorts/[id]` | 전체 관리자 | 기본 정보(04번 `AdminCohortDetail`) |
| GET | `/api/cohorts/[id]/monitor` | 전체 관리자 | 모니터링. `APPLICATIONS` 권한이 없으면 `recruitment`는 `null` |
| GET | `/api/cohorts/[id]/students` | 전체 관리자 | 수강생 목록 탭. 이메일·전화번호 없음 |
| GET/POST | `/api/cohorts/[id]/assignments` | 조회 전체 / 생성 admin+ | 과제 차수 |
| PATCH/DELETE | `/api/assignments/[id]` | admin+ | 과제 수정·삭제 |
| GET | `/api/assignments/[id]/submissions` | 전체 관리자 | 수강생별 제출 여부 |
| PUT | `/api/assignments/[id]/submissions/[studentId]` | admin+ | 제출 체크·해제 |
| GET | `/api/assignments/[id]/submissions/[studentId]/file` | 전체 관리자 | 제출 파일 다운로드 주소 |
| GET/POST | `/api/cohorts/[id]/team-projects` | 조회 전체 / 생성 admin+ | 팀 프로젝트 차수(팀 포함) |
| PATCH/DELETE | `/api/team-projects/[id]` | admin+ | 차수 수정·삭제 |
| POST | `/api/team-projects/[id]/teams` | admin+ | 팀 추가 |
| PUT/DELETE | `/api/team-projects/[id]/teams/[teamId]` | admin+ | 팀 수정(전체 교체)·삭제 |

## API 스키마 (확정 2026-12-15)

00번 "스키마 표기법". `apps/admin/src/lib/schema/cohort-detail/`. `RiskStudent`·`TodayCohort`·`WeekItem`은 15번.

```ts
type CohortMonitor = {
  cohort: {
    id: Id
    courseCode: string      // 예: 'FE'
    courseName: string
    number: number
    name: string
    status: CohortStatus
    recruitState: RecruitState
    recruitStartAt: IsoDateTime
    recruitEndAt: IsoDateTime
    startDate: IsoDate
    endDate: IsoDate
  }
  dday: { kind: 'RECRUIT_END' | 'START' | 'END'; date: IsoDate; days: number } | null  // days = date − 오늘(KST). 지났으면 음수
  risks: RiskStudent[] | null
  learning: {
    progressRate: number | null
    attendanceRate: number | null
    projectProgress: number | null
    assignmentSubmitRate: number | null
    missingAssignments: number | null
  } | null
  completion: { met: number | null; total: number; completed: number } | null  // completed = status COMPLETED 수
  enrollment: { confirmed: number; total: number } | null   // 수강 확정 현황 (2026-12-26, 옛 이름 linking)
  recruitment: {
    received: number
    reviewed: number
    accepted: number
    rejected: number
    capacity: number        // 정원. 접수율과 함께 보여 준다
    receivedRate: number    // 접수 ÷ 정원 × 100, 정수 반올림
    waiting: { applicationId: Id; name: string; createdAt: IsoDateTime; waitingDays: number }[]  // 미결정(SUBMITTED·REVIEWING) 중 오래된 순 3건. waitingDays = 오늘 − 접수일(KST)
    waitingCount: number    // 미결정 전체 수
  } | null
}
type CohortMonitorDetail = CohortMonitor & {
  today: TodayCohort | null
  week: WeekItem[] | null
  monthlyAttendance: { month: string; rate: number | null }[] | null  // month 'YYYY-MM'
  criteria: OperationSettings    // 20번. 화면의 "위험 기준" 안내 문구에 쓴다
}

type CohortStudent = {
  id: Id
  name: string
  status: StudentStatus     // DROPPED 포함
  attendanceRate: number | null  // 누적. 하차는 하차 시점까지, 개강 전 취소는 null (2026-12-24)
  lateCount: number         // 누적. 하차는 하차 시점까지, 개강 전 취소는 0 (2026-12-24)
  isRisk: boolean           // 진행 중 기수만 판정. 모집·종료 기수와 DROPPED는 false (2026-12-17 PM 결정)
}

type Assignment = {
  id: Id
  round: number
  title: string
  description: string
  dueAt: IsoDateTime
  submittedCount: number    // DROPPED 제외
  studentCount: number      // DROPPED 제외
}
type AssignmentRequest = {
  title: string             // trim 1~50자
  description: string       // trim 0~1000자
  dueAt: IsoDateTime        // 관리자 입력(KST → UTC)
}
type AssignmentSubmissionRow = {
  studentId: Id
  studentName: string
  submitted: boolean
  submittedAt: IsoDateTime | null   // 1차는 관리자가 체크한 시각
  source: 'ADMIN' | 'STUDENT' | null   // STUDENT는 2차
  checkedBy: AdminRef | null
  file: { fileName: string; size: number } | null
}
type UpdateSubmissionRequest = { submitted: boolean }

type TeamProject = {
  id: Id
  round: number
  title: string
  startDate: IsoDate
  endDate: IsoDate
  teams: Team[]             // number 순
}
type TeamProjectRequest = {
  title: string             // trim 1~50자, 예: '1차 팀 프로젝트'
  startDate: IsoDate
  endDate: IsoDate          // >= startDate
}
type Team = {
  id: Id
  number: number
  name: string | null       // 팀 명칭(별명)
  projectName: string | null
  topic: string | null
  repoUrl: string | null
  siteUrl: string | null
  progress: number
  memo: string | null
  members: { studentId: Id; name: string; role: string; dropped: boolean }[]
}
type TeamRequest = {
  name: string | null       // trim 1~30자
  projectName: string | null // trim 1~50자
  topic: string | null      // trim 1~200자
  repoUrl: string | null    // http(s) 주소, 500자 이하
  siteUrl: string | null    // http(s) 주소, 500자 이하
  progress: number          // 진척 0~100 정수, 관리자 입력
  memo: string | null       // 관리자 메모, trim 1~2000자
  members: { studentId: Id; role: string }[]  // 0~20명, 중복 없음. role trim 1~20자
}
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `GET /api/cohorts/[id]/monitor` | | `CohortMonitorDetail` | 404 |
| `GET /api/cohorts/[id]/students` | | `CohortStudent[]` (이름순, 페이지 없음) | 404 |
| `GET /api/cohorts/[id]/assignments` | | `Assignment[]` (차수 순) | 404 |
| `POST /api/cohorts/[id]/assignments` | `AssignmentRequest` | 201 `Assignment` | 400, 404 |
| `PATCH /api/assignments/[id]` | `AssignmentRequest` | `Assignment` | 400, 404 |
| `DELETE /api/assignments/[id]` | | `Ok` | 404, 409 `ASSIGNMENT_HAS_SUBMISSIONS` "제출 기록이 있는 과제는 삭제할 수 없습니다." |
| `GET /api/assignments/[id]/submissions` | | `AssignmentSubmissionRow[]` (DROPPED 제외 전원, 이름순) | 404 |
| `PUT /api/assignments/[id]/submissions/[studentId]` | `UpdateSubmissionRequest` | `AssignmentSubmissionRow` | 404(과제 없음·다른 기수 수강생), 409 `STUDENT_DROPPED` "하차한 수강생입니다.", 409 `SUBMISSION_HAS_FILE` "제출 파일이 있어 해제할 수 없습니다." |
| `GET /api/assignments/[id]/submissions/[studentId]/file` | | `{ url: string; expiresAt: IsoDateTime }` | 404 (제출·파일 없음) |
| `GET /api/cohorts/[id]/team-projects` | | `TeamProject[]` (차수 순) | 404 |
| `POST /api/cohorts/[id]/team-projects` | `TeamProjectRequest` | 201 `TeamProject` | 400, 404 |
| `PATCH /api/team-projects/[id]` | `TeamProjectRequest` | `TeamProject` | 400, 404 |
| `DELETE /api/team-projects/[id]` | | `Ok` | 404, 409 `TEAM_PROJECT_HAS_TEAMS` "팀이 있는 차수는 삭제할 수 없습니다. 팀을 먼저 삭제해 주세요." |
| `POST /api/team-projects/[id]/teams` | `TeamRequest` | 201 `Team` | 400(그 기수 수강생이 아님: `fields.members` "이 기수의 수강생만 배정할 수 있습니다."), 404, 409 `STUDENT_ALREADY_IN_TEAM` "이미 다른 팀에 배정된 수강생이 있습니다." |
| `PUT /api/team-projects/[id]/teams/[teamId]` | `TeamRequest` | `Team` | 위와 같음 |
| `DELETE /api/team-projects/[id]/teams/[teamId]` | | `Ok` | 404 |

- 이미 제출로 체크된 수강생에게 `submitted: true`를 다시 보내면 기존 기록을 그대로 돌려준다(시각을 바꾸지 않음).
- 차수·팀 번호가 동시에 만들어져 겹치면 unique 인덱스(차수)와 조건부 업데이트(팀)로 막고 다시 매긴다(최대 3회). 그래도 겹치면 500이다(새 에러 코드를 만들지 않음, 2026-12-17).

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: admin(`/api/cohorts/[id]/...`, `/api/assignments/...`, `/api/team-projects/...`).
- 출석률·진도율·D-day 같은 계산 값은 응답을 그대로 그린다. FE에서 다시 계산하지 않는다.
- 값이 `null`인 지표는 줄째 그리지 않는다(과제·팀 프로젝트를 쓰지 않는 고객사).
- 과제·차수 삭제와 제출 체크 해제가 409로 막히면 응답 문구를 **오류 토스트**로 보여 준다(2026-12-16 PM 결정). 체크는 원래 상태로 둔다. 모달 안에서 저장하다 난 오류는 모달 안에, 팀원 배정 오류는 팀 등록·수정 페이지의 팀원 줄 아래에 보여 준다(2026-12-25).
- 과제 등록·수정 모달은 닫아도 작성하던 내용을 남긴다(FE 가이드 3.7 "작성하던 내용 보존", 2026-12-25 PM 결정).
- 오류 토스트는 화면 위 가운데에 띄우고 4초 뒤 사라진다(2026-12-24 PM 결정).
- 과제·차수·팀은 삭제하기 전에 확인창을 띄운다: "이 과제를 삭제할까요? 삭제하면 되돌릴 수 없습니다."(차수·팀은 "이 차수를", "이 팀을", 2026-12-24 PM 결정).
- 팀 등록·수정은 모달이 아니라 별도 페이지다: `/cohorts/[id]/team-projects/[teamProjectId]/teams/new`, `/cohorts/[id]/team-projects/[teamProjectId]/teams/[teamId]/edit`(2026-12-25 PM 결정). 권한은 `ASSIGNMENTS`. 차수 하나를 조회하는 API는 만들지 않고 `listTeamProjects`에서 찾는다.
- 팀 프로젝트 탭은 고른 차수를 주소에 둔다(`/cohorts/[id]?tab=team-projects&round=1`). 팀 페이지에서 저장·취소하면 보던 차수로 돌아간다. `round`가 없거나 그 차수가 없으면 가장 최근 차수를 보여 준다(2026-12-25).
- 차수 삭제 버튼은 탭이 아니라 차수 수정 모달의 왼쪽 아래(저장·취소의 반대쪽)에 둔다(2026-12-25 PM 결정). 확인은 같은 모달의 내용을 바꿔서 받고, 409면 모달을 닫고 오류 토스트를 띄운다.
- 수업 과제와 팀 프로젝트 탭은 처음에 가장 최근 차수를 보여 준다(2026-12-24 PM 결정).
- 수강생 목록에는 줄 링크와 화살표 대신 다른 목록과 같은 "상세 보기" 버튼을 둔다. 수강생 상세(ADM-10, #156)를 만들 때 함께 넣는다(2026-12-26 PM 결정).

## 완료 기준

- [ ] 탭 기본값은 수강생 목록이고, `?tab=assignments`로 새로고침해도 수업 과제 탭이 열린다.
- [ ] 권한이 기본값일 때 manager로 조회하면 `recruitment`가 `null`이고 수강생 목록 응답에 이메일·전화번호가 없다. 모든 쓰기 API는 403.
- [ ] 진행 중 기수에서도 지원 내역(접수·검토·합격·불합격·접수율)이 보인다.
- [ ] 정원 30명, 신청 36건(접수 12·검토 중 3·확정 대기 6·수강 확정 9·불합격 6) → 접수 36, 검토 24, 합격 15, 수강 확정 현황 9/15, 접수율 120%.
- [ ] 수업 100일 중 18일이 끝났으면 진도율 18%. 휴강은 양쪽에서 빠진다.
- [ ] 수강생 28명, 마감 지난 과제 2개, 제출 54건 → 제출률 96%, 미제출 2. 마감 전 과제는 계산에 들어가지 않는다.
- [ ] 과제·팀이 하나도 없으면 제출률·미제출·프로젝트 진척이 `null`이고 화면에 보이지 않는다.
- [ ] 같은 차수에서 한 수강생을 두 팀에 넣으면 409. 다른 차수에서는 가능하다.
- [ ] 파일이 있는 제출 체크를 해제하면 409이고 화면에는 오류 토스트가 뜨며 체크가 유지된다. 파일 주소는 5분 뒤 만료된다.
- [ ] "기수 수정" 버튼은 `COHORTS_EDIT` 권한이 없으면 보이지 않는다.
- [ ] 같은 기수의 숫자가 대시보드 카드와 기수 상세에서 같다.

## TBD

없음(2026-12-15). 수강생의 과제 제출은 2차이며, 시작할 때 수강 확정 동의(16번)의 수집 항목에 제출 파일을 넣고 약관 버전을 올린다.
