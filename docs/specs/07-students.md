# 07. 수강생 관리 · DROP

> 출처: 콘텐츠 기획서 6.4, 4.3. 데이터: 01번 `students`, `invite_codes`.

## 범위

- 1차: 부트캠프 전체 수강생 목록(기수 필터)·상세, 인증/미인증 표시, 코드 상태·재발급·연결 해제(06번), 상태 변경(재적·휴학·수료), DROP, 관리자에 의한 정보 수정
- 1차 추가 (2026-12-16 PM 결정): 수강생 상세의 출결 요약·전체 출결 기록, 관리자 메모(특이사항)
- 3차: 개인정보 파기 기능(super_admin 전용, 상세 TBD)

## 수강생 정보

| 항목 | 출처 | 수정 |
| --- | --- | --- |
| 이름 | 신청서 | 관리자만 |
| 이메일 | 신청서 | 관리자만 |
| 전화번호 | 계정 연동 페이지 | 관리자만 |
| 성별 | 계정 연동 페이지 | 관리자만 |

주소는 받지 않는다. 수강생 본인은 연동 이후 어떤 정보도 바꿀 수 없다. 정정은 관리자가 외부 연락으로 확인 후 수정한다.

## 목록 표시

- 인증 / 미인증 (`userId` 유무)
- 코드 상태: 유효(만료일) / 만료 / 사용됨 / 무효 — 최신 코드 기준으로 계산
- 상태: 재적 / 휴학 / 수료 / DROP
- 메일 미전송: 최신 코드가 유효한데 초대 메일이 가지 않았으면(`inviteEmailFailed`) 목록에는 "메일 미전송" 뱃지, 상세에는 재발송 안내를 보여 준다 (2026-12-26 PM 결정)
- 필터: 기수, 상태, 인증 여부. 검색: 이름·이메일. 코드 상태 필터와 엑셀 내보내기는 두지 않는다. 수강생 명단 Excel은 보고서(14번)에서 받는다 (2026-12-26 PM 결정)
- 이 목록(ADM-09)은 **모든 기수의 수강생**을 보여 준다. 기수 하나의 수강생만 보는 목록은 기수 상세(19번, ADM-22)의 탭이다(2026-12-15).

## API (admin)

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/students` | admin+ | `?cohortId=&status=&linked=&q=` |
| GET | `/api/students/[id]` | admin+ | 상세 + 코드 이력 + 상태 이력 + 관리자 메모 |
| GET | `/api/students/[id]/attendance` | admin+ | 출결 요약 + 전체 출결 기록(페이지). `?page=&limit=` (2026-12-16) |
| POST | `/api/students/[id]/memos` | admin+ | 관리자 메모 추가 `{ content }` (2026-12-16) |
| DELETE | `/api/students/[id]/memos/[memoId]` | admin+ | 관리자 메모 삭제 (2026-12-16) |
| PATCH | `/api/students/[id]` | admin+ | `{ name?, email?, phone?, gender? }`. 성별 변경은 화면에서 경고창 확인 후 전송, `statusHistory`와 별도로 `infoHistory`에 변경 이력 기록 |
| POST | `/api/students/[id]/status` | admin+ | `{ to: 'ENROLLED' | 'ON_LEAVE' | 'COMPLETED', reason? }` |
| POST | `/api/students/[id]/drop` | admin+ | `{ type: 'PRE_START' | 'DROP_OUT', reason }` |
| POST | `/api/students/[id]/invite` | admin+ | **초대 코드 재발송**: 이전 코드 무효 + 새 코드 + 새 초대 링크 메일 발송(06번, 13번). 확인창 "OOO@…로 새 초대 링크가 발송됩니다". 그 수강생의 가장 최근 코드가 만들어진 지 60초가 안 됐으면 아무것도 바꾸지 않고 429 (2026-12-25 PM 결정). 제한은 수강생마다 따로 세고 합격 승인에는 없다. 가장 최근 코드의 메일이 가지 않았으면(`emailFailedAt` 있음) 제한하지 않는다 (2026-12-26 PM 결정) |
| POST | `/api/students/[id]/unlink` | admin+ | 06번 |
| POST | `/api/students/[id]/restore` | admin+ | 하차 복귀(아래 "하차 복귀"). DROPPED가 아니면 409 |

## 수료 처리

- 수료(`COMPLETED`)는 관리자가 상태 변경 API로 바꾼다. 기수가 끝나도 자동으로 바뀌지 않는다(00번 "예약 작업 없음").

## 수강생 상세의 출결과 메모 (2026-12-16 PM 결정)

ADM-10 수강생 상세에 아래 네 가지를 더한다. 화면과 API 모두 admin 이상만 쓴다(수강생 상세와 같음).

- **기수 뱃지**: "FE 16"처럼 `cohortBadge`(`<과정 code> <기수 number>`, 09번과 같은 규칙)를 보여 주고, 누르면 그 기수의 상세(ADM-22, `/cohorts/[id]`)로 이동한다.
- **출결 요약**: 이 수강생이 이 기수에서 기록한 값만 보여 준다. 출석률, 수업일수, 출석·지각·조퇴·결석·공결·미확인 일수.
  - 기간은 개강일부터 **어제까지**(종료 기수는 수료일까지), 휴강 제외. 19번 "누적 출석률"과 같은 기간이고 출석률은 14번 `calcAttendanceRate`로 계산한다(미확인은 결석으로 계산). 그래서 기수 상세의 수강생 목록에 보이는 출석률과 같다.
  - 수업일수가 0이면 출석률은 "-". 하차(`DROP_OUT`)한 수강생은 하차 시점까지의 수업으로 계산한다(아래 "하차한 수강생의 출결"). 개강 전 취소는 계산하지 않고 "개강 전 취소한 수강생은 출석률을 계산하지 않습니다."를 보여 준다(2026-12-24 PM 결정).
- **전체 출결 기록 표**: 이미 시작한 수업을 최근 날짜부터 한 줄씩, 페이지당 20개. 휴강은 뺀다. 하차한 수강생은 하차 처리한 시각 전에 시작한 수업까지 나온다(2026-12-24 PM 결정). 복귀한 수강생은 하차 기간 수업도 그대로 계산한다(미확인 → 결석. 기수 상세·대시보드와 같은 함수라 출석률이 같아야 한다, 2026-12-17).
  - 열: 날짜, 수업 시간, 입실 시각, 입실 결과, 퇴실 시각, 퇴실 결과, 최종 결과(출석 / 지각 / 조퇴 / 결석 / 공결 / 미확인, 진행 중이면 "-"), 출처, 맨 오른쪽 "수정" 버튼.
  - **수정**: 출결 현황(ADM-11)과 **같은 모달, 같은 API**(`PUT /api/attendances`, 08번). 저장하면 표와 출결 요약을 다시 불러온다. 하차한 수강생은 버튼이 비활성이고, `ATTENDANCE` 권한(21번)이 없으면 버튼을 숨긴다 (2026-12-26 PM 결정).
  - **코멘트**: 관리자가 수정하면서 적은 사유를 그 줄 바로 아래에 "관리자 OOO의 코멘트"로 보여 준다(결과 변경 전 → 후, 사유, 수정 시각). 여러 번 고쳤으면 최신순으로 모두 보여 준다. 출결 현황과 미확인 목록에서 고친 것도 똑같이 보인다. 사유가 없는 수정 기록은 코멘트로 보여 주지 않는다.
- **관리자 메모**: 출결과 관계없이 이 수강생의 특이사항을 적는 칸. 1~1000자, 최신순으로 작성자 이름과 작성 시각을 함께 보여 준다.
  - 추가와 삭제만 있다. 고칠 때는 지우고 다시 쓴다. 삭제는 `STUDENTS_EDIT` 권한(21번)이 있으면 누구나 할 수 있고 확인창("메모를 삭제하시겠습니까? 삭제한 메모는 되돌릴 수 없습니다." [삭제] [취소])을 거친다.
  - 수강생에게는 보이지 않는다. 관리자는 `STUDENTS_VIEW` 권한(21번)이 있어야 본다. 하차·수료해도 남는다. 메모가 없으면 "작성한 메모가 없습니다."
  - 추가·삭제는 감사 로그에 남기되 메모 내용은 넣지 않는다(20번).

## DROP 처리 (MUST)

1. `status: DROPPED`, `drop { type, reason, droppedBy, droppedAt }`, `statusHistory` 추가.
2. 유효한 초대 코드 `revokedAt`.
3. 연동된 회원의 기수 뱃지가 사라진다(뱃지는 조회 시 계산하므로 별도 처리 없음).
4. 이후 출결 대상에서 제외(08번에서 `status != DROPPED` 필터). 하차 전 출결은 통계와 보고서에 남는다(아래 "하차한 수강생의 출결", 2026-12-24 PM 결정).
5. `PRE_START`(개강 전 취소)는 하차율 집계에서 제외.
6. 문서는 삭제하지 않는다.
7. 하차한 수강생도 정보 수정·메모·연동 해제는 할 수 있다. 막는 것은 상태 변경과 초대 재발송뿐이다(2026-12-17).
8. 복귀한 뒤 다시 하차하면 `drop`을 새 기록으로 덮어쓴다. 이전 하차는 `statusHistory`에 사유와 함께 남는다(모델은 그대로, 2026-12-17).
9. `PRE_START`는 개강 뒤에도 고를 수 있다(제한 없음, 2026-12-17).

## 하차한 수강생의 출결 (MUST, 2026-12-24 PM 결정)

- 하차(`DROP_OUT`)해도 수업에 참여한 이력은 남는다. `startAt < drop.droppedAt`인 수업까지만 세고, 그 뒤로는 값이 바뀌지 않는다. "어제까지"와 휴강 제외 규칙은 그대로다.
- 넣는 곳: 기수 상세 수강생 목록의 출석률·지각, 월별·누적 출석률(19번, 대시보드 기수 카드 포함), 수강생 상세의 출결 요약, 월별 출결·개인별 출석률 보고서(14번).
- 빼는 곳: 당일 출결, 위험 신호, 수료 현황, 인증 현황, 과제 제출률. 지금 다니는 수강생을 관리하는 숫자이기 때문이다.
- 개강 전 취소(`PRE_START`)는 수업에 참여한 적이 없으므로 모든 출석 통계에서 뺀다.
- 하차한 수강생의 출결은 고칠 수 없다(08번 409). 고치려면 복귀한 뒤 고치고 다시 하차 처리한다.

## 하차 복귀 (MUST)

- admin 이상이 수강생 상세에서 "복귀"(하차한 수강생에게만 보임) → 확인창("하차 처리를 취소하고 재적 상태로 되돌립니다. 하차 기록은 이력에 남습니다.") → `status: ENROLLED`(하차 전 상태가 휴학이었어도 재적으로 돌아온다). `statusHistory`에 복귀를 추가하고, 하차 기록(`drop`)은 지우지 않고 남긴다(`drop.restoredAt`, `drop.restoredBy`).
- 복귀 후 출결·보고서 대상에 다시 포함된다. 연동 회원의 기수 뱃지도 다시 보인다(조회 시 계산). 초대 코드는 되살리지 않으며, 미연동이면 재발송으로 새 코드를 보낸다.
- API: `POST /api/students/[id]/restore` (admin+). DROPPED가 아니면 409.

## API 스키마 (확정 2026-12-11)

00번 "스키마 표기법". `apps/admin/src/lib/schema/students/`. `InviteState`는 06번.

```ts
type StudentStatus = 'ENROLLED' | 'ON_LEAVE' | 'COMPLETED' | 'DROPPED'
type DropType = 'PRE_START' | 'DROP_OUT'

type AdminStudentListItem = {
  id: Id
  cohortId: Id
  cohortName: string
  name: string
  email: string
  status: StudentStatus
  linked: boolean           // userId 있음 = 인증
  inviteState: InviteState | null   // 최신 코드 기준. 코드가 없으면 null
  inviteExpiresAt: IsoDateTime | null
  inviteEmailFailed: boolean        // 최신 코드의 초대 메일이 가지 않았으면 true. 코드가 없으면 false (2026-12-26)
  createdAt: IsoDateTime    // 등록(승인)일
}
type StudentListQuery = AdminPageQuery & {
  cohortId?: Id
  status?: StudentStatus
  linked?: boolean
  q?: string                // 이름·이메일 부분 일치
}

type AdminStudentDetail = AdminStudentListItem & {
  cohortBadge: string       // '<과정 code> <기수 number>'. 예: 'FE 16' (2026-12-16)
  phone: string | null      // 숫자만. 화면에서 010-1234-5678로 표시
  gender: 'MALE' | 'FEMALE' | null
  linkedAt: IsoDateTime | null
  member: { id: Id; nickname: string } | null   // 연동 회원
  drop: {
    type: DropType
    reason: string
    droppedBy: AdminRef
    droppedAt: IsoDateTime
    restoredBy: AdminRef | null
    restoredAt: IsoDateTime | null
  } | null
  statusHistory: { from: StudentStatus; to: StudentStatus; by: AdminRef; at: IsoDateTime; reason: string | null }[]  // 최신순
  infoHistory: { field: 'name' | 'email' | 'phone' | 'gender'; from: string | null; to: string | null; by: AdminRef; at: IsoDateTime }[]  // 최신순
  inviteCodes: { state: InviteState; expiresAt: IsoDateTime; usedAt: IsoDateTime | null; revokedAt: IsoDateTime | null; createdAt: IsoDateTime }[]  // 최신순. 코드 문자열은 내보내지 않는다
  memos: { id: Id; content: string; by: AdminRef; at: IsoDateTime }[]  // 최신순 (2026-12-16)
}

type StudentAttendance = {
  summary: {                // 하차는 하차 시점까지. 개강 전 취소면 null
    attendanceRate: number | null   // 14번 계산식. 수업일수가 0이면 null
    classDays: number
    present: number
    late: number
    earlyLeave: number
    absent: number          // 미확인은 세지 않는다
    excused: number
    unconfirmed: number
  } | null
  records: Page<StudentAttendanceRecord>   // 수업 시작 시각 내림차순
}
type StudentAttendanceRecord = {
  scheduleId: Id
  title: string
  startAt: IsoDateTime
  endAt: IsoDateTime
  checkInAt: IsoDateTime | null
  entryResult: EntryResult | null      // 08번
  checkOutAt: IsoDateTime | null
  exitResult: ExitResult | null        // 08번
  finalStatus: FinalStatus | null      // 08번 computeFinalStatus. null = 아직 수업 중이고 기록 없음
  source: AttendanceSource | null      // 기록이 없으면 null
  comments: { from: FinalStatus | null; to: FinalStatus; reason: string; by: AdminRef; at: IsoDateTime }[]  // 최신순. attendances.history 중 reason이 있는 것
}
type StudentAttendanceQuery = AdminPageQuery
type CreateStudentMemoRequest = {
  content: string           // trim 1~1000자 (STUDENT_MEMO_MAX)
}

type UpdateStudentRequest = {
  name?: string             // personNameInput
  email?: string            // emailInput
  phone?: string | null     // phoneInput, null이면 지움
  gender?: 'MALE' | 'FEMALE'
}                           // 하나 이상
type ChangeStudentStatusRequest = {
  to: 'ENROLLED' | 'ON_LEAVE' | 'COMPLETED'
  reason?: string           // trim 0~200자
}
type DropStudentRequest = {
  type: DropType
  reason: string            // trim 1~200자
}
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `GET /api/students` | `StudentListQuery` | `Page<AdminStudentListItem>` (이름순) | 400 |
| `GET /api/students/[id]` | | `AdminStudentDetail` | 404 |
| `PATCH /api/students/[id]` | `UpdateStudentRequest` | `AdminStudentDetail` | 400, 404. 값이 같은 필드는 `infoHistory`에 남기지 않고, 모두 같으면 200이며 이력·감사 로그를 남기지 않는다(2026-12-17) |
| `GET /api/students/[id]/attendance` | `StudentAttendanceQuery` | `StudentAttendance` | 400, 404 |
| `POST /api/students/[id]/memos` | `CreateStudentMemoRequest` | 201 `AdminStudentDetail` | 400, 404 |
| `DELETE /api/students/[id]/memos/[memoId]` | | `AdminStudentDetail` | 404 |
| `POST /api/students/[id]/status` | `ChangeStudentStatusRequest` | `AdminStudentDetail` | 404, 409 `STUDENT_DROPPED` "하차한 수강생입니다. 먼저 복귀 처리해 주세요.", 409 `SAME_STATUS` "이미 같은 상태입니다." |
| `POST /api/students/[id]/drop` | `DropStudentRequest` | `AdminStudentDetail` | 404, 409 `STUDENT_DROPPED` "이미 하차한 수강생입니다." |
| `POST /api/students/[id]/restore` | | `AdminStudentDetail` | 404, 409 `NOT_DROPPED` "하차 상태가 아닙니다." |
| `POST /api/students/[id]/invite` | | `{ inviteExpiresAt: IsoDateTime; email: EmailResult }` | 404, 409 `ALREADY_LINKED` "이미 계정이 연동된 수강생입니다.", 409 `STUDENT_DROPPED` "하차한 수강생입니다. 먼저 복귀 처리해 주세요."(2026-12-17), 429 `RATE_LIMITED` "방금 초대 메일을 보냈습니다. 잠시 후 다시 시도해 주세요." + `retryAfterSec`(2026-12-25 PM 결정). `APP_BASE_URL`이 없는 환경(Preview)은 아무것도 바꾸지 않고 500(05번 승인과 같음) |
| `POST /api/students/[id]/unlink` | | `Ok` | 404, 409 `NOT_LINKED` "연동된 계정이 없습니다." |

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: admin(`/api/students/...`).
- **이 명세 API 표의 BE는 모두 dev에 있다(#191, #192, 2026-12-17).** 새 FE 작업은 MSW 없이 이 BE 코드에 맞춘다. 출결 수정은 08번 `PUT /api/attendances`를 쓴다.
- 초대 코드 재발송·연결 해제는 06번과 같은 엔드포인트다. 한쪽 명세 기준으로 한 번만 만든다.

## 완료 기준

- [ ] DROP하면 해당 회원의 게시판 닉네임 옆 뱃지가 사라지고 QR 화면에 그 기수 QR이 안 보인다.
- [ ] DROP된 수강생의 초대 코드는 410.
- [ ] 개강 전 취소는 하차율 계산에서 빠진다.
- [ ] 상태 변경마다 `statusHistory`가 남는다.
- [ ] 초대 메일이 실패하면 목록과 상세에 표시되고, 재발송에 성공하면 사라진다.
- [ ] 출결 현황(ADM-11)에서 사유를 적어 공결로 고치면, 그 수강생 상세의 출결 기록에서 해당 날짜 줄 아래에 관리자 이름과 사유가 보인다.
- [ ] 수강생 상세에서 지난 출결을 고치면 표와 출결 요약이 새 결과로 바뀐다.
- [ ] 출결 요약의 출석률이 기수 상세 수강생 목록의 출석률과 같다. 하차한 수강생도 같다.
- [ ] 하차 처리 전후로 이미 끝난 달의 월별 출석률이 바뀌지 않는다.
- [ ] 메모를 추가·삭제하면 감사 로그에 남고, 감사 로그에는 메모 내용이 없다. manager가 메모 API를 부르면 403.

## TBD

없음(2026-12-11 확정). 개인정보 파기 기능은 3차. 권한은 21번을 따르며 기본값에서 manager는 수강생 관리 API를 쓰지 않는다(출결 화면은 08번, 기수 상세는 19번 API가 이메일·전화번호 없이 제공).
