# 07. 수강생 관리 · DROP

> 출처: 콘텐츠 기획서 6.4, 4.3. 데이터: 01번 `students`, `invite_codes`.

## 범위

- 1차: 부트캠프 전체 수강생 목록(기수 필터)·상세, 인증/미인증 표시, 코드 상태·재발급·연결 해제(06번), 상태 변경(재적·휴학·수료), DROP, 관리자에 의한 정보 수정
- 2차: 특이사항·상담 메모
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
- 필터: 기수, 상태, 인증 여부. 검색: 이름·이메일
- 이 목록(ADM-09)은 **모든 기수의 수강생**을 보여 준다. 기수 하나의 수강생만 보는 목록은 기수 상세(19번, ADM-22)의 탭이다(2026-12-15).

## API (admin)

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/students` | admin+ | `?cohortId=&status=&linked=&q=` |
| GET | `/api/students/[id]` | admin+ | 상세 + 코드 이력 + 상태 이력 |
| PATCH | `/api/students/[id]` | admin+ | `{ name?, email?, phone?, gender? }`. 성별 변경은 화면에서 경고창 확인 후 전송, `statusHistory`와 별도로 `infoHistory`에 변경 이력 기록 |
| POST | `/api/students/[id]/status` | admin+ | `{ to: 'ENROLLED' | 'ON_LEAVE' | 'COMPLETED', reason? }` |
| POST | `/api/students/[id]/drop` | admin+ | `{ type: 'PRE_START' | 'DROP_OUT', reason }` |
| POST | `/api/students/[id]/invite` | admin+ | **초대 코드 재발송**: 이전 코드 무효 + 새 코드 + 새 초대 링크 메일 발송(06번, 13번). 확인창 "OOO@…로 새 초대 링크가 발송됩니다" |
| POST | `/api/students/[id]/unlink` | admin+ | 06번 |
| POST | `/api/students/[id]/restore` | admin+ | 하차 복귀(아래 "하차 복귀"). DROPPED가 아니면 409 |

## 수료 처리

- 수료(`COMPLETED`)는 관리자가 상태 변경 API로 바꾼다. 기수가 끝나도 자동으로 바뀌지 않는다(00번 "예약 작업 없음").

## DROP 처리 (MUST)

1. `status: DROPPED`, `drop { type, reason, droppedBy, droppedAt }`, `statusHistory` 추가.
2. 유효한 초대 코드 `revokedAt`.
3. 연동된 회원의 기수 뱃지가 사라진다(뱃지는 조회 시 계산하므로 별도 처리 없음).
4. 이후 출결 대상·보고서 대상에서 제외(08, 14번에서 `status != DROPPED` 필터).
5. `PRE_START`(개강 전 취소)는 하차율 집계에서 제외.
6. 문서는 삭제하지 않는다.

## 하차 복귀 (MUST)

- admin 이상이 수강생 상세에서 "복귀" → 확인창 → `status: ENROLLED`(하차 전 상태가 휴학이었어도 재적으로 돌아온다). `statusHistory`에 복귀를 추가하고, 하차 기록(`drop`)은 지우지 않고 남긴다(`drop.restoredAt`, `drop.restoredBy`).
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
  createdAt: IsoDateTime    // 등록(승인)일
}
type StudentListQuery = AdminPageQuery & {
  cohortId?: Id
  status?: StudentStatus
  linked?: boolean
  q?: string                // 이름·이메일 부분 일치
}

type AdminStudentDetail = AdminStudentListItem & {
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
| `PATCH /api/students/[id]` | `UpdateStudentRequest` | `AdminStudentDetail` | 400, 404 |
| `POST /api/students/[id]/status` | `ChangeStudentStatusRequest` | `AdminStudentDetail` | 404, 409 `STUDENT_DROPPED` "하차한 수강생입니다. 먼저 복귀 처리해 주세요.", 409 `SAME_STATUS` "이미 같은 상태입니다." |
| `POST /api/students/[id]/drop` | `DropStudentRequest` | `AdminStudentDetail` | 404, 409 `STUDENT_DROPPED` "이미 하차한 수강생입니다." |
| `POST /api/students/[id]/restore` | | `AdminStudentDetail` | 404, 409 `NOT_DROPPED` "하차 상태가 아닙니다." |
| `POST /api/students/[id]/invite` | | `{ inviteExpiresAt: IsoDateTime; email: EmailResult }` | 404, 409 `ALREADY_LINKED` "이미 계정이 연동된 수강생입니다.", 409 `STUDENT_DROPPED` |
| `POST /api/students/[id]/unlink` | | `Ok` | 404, 409 `NOT_LINKED` "연동된 계정이 없습니다." |

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: admin(`/api/students/...`).
- 초대 코드 재발송·연결 해제는 06번과 같은 엔드포인트다. 한쪽 명세 기준으로 한 번만 만든다.

## 완료 기준

- [ ] DROP하면 해당 회원의 게시판 닉네임 옆 뱃지가 사라지고 QR 화면에 그 기수 QR이 안 보인다.
- [ ] DROP된 수강생의 초대 코드는 410.
- [ ] 개강 전 취소는 하차율 계산에서 빠진다.
- [ ] 상태 변경마다 `statusHistory`가 남는다.

## TBD

없음(2026-12-11 확정). 개인정보 파기 기능은 3차. 권한은 콘텐츠 기획서 4.3을 따르며 manager는 수강생 관리 API를 쓰지 않는다(출결 화면은 08번, 기수 상세는 19번 API가 이메일·전화번호 없이 제공).
