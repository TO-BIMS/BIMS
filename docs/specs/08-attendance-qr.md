# 08. QR 출결

> 출처: 콘텐츠 기획서 7.2, 6.5, 8장, 13.4 · 개발 가이드 15장. 데이터: 01번 `schedules`, `cohort_qr`, `attendances`.
> QR 페이지는 설치형 앱이 아니라 `qr.bims.kr` 웹페이지이며, 정부 출결 앱을 대신하는 **모의 구현**이다. 데모의 목표는 `스캔 → 서버 시간 판정 → 관리자 화면 자동 반영`을 보여 주는 것이다. 위치·기기 검증은 하지 않는다.

## 범위

- 1차: 기수별 **상시 QR**(시간 제한 없음), qr 루트 페이지 표시·스캔, 스캔 순서 + 서버 시간 판정·기록, 관리자 출결 화면 자동 갱신, 미확인 목록·수정
- 제안(1차 범위 아님, 요청 없으면 만들지 않음): 기수 QR 재발급. QR 유출은 실제 운영 단계의 예외 상황으로 분류
- 제외: 시간 구간별 입실/퇴실 QR, 수동 QR(조퇴·추가 퇴실), QR 주기 갱신, 위치·기기 검증, 정부 API 연동

## 시간 원칙 (MUST)

- 모든 판단은 **서버가 요청을 받은 시각 `now`**. 요청 본문·쿼리에 시각 값을 받지 않는다.
- "오늘" = `now`의 `Asia/Seoul` 날짜. 일정 시각은 UTC로 저장, 표시만 KST.

## 상시 QR

- 기수마다 `cohort_qr` 문서 1개(`cohortId` unique, `token` 추측 불가). 기수 생성 시 만든다(없으면 첫 조회 때 생성).
- 시간 제한이 없다. `qrPayload`는 `${QR_BASE_URL}/?t=<token>` 형식의 문자열로 확정한다(휴대폰 기본 카메라로 찍어도 qr 페이지가 열린다). 스캔 API는 이 문자열 전체를 받고, 서버가 `t` 값을 꺼내 조회한다. `QR_BASE_URL`이 없는 환경(Preview)에서는 요청이 들어온 qr 앱 주소로 만든다(2026-12-17).
- 재발급은 제안 단계(1차에서 만들지 않음). 만든다면 새 `token`으로 교체 → 이전 QR 스캔은 410.

## API (qr 앱)

`GET /api/qr/me` (회원 인증)

1. `requireMember`. 회원과 연결된 수강생(`userId = me`, `status != DROPPED`) 조회. 없으면 `{ state: 'NOT_STUDENT' }`.
2. 수강생의 기수마다 `cohort_qr`과 오늘 CLASS 일정(없으면 null), 오늘 내 출결을 담아 응답.

응답은 아래 "API 스키마"의 `QrMe`.

`POST /api/qr/scan` (회원 인증), 요청 `{ payload: string }`

1. `requireMember`, 스캔 요청 횟수 제한(회원당 1분 10회, `QR_SCAN_RATE_LIMIT`, 키 `QR_SCAN:<userId>`, 기록은 `public_form_rate_limits`. 초과면 429 `RATE_LIMITED`, 00번 "공개 POST 보호"와 같은 응답).
2. `payload`로 `cohort_qr` 조회. 없거나 재발급으로 바뀐 토큰 → 410 "유효하지 않은 QR입니다".
3. 회원과 연결된, 그 기수의 수강생(`status != DROPPED`) 찾기. 없으면 403 "이 기수의 수강생이 아닙니다".
4. 그 기수의 **오늘(KST) CLASS 일정**(휴강 제외) 찾기. 없으면 409 "오늘은 수업이 없습니다". 하루 여러 개면 `now`에 가장 가까운 일정: 수업 시간 범위(시작~종료)까지의 거리로 재고, 진행 중이면 0이다(시작 시각만 재면 오전 수업 직후 퇴실 스캔이 오후 수업 입실로 기록되기 때문, 2026-12-17). QR 화면의 오늘 수업도 같은 기준.
5. `attendances (scheduleId, studentId)` upsert 후 판정:

| 기존 기록 | 조건 | 결과 |
| --- | --- | --- |
| 없음 (첫 스캔) | `now < startAt` | `checkInAt = now`, `entryResult: PRESENT` |
| 없음 (첫 스캔) | `now >= startAt` | `checkInAt = now`, `entryResult: LATE` (유예 없음) |
| 입실만 (두 번째 스캔) | `now < endAt` | `checkOutAt = now`, `exitResult: EARLY_LEAVE` |
| 입실만 (두 번째 스캔) | `now >= endAt` | `checkOutAt = now`, `exitResult: CHECKED_OUT` |
| 입실·퇴실 모두 있음 | - | 409 "오늘 출결이 이미 끝났습니다" |

6. `source: QR`. 응답은 아래 "API 스키마"의 `ScanResponse`.
7. 동시에 두 번 스캔해도 결과가 꼬이지 않게 조건부 업데이트(`checkInAt` 없음 조건 등)로 처리한다. 같은 수강생이 두 기기로 동시에 첫 스캔을 보내면 기록은 1건이고, 늦게 도착한 요청은 두 번째 스캔으로 판정한다(수업 중이면 조퇴). 드문 경우라 따로 막지 않는다 (2026-12-27 PM 결정, #485).

판정은 순수 함수 `judgeScan(existing, schedule, now)`로 분리해 테스트한다.

## finalStatus 계산

`computeFinalStatus(att, schedule, now)`. 관리자가 확정한 값(`source: ADMIN`)이 있으면 우선. 확정한 뒤 수강생이 스캔해도 입실·퇴실 시각과 판정만 기록하고 확정값과 `source`는 그대로 둔다(예: 공결 유지, 2026-12-17).

- 예약 작업이 없으므로(00번) 미확인은 **조회할 때 계산**한다. 출결 문서가 없는 수강생도 `att = null`로 이 함수를 거친다. 관리자 출결 화면·미확인 목록·보고서·대시보드는 모두 이 함수 하나를 쓴다.
- 스캔·관리자 수정 때 저장하는 `finalStatus`는 그 시점 결과다. 응답에 저장값을 그대로 내보내지 않는다.

| 조건 | finalStatus |
| --- | --- |
| 입실 없음, `now >= endAt` | UNCONFIRMED (결석 아님) |
| 입실 있음, 퇴실 없음, 그날(KST)이 지남 | UNCONFIRMED (퇴실 없음. 자정 기준 고정, 2026-12-22 PM 결정) |
| exitResult = EARLY_LEAVE | EARLY_LEAVE |
| entryResult = LATE, 퇴실 정상 | LATE |
| entryResult = PRESENT, 퇴실 정상 | PRESENT |
| 진행 중 | 현재까지 결과 표시 |

ABSENT, EXCUSED는 관리자만 설정한다.

## 출결 관리 (admin)

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/attendances/options` | 전체 관리자 | `?cohortId=&date=` 그 기수의 그날 수업 일정. 과정·기수 선택 목록은 캘린더(ADM-06)와 같이 04번 `GET /api/cohorts`를 쓴다(2026-12-16) |
| GET | `/api/attendances` | 전체 관리자 | `?scheduleId=`(일정 하나의 현황) |
| GET | `/api/attendances/unconfirmed` | 전체 관리자 | 미확인 목록 |
| PUT | `/api/attendances` | 전체 관리자 | `{ scheduleId, studentId, finalStatus, reason }` → 출결 문서가 없으면 만들고 있으면 고친다. `source: ADMIN`, `history` 추가 |

- **출결 현황(ADM-11)은 과정 → 기수 → 날짜를 골라 하루치 출결을 보고 고치는 화면**이다 (2026-12-16 PM 결정).
  - **과정 → 기수**: 캘린더(ADM-06)와 같은 선택 상자 2개. 끝난 기수도 고를 수 있다. 처음 들어오면 진행 중 기수 가운데 개강일이 가장 늦은 기수가 골라져 있고, 진행 중 기수가 없으면 "과정과 기수를 선택해 주세요."만 보인다.
  - **날짜**: 기본값은 **오늘**(KST). 지난 날짜를 고르면 그날의 출결 기록이 보인다. 내일부터는 고를 수 없다.
  - 그날 수업이 없으면 표 대신 "이 날짜에는 수업이 없습니다.", 휴강이면 "휴강한 수업입니다."를 보여 준다. 하루에 수업이 2개 이상일 때만 수업 선택 상자를 하나 더 보인다.
  - **수정**: 표의 맨 오른쪽 칸에 수강생마다 "수정" 버튼. 누르면 고른 날짜의 **출결 수정 모달**이 열린다. 날짜와 수강생 이름, 지금 결과를 보여 주고, 결과(출석 / 지각 / 조퇴 / 결석 / 공결)와 사유(필수, 200자)를 입력해 `PUT /api/attendances`로 저장한다. 미확인 목록(ADM-12), 수강생 상세의 출결 기록(ADM-10)과 **같은 모달**이며 컴포넌트 하나를 함께 쓴다(먼저 만드는 사람이 `apps/admin/src/components/ui/attendance-edit-modal.tsx`에 만든다). 적은 사유는 수강생 상세의 출결 기록에 코멘트로 보인다(07번). 모달을 닫아도 작성하던 내용은 수업과 수강생마다 남는다(FE 가이드 3.7 "작성하던 내용 보존", 2026-12-25 PM 결정). 입실·퇴실 시각은 고치지 않는다. 아직 시작하지 않은 수업이면 버튼이 비활성이다.
- **미확인 출결(ADM-12)** (2026-12-22 PM 결정)
  - **필터 3개**: 과정(기본 "모든 과정") → 기수(기본 "모든 기수", 과정을 고르기 전에는 비활성) → 미확인 사유(전체 / 입실 없음 / 퇴실 없음). 처음에는 모든 기수의 미확인이 보여 대시보드의 미확인 출결 수와 같다. API는 `cohortId` 없이 한 번 부르고, 과정·기수·사유는 받은 목록에서 거른다(과정은 04번 `GET /api/cohorts`의 `courseId`로 찾는다).
  - **표**: 이름, 기수, 수업일, 미확인 사유, 처리. 모두 미확인이므로 "상태" 칸은 두지 않는다. 미확인 사유는 `reason`이 `NO_CHECK_IN`이면 "입실 없음", `NO_CHECK_OUT`이면 "퇴실 없음"이다. 처리 칸에는 "확정" 버튼과 그 오른쪽에 "수강생 정보 >" 버튼을 둔다. "수강생 정보"는 연락처를 확인하러 수강생 상세(ADM-10, `/students/[id]`)로 가며 `STUDENTS_VIEW` 권한(21번)이 있을 때만 보인다. 이름은 링크로 만들지 않는다.
  - **모달**: 출결 수정 모달을 함께 쓰되 제목은 "출결 확정"이고, "지금 결과" 자리에 미확인 사유를 보여 준다. 결과는 조퇴를 포함한 5개 그대로다. 입실만 하고 일찍 간 수강생을 조퇴로 확정할 수 있어야 하기 때문이다.
- 그래프와 기간 표는 두지 않는다 (2026-12-16 PM 결정). 월별 출석률 그래프는 기수 상세(19번), 진행 중 기수의 금일 출결 요약은 대시보드(15번), 수강생 × 날짜 표는 보고서(14번)에 있다.
- **자동 반영 (MUST)**: 출결 현황 화면은 **날짜가 오늘일 때** TanStack Query `refetchInterval`(예: 5초)로 갱신하고, 마지막 갱신 이후 새로 들어온 기록을 강조 표시한다. Vercel 환경이라 WebSocket·SSE 대신 폴링을 쓴다. 지난 날짜에서는 자동 갱신과 "N초 전 갱신" 표시가 없고, 수정한 뒤에만 다시 불러온다.
- 출결이 없는 수강생도 "기록 없음"으로 보이게 수강생 목록과 합쳐 응답한다. DROP 제외. 수강생 정보는 **이름과 id만**(manager도 쓰는 화면).

## API 스키마 (확정 2026-12-11)

00번 "스키마 표기법". `FinalStatus` 등 enum은 admin·qr이 함께 쓰므로 `@repo/db/schemas/attendance/`, 나머지는 각 앱 `src/lib/schema/attendance/`.

```ts
type EntryResult = 'PRESENT' | 'LATE'
type ExitResult = 'CHECKED_OUT' | 'EARLY_LEAVE'
type ScanResult = 'PRESENT' | 'LATE' | 'EARLY_LEAVE' | 'CHECKED_OUT'
type FinalStatus = 'PRESENT' | 'LATE' | 'EARLY_LEAVE' | 'ABSENT' | 'EXCUSED' | 'UNCONFIRMED'
type AttendanceSource = 'QR' | 'ADMIN' | 'EXTERNAL'
```

### qr

```ts
type QrMe = {
  state: 'ACTIVE' | 'NOT_STUDENT'
  serverTime: IsoDateTime   // 화면의 "서버 기준" 표시용
  cohorts: {                // NOT_STUDENT면 []
    cohortId: Id
    cohortName: string
    qrPayload: string       // `${QR_BASE_URL}/?t=<token>`
    today: { scheduleId: Id; title: string; startAt: IsoDateTime; endAt: IsoDateTime } | null
    myAttendance: {
      checkInAt: IsoDateTime | null
      entryResult: EntryResult | null
      checkOutAt: IsoDateTime | null
      exitResult: ExitResult | null
    } | null                // 오늘 기록이 없으면 null
  }[]
}

type ScanRequest = { payload: string }  // 1~500자. strict: 다른 필드(시각 등)가 있으면 400

type ScanResponse = {
  cohortName: string
  result: ScanResult
  at: IsoDateTime           // 이번 스캔의 서버 시각
  checkInAt: IsoDateTime    // 퇴실 화면에서 입실 결과를 작게 보여 줄 때 쓴다
  entryResult: EntryResult
}
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `GET /api/qr/me` | | `QrMe` | 401 |
| `POST /api/qr/scan` | `ScanRequest` | `ScanResponse` | 400, 401, 410 `INVALID_QR` "유효하지 않은 QR입니다.", 403 `NOT_COHORT_STUDENT` "이 기수의 수강생이 아닙니다.", 409 `NO_CLASS_TODAY` "오늘은 수업이 없습니다.", 409 `ATTENDANCE_DONE` "오늘 출결이 이미 끝났습니다.", 429 |

### admin

```ts
type AttendanceOptions = {
  schedules: { id: Id; title: string; startAt: IsoDateTime; endAt: IsoDateTime; canceledAt: IsoDateTime | null }[]
  // 그 기수의 date(기본 오늘, KST) CLASS 일정. 시작 시각 순, 수업이 없으면 []
}
type AttendanceOptionsQuery = { cohortId: Id; date?: IsoDate }

type AttendanceRow = {
  studentId: Id
  studentName: string       // 수강생 정보는 이름과 id만 (manager도 보는 화면)
  attendanceId: Id | null   // null = 기록 없음
  checkInAt: IsoDateTime | null
  entryResult: EntryResult | null
  checkOutAt: IsoDateTime | null
  exitResult: ExitResult | null
  finalStatus: FinalStatus | null   // null = 기록 없음이고 아직 판정 전(수업 전·진행 중)
  source: AttendanceSource | null
  updatedAt: IsoDateTime | null     // 이 값이 직전 응답의 serverTime보다 크면 "새로 들어온 기록"으로 강조
}
type ScheduleAttendance = {
  schedule: { id: Id; cohortId: Id; cohortName: string; title: string; startAt: IsoDateTime; endAt: IsoDateTime; canceledAt: IsoDateTime | null }
  rows: AttendanceRow[]     // DROP 제외 수강생 전원, 이름순
  serverTime: IsoDateTime
}

type UnconfirmedItem = {
  attendanceId: Id | null
  studentId: Id
  studentName: string
  cohortId: Id
  cohortName: string
  scheduleId: Id
  date: IsoDate
  startAt: IsoDateTime
  reason: 'NO_CHECK_IN' | 'NO_CHECK_OUT'
}

type UpdateAttendanceRequest = {
  scheduleId: Id
  studentId: Id
  finalStatus: Exclude<FinalStatus, 'UNCONFIRMED'>
  reason: string            // trim 1~200자 (history에 남는다)
}
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `GET /api/attendances/options` | `AttendanceOptionsQuery` | `AttendanceOptions` | 400, 404 |
| `GET /api/attendances` | `{ scheduleId: Id }` | `ScheduleAttendance` | 404 |
| `GET /api/attendances/unconfirmed` | `{ cohortId?: Id }` | `UnconfirmedItem[]` (날짜 내림차순. `cohortId`가 없으면 모든 기수의 끝난 수업 전부, 휴강 제외, 2026-12-17) | |
| `PUT /api/attendances` | `UpdateAttendanceRequest` | `AttendanceRow` | 400, 404, 409 `CLASS_NOT_STARTED` "아직 시작하지 않은 수업입니다.", 409 `STUDENT_DROPPED` "하차한 수강생입니다."(휴강·수업이 아닌 일정, 그 기수 수강생이 아니면 404 공통 문구, 2026-12-17) |

## qr 페이지 (루트 `/` 하나)

| 상태 | 표시 |
| --- | --- |
| 로그인 안 됨 | proxy가 web 로그인으로 보냄 |
| NOT_STUDENT | "수강을 확정한 수강생만 이용할 수 있습니다" + "합격 안내 메일의 초대 링크에서 수강을 확정하면 이용할 수 있습니다." + "홈으로"(web) 버튼 하나 |
| ACTIVE | 기수별 카드: 출결 QR(항상), 오늘 수업 시간(없으면 "오늘은 수업이 없습니다"), 오늘 내 출결 상태, "QR 스캔하기" 버튼 |
| 스캔 | 같은 페이지의 카메라 레이어 → `POST /api/qr/scan` → 결과(출석·지각·조퇴·퇴실 + 서버 시각) 또는 거절 사유 표시, 카드의 내 출결 상태 갱신 |

- 퇴실 후: 입실과 퇴실(조퇴) 결과를 뱃지 두 개로 나란히("출석 09:58" "퇴실 18:03" + "서버 기준 시각") (2026-12-27 PM 결정).
- QR과 "QR 스캔하기" 버튼은 퇴실 후와 수업 없는 날에도 막지 않는다. 하루에 수업이 두 번이면 다음 입실이 막힐 수 있기 때문이다 (2026-12-27 PM 결정).
- 라이브러리: 읽기 `qr-scanner`, 그리기 `qrcode.react`. qr 앱에만 설치한다 (2026-12-27 PM 결정).
- QR을 읽는 즉시 카메라 레이어를 닫고 요청을 한 번 보낸다. 응답이 올 때까지 "QR 스캔하기" 버튼은 "기록 중…"으로 바뀌고 눌리지 않는다 (2026-12-27 PM 결정).
- 출결 QR 가운데에는 T/O 마크(`packages/ui/src/assets/images/to-mark.svg`, `@repo/ui`의 `LOGO_MARK_SRC`)를 넣는다 (2026-12-27 PM 결정).
- QR 하나를 읽으면 요청은 한 번만 보내고 자동으로 다시 보내지 않는다. 두 번 가면 입실 직후 조퇴로 기록된다. 성공과 실패 모두 `/api/qr/me`를 다시 불러온다.
- 스캔 성공 문구: "출석 처리됐습니다"(지각·조퇴·퇴실도 같은 형식) + "09:58 · 서버 기준 시각". 거절은 서버 문구 그대로.
- 주소의 `?t=` 값만으로는 출결을 기록하지 않는다. 휴대폰 기본 카메라로 찍으면 페이지만 열린다.
- 스캔 모드 문구: "PC 화면의 QR을 네모 안에 맞춰 주세요", `닫기`.
- 카메라 권한 거부: "카메라를 사용할 수 없습니다" + "브라우저 설정에서 이 사이트의 카메라 접근을 허용한 뒤 다시 시도해 주세요.", `다시 시도`(권한 재요청) · `닫기`.
- 레이아웃: 간단한 헤더(로고, "QR 출결", 닉네임/로그인 버튼), web과 같은 푸터(공통 컴포넌트는 `packages/ui`), 데모 안내 배너.

별도 라우트를 만들지 않는다. 안내: "PC에서 이 페이지를 열고, 휴대폰으로 같은 페이지에 접속해 스캔하세요".

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: qr(`/api/qr/me`, `/api/qr/scan`), admin(`/api/attendances/...` 등 위 "출결 관리" 표).
- **이 명세 API 표의 BE(qr·admin)는 모두 dev에 있다(#186, 2026-12-17).** 새 FE 작업은 MSW 없이 이 BE 코드에 맞춘다. 보고서·대시보드의 출결 계산은 admin `computeFinalStatus`(`lib/utils/attendance/`)를 쓴다.
- qr에는 Better Auth 핸들러가 없다. 로그인은 web 실서버로 하고, MSW는 `/api/qr/*` 중 BE가 없는 것만 가로챈다.
- 스캔 판정(`judgeScan`)과 `finalStatus` 계산은 서버 몫이다. FE와 MSW 핸들러는 응답 값을 그대로 그리고, 판정 로직을 FE에 옮겨 만들지 않는다.

## 완료 기준 (Vitest, now 주입)

- [ ] 수업 09:00~18:00 KST: 08:59:59 첫 스캔 → PRESENT, 09:00:00 첫 스캔 → LATE.
- [ ] 입실 후 17:59:59 두 번째 스캔 → EARLY_LEAVE, 18:00:00 → CHECKED_OUT.
- [ ] 세 번째 스캔 → 409.
- [ ] 오늘 수업이 없는 기수 스캔 → 409 "오늘은 수업이 없습니다".
- [ ] 다른 기수 QR 스캔 → 403. 없는 토큰 → 410.
- [ ] 요청에 시각 값을 넣어도 판정이 바뀌지 않는다(스키마에서 거부).
- [ ] 스캔 후 관리자 출결 화면이 새로고침 없이 몇 초 안에 결과를 보여 준다.
- [ ] 지난 날짜를 고르면 그날 기록이 보이고, "수정"으로 바꾼 결과와 사유가 저장된다(출처는 관리자 수정).
- [ ] DROP 수강생은 QR 조회·스캔 모두 제외.
- [ ] QR 스캔이 성공해 출결 결과를 받으면 `trackEvent('qr_scan')`를 보낸다(판정 결과만 값으로 허용, 학생 정보 없음).

## TBD

없음(2026-12-11 확정). 관리자 화면 갱신 간격 5초(`ATTENDANCE_REFETCH_MS`), 하루에 수업이 여러 개면 `now`에 가장 가까운 일정, 출석률 계산식은 14번.
