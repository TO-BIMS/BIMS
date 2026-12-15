# 15. 대시보드

> 출처: 콘텐츠 기획서 6.7. 1차 블록은 아래 "1차 블록"으로 확정(2026-12-11). 담당 팀원(김효경)이 추가 블록을 제안하면 PM과 논의 후 추가한다..

## 원칙

- "오늘 관리자가 해야 할 일"을 먼저 보여 준다.
- 블록마다 API를 따로 두어(`GET /api/dashboard/<block>`) 블록 단위로 추가·제거할 수 있게 한다.
- "오늘"은 `Asia/Seoul` 기준 날짜 경계로 계산.

## 1차 블록 (확정)

| 블록 | 데이터 | 보는 역할 |
| --- | --- | --- |
| 오늘 현황 | 오늘 CLASS 일정, 출석·지각·미확인 인원, 실시간 체크인 수 | 전체 |
| 처리 대기 | 미확인 출결 수, `SUBMITTED` 신청 수, `OPEN` 문의 수 | 전체 |
| 위험 신호 | 기준 미달 수강생(출석률 80% 미만 또는 연속 결석 2일 이상, 14번과 같은 함수) | 전체 |
| 이번 주 일정 | 이번 주(월~일, KST) 일정 | 전체 |
| 기수별 출석률 추이 | 진행 중 기수의 주별 출석률(선 차트) | admin+ |

- 차트: **Recharts**.
- manager는 앞의 4개 블록만 본다.

## API 스키마 (확정 2026-12-11)

00번 "스키마 표기법". `apps/admin/src/lib/schema/dashboard/`. 블록마다 API 하나, 요청 파라미터 없음(서버 시각 기준).

```ts
type TodayBlock = {
  date: IsoDate             // 오늘(KST)
  classes: {
    scheduleId: Id
    cohortId: Id
    cohortName: string
    title: string
    startAt: IsoDateTime
    endAt: IsoDateTime
    total: number           // DROP 제외 수강생 수
    present: number         // entryResult PRESENT
    late: number            // entryResult LATE
    earlyLeave: number      // exitResult EARLY_LEAVE
    checkedOut: number      // exitResult CHECKED_OUT
    noRecord: number        // 입실 기록 없음 (수업 끝나면 미확인)
  }[]                       // 휴강 제외, startAt 순
}

type PendingBlock = {
  unconfirmedAttendance: number   // 08번 미확인 목록 수
  submittedApplications: number   // status SUBMITTED
  openInquiries: number           // status OPEN
}

type RiskBlock = {
  students: {
    studentId: Id
    name: string
    cohortId: Id
    cohortName: string
    attendanceRate: number | null // 개강일~어제 기준, 14번 calcAttendanceRate
    consecutiveAbsences: number   // 최근 연속 결석 일수
    lateEarlyCount: number        // 누적 지각+조퇴
    level: 'ALERT' | 'CAUTION'    // ALERT = 기준 미달, CAUTION = 지각·조퇴 3의 배수 직전
    reasons: ('LOW_RATE' | 'CONSECUTIVE_ABSENCE' | 'NEAR_LATE_THRESHOLD')[]
  }[]                       // 진행 중 기수만, ALERT 먼저, 그다음 출석률 오름차순
}

type WeekBlock = {
  from: IsoDate             // 이번 주 월요일(KST)
  to: IsoDate               // 일요일
  schedules: Schedule[]     // 04번 Schedule, 휴강 포함(canceledAt 표시)
}

type AttendanceTrendBlock = {
  cohorts: {
    cohortId: Id
    cohortName: string
    weeks: { weekStart: IsoDate; rate: number | null }[]  // 개강 주부터 이번 주까지, 수업 없는 주는 null
  }[]                       // 진행 중 기수
}
```

| 엔드포인트 | 권한 | 응답 |
| --- | --- | --- |
| `GET /api/dashboard/today` | 전체 관리자 | `TodayBlock` |
| `GET /api/dashboard/pending` | 전체 관리자 | `PendingBlock` |
| `GET /api/dashboard/risks` | 전체 관리자 | `RiskBlock` |
| `GET /api/dashboard/week` | 전체 관리자 | `WeekBlock` |
| `GET /api/dashboard/attendance-trend` | admin+ | `AttendanceTrendBlock` (manager는 403) |

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: admin(`/api/dashboard/<block>`). 블록마다 BE 여부를 따로 확인한다. 같은 화면 안에서 어떤 블록은 실서버, 어떤 블록은 MSW일 수 있다.

## 2차 이후 후보 블록 (참고)

| 블록 | 데이터 | 보는 역할 |
| --- | --- | --- |
| 출결 지표(추가) | 요일별 결석 분포 | admin+ |
| 위험 신호(세부) | 기수·개인별 추이, 주의 단계 목록 | 전체 |
| 수강생 현황 | 재적·휴학·하차·수료 인원, 하차율 | admin+ |
| 인증 현황 | 인증/미인증 수와 목록, 개강 임박 강조 | admin+ |
| 모집 파이프라인 | 접수 → 합격·불합격 → 연동 단계별 인원 | admin+ |
| 보고 | 이번 달 내보내기 여부, 마지막 내보내기 시각 | admin+ |
| 시스템 | 최근 감사 로그, 계정 활동 | super_admin (3차) |

## TBD

없음(2026-12-11 확정).
