# 05. 수강신청 · 선발

> 출처: 콘텐츠 기획서 5.4, 6.3, 7.1, 9장 · 개발 가이드 13장. 데이터: 01번 `applications`, `students`, `invite_codes`.

## 범위

- 1차: 회원·비회원 공통 신청 폼, 포트폴리오 업로드, 신청 저장, 관리자 신청 목록·상세·포트폴리오 다운로드, 검토 시작(2026-12-15), 신청 완료·합격·불합격 메일(13번), 승인(확정 대기 + 초대 코드 생성), 불합격 확정, 확정 대기 중 초대 메일 재발송과 합격 취소(2026-12-26), 처리 후 포트폴리오 삭제
- 제외: **신청 결과 조회 페이지(만들지 않음)**, 결제, 자기소개서 파일 첨부

## 신청 폼 (web `/apply/[cohortId]` 또는 과정 상세에서 진입)

| 필드 | 노출 | 검증 |
| --- | --- | --- |
| `name` | 항상 | 필수, 2~20자(앞뒤 공백 제거) |
| `email` | 항상 | 필수, 이메일 형식. 실패 문구는 `emailInput`(00번). 아래에 "입력한 이메일로 신청 완료 메일이 실제 발송됩니다" 안내. 이메일을 두 번 입력하는 칸은 두지 않는다(2026-12-28 PM 결정) |
| `emailCode` | 항상 | 필수. 메일로 받은 인증번호 6자리(13번 "이메일 인증번호", 2026-12-28 PM 결정) |
| `portfolioKey` | `options.portfolio != OFF` | REQUIRED면 필수. 12번 명세의 신청용 업로드로 받은 비공개 버킷 `temp/` 키. 필수인데 비었을 때 문구 "포트폴리오 파일을 첨부해 주세요."(2026-12-14) |
| `essay` | `options.essay != OFF` | REQUIRED면 필수, ≤ 1000자. 질문 문구: "지원 이유와 바라는 목표". 화면에 글자 수 "0/1000". 실패 문구: 빈 값 "자기소개서를 입력해 주세요.", 길이 "자기소개서는 1,000자 이내로 입력해 주세요."(2026-12-14) |
| `agreeApplication` | 항상 | 필수 체크(`APPLICATION` 동의). 없으면 제출 불가. 제출 버튼 아래 안내는 "필수 항목을 입력하고 동의에 체크하면 제출할 수 있습니다."(2026-12-28 PM 결정) |
| 숨김 필드 | 항상 | honeypot (00번) |

- 로그인 불필요. 로그인 상태여도 같은 폼, 같은 처리(회원 정보 자동 채움 없음).
- 과정·기수는 URL로 정해지므로 입력받지 않는다.
- 제출 후 "접수 완료" 화면만 보여 준다. 신청번호는 만들지 않는다.
- 429 `RATE_LIMITED`이면 제출 버튼 바로 아래에 서버 문구와 남은 시간("약 N분 후 다시 시도할 수 있습니다")을 보여 주고 그동안 버튼을 막는다(2026-12-13 확정, FE 가이드 3.4.1).

### 화면 구성 (WEB-03·04, 2026-12-22 PM 결정)

- 기수 카드: 과정 썸네일(메인 카드와 같은 `thumbnailUrl`, 높이 210) 위에 모집 상태와 기수 이름, 아래에 모집 기간·교육 기간·수업 시간·정원. "모집 옵션" 줄은 두지 않는다.
- 주소로 직접 들어왔는데 모집 기간이 아니면(`cohort.recruitState`가 `OPEN`이 아님. 모집 예정·모집 마감) 폼과 오른쪽 영역을 그리지 않고 "모집 기간이 아닙니다" 안내 카드만 보여 준다. 카드에 버튼은 없다.
- 없는 기수, 비공개 과정, 형식이 틀린 기수 id는 공통 404 화면을 보여 준다.
- 포트폴리오는 제출할 때 업로드하고 진행률은 보여 주지 않는다. 네트워크 등으로 업로드가 실패하면 "파일을 올리지 못했습니다. 다시 시도해 주세요."를 보여 준다. 형식·용량 문구는 12번을 따른다.
- 포트폴리오와 자소서가 `OPTIONAL`이면 라벨 끝에 "(선택)"을 붙인다(2026-12-28 PM 결정).
- 포트폴리오는 pdf와 docx가 아니면 모두 거절한다. 파일을 고르거나 끌어다 놓은 직후 확장자와 파일 내용을 둘 다 확인하고, 맞지 않으면 첨부하지 않고 형식 문구를 보여 준다. `File.type`은 확장자로 정해지는 값이라 내용 확인에 쓰지 않는다(2026-12-28 PM 결정).
- 이 명세·브리프·약관 원문에 있는 문구는 그대로 쓰고, 문서에 없는 문구만 시안을 따른다.

## API

### web

| 메서드 | 경로 | 인증 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/apply/[cohortId]` | 없음 | 신청 폼에 필요한 과정·기수 정보와 모집 옵션 |
| POST | `/api/applications` | 없음 | 신청 저장 |

처리 순서 (MUST):

1. 횟수 제한·honeypot 검사.
2. Zod 검증. 기수 존재, `getRecruitState(cohort, now) === 'OPEN'` 아니면 409.
3. 모집 옵션에 맞게 portfolio/essay 필수·금지 검사(OFF인데 값이 오면 400).
4. `(cohortId, email)` 중복이면 409 "이미 이 기수에 지원하셨습니다."
5. 인증번호 확인(13번). 틀리면 400 `fields.emailCode`(2026-12-28 PM 결정).
6. 포트폴리오: 비공개 버킷 `temp/` 키가 존재하는지 확인 후 같은 버킷의 `applications/`로 옮긴다(공용 `commitUpload`, 키는 `applications/<임의 id>.<ext>`, 2026-12-17). 확장자·MIME·크기와 파일 내용 재검사(내용 검사는 12번, 2026-12-29 PM 결정). 저장이 실패하면 옮긴 파일을 지운다. `portfolio.size`·`mime`은 옮긴 뒤 `getObjectInfo(key)`(12번)로 읽는다. 요청 값은 믿지 않는다.
7. 저장(`status: SUBMITTED`, `consent`). 기수에 `optionsLockedAt`이 없으면 설정.
8. `notify.applicationReceived(application)` 호출 → 신청 완료 메일(13번). 메일이 실패해도(한도 초과·발송 실패) 신청은 저장된 그대로 201이고 지원자에게 오류를 보이지 않는다(되돌리면 같은 이메일 재신청이 409라 다시 신청할 수 없다, 2026-12-17).
9. 201 `{ data: { ok: true } }`. 응답에 개인정보를 되돌려 주지 않는다.

### admin

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/applications` | admin+ | `?cohortId=&status=&q=` 목록 |
| GET | `/api/applications/[id]` | admin+ | 상세(자소서 포함) |
| GET | `/api/applications/[id]/portfolio` | admin+ | 비공개 버킷 객체의 짧은 만료(예: 5분) GET presigned URL 반환. 삭제됐거나 이미 처리된 신청이면 410 |
| DELETE | `/api/applications/[id]/portfolio` | admin+ | 처리 직후 자동 삭제에 실패한 포트폴리오를 다시 삭제(2026-12-26) |
| POST | `/api/applications/[id]/review` | admin+ | 검토 시작(2026-12-15) |
| POST | `/api/applications/[id]/accept` | admin+ | 승인 |
| POST | `/api/applications/[id]/reject` | admin+ | 불합격 확정 |
| POST | `/api/applications/[id]/invite` | admin+ | 초대 메일 재발송. 확정 대기만 (2026-12-26) |
| POST | `/api/applications/[id]/cancel` | admin+ | 합격 취소. 확정 대기만 (2026-12-26) |

### 상태 흐름 (2026-12-26 PM 결정)

| 상태 | 이름 | 다음 상태 |
| --- | --- | --- |
| `SUBMITTED` | 접수 | 검토 중, 확정 대기, 불합격 |
| `REVIEWING` | 검토 중 | 확정 대기, 불합격 |
| `ACCEPTED` | 확정 대기 | 수강 확정(학생), 합격 취소(관리자) |
| `CONFIRMED` | 수강 확정 | 없음. 이후 변화는 수강생 상태(07번)로 관리한다 |
| `REJECTED` | 불합격 | 없음 |
| `CANCELED` | 합격 취소 | 없음 |

- 승인만으로는 수강생이 되지 않는다. 학생이 초대 링크에서 "수강 확정하기"를 누를 때 06번 API가 수강생을 만들고 신청을 `CONFIRMED`로 바꾼다.
- 초대 링크가 만료돼도 자동으로 취소하지 않고 확정 대기로 둔다. 재발송할지 취소할지는 관리자가 정한다.
- 신청 수를 셀 때 "합격"은 `ACCEPTED` + `CONFIRMED`다(04번 `acceptedCount`, 19번 지원 내역).

### 검토 시작 (2026-12-15 PM 결정)

- 신청 상세(ADM-08)의 "검토 시작" 버튼을 누르면 `status: REVIEWING`, `reviewedBy`, `reviewedAt`을 저장한다.
- 상세를 열기만 해서는 상태가 바뀌지 않는다(GET은 데이터를 바꾸지 않는다). 지원자에게 메일을 보내지 않고 확인창도 없다.
- 검토를 시작하지 않고 바로 승인·불합격해도 된다. 검토 중에서 접수로 되돌리는 기능은 없다.

### 승인 (MUST, 한 트랜잭션으로 처리)

정원(`capacity`)을 넘어도 승인할 수 있다(04번 "기수 상태").

1. `status`가 `SUBMITTED` 또는 `REVIEWING`이 아니면 409.
2. 수강생은 만들지 않는다. 학생이 수강을 확정할 때 만든다(06번, 2026-12-26 PM 결정).
3. `invite_codes` 생성: `applicationId`, `expiresAt = now + 30일`.
4. 신청서 `status: ACCEPTED`, `decidedBy`, `decidedAt`.
5. 트랜잭션 후 포트폴리오 R2 삭제(12번). 실패 시 `portfolio.deleteError` 기록, 승인은 유지.
6. `notify.accepted(...)`(13번) 호출 → 합격 안내 + 초대 링크 메일. 로컬 개발에서는 서버 로그에도 링크 출력(13번). `APP_BASE_URL`이 없는 환경(Preview)에서는 아무것도 바꾸지 않고 500이다(잘못된 링크가 메일로 나가지 않게, 2026-12-17).

### 불합격 확정

`status`가 `SUBMITTED` 또는 `REVIEWING`이 아니면 409. `status: REJECTED`, `decidedBy`, `decidedAt` → 포트폴리오 삭제 → `notify.rejected(application)`.

### 초대 메일 재발송 (2026-12-26 PM 결정)

- `ACCEPTED`일 때만 할 수 있고 아니면 409 `NOT_PENDING`. 만료된 초대도 재발송할 수 있다.
- 쓰지 않은 이전 코드에 `revokedAt`을 넣고 새 코드(30일)를 만든 뒤 `notify.accepted`로 새 링크를 보낸다. 60초 제한과 메일 실패 기록(`emailFailedAt`)은 07번 재발송과 같은 규칙이고 **같은 서버 함수**를 쓴다.
- 확인창 "OOO@…로 새 초대 링크가 발송됩니다"를 거친다.

### 합격 취소 (2026-12-26 PM 결정)

합격자가 거절했거나 연락이 없을 때 다른 지원자를 받을 수 있게 한다.

1. `ACCEPTED`가 아니면 409 `NOT_PENDING`. 초대가 만료됐어도 취소할 수 있다.
2. 한 트랜잭션으로 신청 `status: CANCELED`, `cancel { type, memo, canceledBy, canceledAt }`를 저장하고 쓰지 않은 초대 코드에 `revokedAt`을 넣는다.
3. 커밋 뒤 `notify.acceptanceCanceled`를 보낸다. 구분과 관계없이 같은 메일이고 구분·메모는 넣지 않는다. 메일이 가지 않아도 취소는 유지한다.

- 학생의 수강 확정과 동시에 일어나면 먼저 저장된 쪽만 인정한다. 신청을 고칠 때 `status: ACCEPTED`를 조건으로 걸고, 진 쪽은 409(취소) 또는 410(확정)이다.
- 되돌릴 수 없고, 같은 이메일로 같은 기수에 다시 신청하면 지금처럼 409 `ALREADY_APPLIED`다.
- 수강생이 된 적이 없으므로 수강생 목록, 하차율, 하차 보고서에 들어가지 않는다.
- 수강을 확정한 뒤에는 취소할 수 없다. 07번 DROP(개강 전 취소 / 하차)을 쓴다.
- 감사 로그(`APPLICATION`): "<기수 이름> 신청 초대 재발송", "<기수 이름> 신청 합격 취소"(20번).

## 규칙

- MUST: 신청 문서는 삭제하지 않는다(통계: 신청자 수, 합격률).
- MUST: 처리 전에는 포트폴리오를 언제든 내려받을 수 있다. 처리 후에는 "파일 삭제됨" 표시.
- MUST: 포트폴리오 삭제는 승인·불합격 뒤 자동으로 한다. **자동 삭제에 실패했을 때만** 신청 상세에 파일 이름, "삭제 요청에 실패했습니다. 다시 시도해 주세요.", "다시 시도" 버튼을 보여 준다(2026-12-26 PM 결정).
  - 화면은 처리된 신청인데 `portfolio.state`가 `AVAILABLE`이면 실패로 본다. 다운로드 버튼은 그리지 않는다. 목록(ADM-07)에는 포트폴리오를 보여 주지 않는다(2026-12-27 PM 결정).
  - 다시 시도는 남은 파일만 지운다. 신청 상태를 바꾸지 않고 메일도 보내지 않는다. 성공하면 `deletedAt`을 넣고 `deleteError`를 지우며, 감사 로그(`APPLICATION`, "<기수 이름> 신청 포트폴리오 삭제")를 남긴다.
  - 접수·검토 중인 신청의 파일은 지울 수 없다(409).
- MUST: 승인·불합격·초대 메일 재발송·합격 취소 버튼은 "OOO@…로 발송됩니다" 확인 창을 띄운다.
- 이미 처리된 신청의 상태를 되돌리는 기능은 없다(확정). 합격 취소도 되돌리기가 아니라 새 상태이고, 불합격한 신청을 합격으로 바꿀 수도 없다. 대신 받을 지원자는 접수나 검토 중으로 남겨 둔다(2026-12-26). 처리하면 메일이 나가고 포트폴리오가 삭제되므로, 화면에서 처리 전 확인창으로 실수를 막는다.

## API 스키마 (확정 2026-12-11)

00번 "스키마 표기법". web 스키마는 `apps/web/src/lib/schema/applications/`, admin은 `apps/admin/src/lib/schema/applications/`.

### web

```ts
type ApplyForm = {             // 화면의 기수 카드에 쓰는 과정·기수 정보 포함 (2026-12-22 PM 결정)
  course: Pick<CourseCard, 'slug' | 'code' | 'name' | 'thumbnailUrl'>  // 04번
  cohort: CohortSummary         // 04번. recruitState가 OPEN이 아니면 폼 대신 안내("모집 기간이 아닙니다")
  options: { portfolio: RecruitOption; essay: RecruitOption }
}

type CreateApplicationRequest = {
  cohortId: Id
  name: string              // personNameInput
  email: string             // emailInput
  portfolioKey?: StorageKey // 비공개 버킷 'temp/...' (12번 PORTFOLIO 업로드). OFF면 보내면 400 "이 기수는 포트폴리오를 받지 않습니다." (2026-12-17)
  essay?: string            // trim 1~1000자. OFF면 보내면 400 "이 기수는 자기소개서를 받지 않습니다." (2026-12-17)
  agreeApplication: true
  emailCode: string         // 인증번호 6자리 (13번)
  website?: string          // honeypot
}
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `GET /api/apply/[cohortId]` | | `ApplyForm` | 404 (없음·과정 비공개) |
| `POST /api/applications` | `CreateApplicationRequest` | 201 `Ok` | 404 (없는 기수·과정 비공개, GET과 같음, 2026-12-17), 400, 409 `RECRUIT_CLOSED` "모집 기간이 아닙니다.", 409 `ALREADY_APPLIED` "이미 이 기수에 지원하셨습니다.", 400 `INVALID_UPLOAD`(12번), 429 |

### admin

```ts
type ApplicationStatus = 'SUBMITTED' | 'REVIEWING' | 'ACCEPTED' | 'CONFIRMED' | 'REJECTED' | 'CANCELED'
type AcceptanceCancelType = 'DECLINED' | 'NO_RESPONSE'   // 본인 거절 / 연락 없음

type AdminApplicationListItem = {
  id: Id
  cohortId: Id
  cohortName: string
  cohortBadge: string       // 기수 뱃지 'FE 16' (10번 "기수 뱃지" 표기, 2026-12-26)
  name: string
  email: string
  status: ApplicationStatus
  hasPortfolio: boolean
  hasEssay: boolean
  createdAt: IsoDateTime    // 신청일
  decidedAt: IsoDateTime | null
  invite: InviteSummary | null   // 06번. ACCEPTED일 때만 최신 코드, 나머지는 null (2026-12-26)
}
type ApplicationListQuery = AdminPageQuery & {
  cohortId?: Id
  status?: ApplicationStatus
  q?: string                // 이름·이메일 부분 일치
}

type AdminApplicationDetail = AdminApplicationListItem & {
  essay: string | null
  portfolio: {
    fileName: string            // 서버가 만든 이름 "포트폴리오_<이름>.<확장자>"(시드와 같은 형식, 2026-12-17)
    size: number
    mime: string
    state: 'AVAILABLE' | 'DELETED'   // 처리 후 DELETED → "파일 삭제됨"
    deleteError: string | null       // R2 삭제 실패 기록. 화면 안내는 위 "규칙"의 문구를 쓴다. 값은 "파일 삭제에 실패했습니다."(에러 원문은 내부 정보가 있어 넣지 않는다, 2026-12-17)
  } | null
  reviewedBy: AdminRef | null
  reviewedAt: IsoDateTime | null
  decidedBy: AdminRef | null
  confirmedAt: IsoDateTime | null   // 수강 확정 시각 (2026-12-26)
  inviteExpiredAts: IsoDateTime[]   // 쓰이지 않고 만료된 초대들의 만료 시각, 오래된 순. 상태와 관계없이 온다 (2026-12-27)
  studentId: Id | null              // CONFIRMED일 때만
  cancel: { type: AcceptanceCancelType; memo: string | null; canceledBy: AdminRef; canceledAt: IsoDateTime } | null
}

type CancelAcceptanceRequest = {
  type: AcceptanceCancelType
  memo?: string                 // trim 0~200자
}
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `GET /api/applications` | `ApplicationListQuery` | `Page<AdminApplicationListItem>` (신청일 내림차순) | 400 |
| `GET /api/applications/[id]` | | `AdminApplicationDetail` | 404 |
| `GET /api/applications/[id]/portfolio` | | `{ url: string; expiresAt: IsoDateTime }` (GET presigned, 5분) | 404, 410 `PORTFOLIO_DELETED` "파일이 삭제되었습니다."(이미 처리된 신청은 삭제에 실패했어도 410) |
| `DELETE /api/applications/[id]/portfolio` | | `AdminApplicationDetail`(또 실패해도 200이고 `state`는 `AVAILABLE`, 이미 삭제됐으면 그대로 200) | 404, 409 `NOT_DECIDED` "아직 처리되지 않은 신청입니다." |
| `POST /api/applications/[id]/review` | | `AdminApplicationDetail` | 404, 409 `ALREADY_REVIEWING` "이미 검토 중인 신청입니다.", 409 `ALREADY_DECIDED` |
| `POST /api/applications/[id]/accept` | | `{ email: EmailResult }` (2026-12-26부터 `studentId` 없음) | 404, 409 `ALREADY_DECIDED` "이미 처리된 신청입니다." |
| `POST /api/applications/[id]/reject` | | `{ email: EmailResult }` | 404, 409 `ALREADY_DECIDED` |
| `POST /api/applications/[id]/invite` | | `{ inviteExpiresAt: IsoDateTime; email: EmailResult }` | 404, 409 `NOT_PENDING` "확정 대기 중인 신청이 아닙니다.", 429 `RATE_LIMITED`(07번 재발송과 같은 문구). `APP_BASE_URL`이 없으면 500(승인과 같음) |
| `POST /api/applications/[id]/cancel` | `CancelAcceptanceRequest` | `{ email: EmailResult }` | 400, 404, 409 `NOT_PENDING` |

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: web(`/api/apply/[cohortId]`, `/api/applications`), admin(`/api/applications/...`).
- 신청 목록(ADM-07)에 들어가면 기수 필터의 기본값은 **"모든 기수"**다(`cohortId`를 보내지 않음)(2026-12-18 PM 결정).
- 상태 뱃지 색은 접수 파랑(brand), 검토 중 노랑(warning), 확정 대기 주황(caution), 수강 확정 초록(success), 불합격·합격 취소 회색(neutral)이고 목록과 상세가 같다. 대시보드의 "신청 접수"와 "검토 대기"를 누르면 그 상태로 거른 신청 목록으로 이동한다 (2026-12-26 PM 결정).
- **이 명세 API 표의 BE(web·admin)는 초대 메일 재발송·합격 취소와 2026-12-26에 바뀐 응답을 빼고 모두 dev에 있다(#184, #155).** 새 FE 작업은 MSW 없이 이 BE 코드에 맞춘다.
- 목록의 상태 칸에는 뱃지를 하나만 보여 준다. 확정 대기 줄의 우선순위는 "초대 만료"(`invite.state`가 `EXPIRED`) → "메일 미전송"(`invite.emailFailed`) → "확정 대기"다. 상태 필터 "확정 대기"에는 셋이 모두 나온다 (2026-12-27 PM 결정).
- 신청 상세의 자소서 아래에 "처리 이력"을 최신순으로 보여 준다(2026-12-27 PM 결정). 신청 접수(`createdAt`), 검토 시작(`reviewedAt`), 승인 (합격)·불합격(`decidedAt`), 초대 만료(`inviteExpiredAts`), 합격 취소 (구분 · 메모)(`cancel`), 수강 확정(`confirmedAt`)이다. 처리자는 관리자 이름이고, 신청 접수와 수강 확정은 "지원자", 초대 만료는 "자동"이다.
- `inviteExpiredAts`에는 만료 전에 재발송이나 합격 취소로 무효가 된 초대와, 수강 확정 뒤에 만료된 초대를 넣지 않는다. 재발송하거나 합격을 취소해도 만료 기록은 남는다.
- 409 `NOT_PENDING`이 오면 토스트로 알리고 상세를 다시 불러온다. 그사이 학생이 수강을 확정했을 수 있다.
- 포트폴리오 업로드는 12번 `POST /api/uploads/application`을 거친다(dev에 있음).

## 완료 기준

- [ ] 같은 이메일(대소문자 무시)로 같은 기수 재신청 시 409.
- [ ] 모집 옵션 REQUIRED인데 포트폴리오 없으면 400, OFF인데 값이 오면 400.
- [ ] "검토 시작" 후 상태가 검토 중이 되고 메일은 나가지 않는다. 접수·검토 중 모두에서 승인·불합격할 수 있다.
- [ ] 승인하면 신청이 확정 대기가 되고 초대 코드 1개가 생기며 합격 메일이 발송된다(로컬 개발은 서버 로그에도 링크). 수강생은 생기지 않는다.
- [ ] 확정 대기자는 수강생 목록, 출결, 과제, 팀, 수강생 수, 보고서 어디에도 나오지 않는다.
- [ ] 합격을 취소하면 초대 링크가 410이 되고 취소 메일이 발송되며, 기수 목록의 합격 인원이 1 줄어든다. 확정한 신청의 취소는 409다.
- [ ] 수강 확정과 합격 취소를 동시에 요청하면 하나만 성공하고, 취소된 신청의 수강생은 생기지 않는다.
- [ ] 초대가 만료된 확정 대기 신청도 재발송과 취소를 할 수 있고, 그 뒤에도 처리 이력에 "초대 만료"가 남는다.
- [ ] 승인·불합격 후 포트폴리오 다운로드 API는 410, R2 객체도 없다.
- [ ] 자동 삭제에 실패하면 상세에 안내와 "다시 시도"가 보이고, 성공하면 "파일 삭제됨"으로 바뀐다. 접수·검토 중 신청의 삭제 요청은 409이고 파일이 남아 있다.
- [ ] 비로그인으로 신청 가능, 로그인 상태에서도 동일.
- [ ] 10분 안에 6번째 제출하면 429와 `retryAfterSec`가 오고, 화면은 제출 버튼 바로 아래에 남은 분을 보여 주며 그동안 버튼이 비활성이다.
- [ ] 기수 상세의 수강신청 버튼을 누르면 `trackEvent('enroll_click')`, 접수가 성공하면 `trackEvent('enroll_submit')`를 보낸다(개인정보 값 없음, dev-guide 17장).

## TBD

없음(2026-12-11 확정). 공개 POST 횟수 제한은 00번(IP당 10분에 5회).
