# 11. 문의

> 출처: 콘텐츠 기획서 5.7, 6.9, 7.3. 데이터: 01번 `inquiries`.

## 범위

- 1차: 비회원 문의 접수, 관리자 목록·상세·필터·상태 변경, 관리자 답변 작성 + "답변 보내기"로 메일 발송(13번)
- 2차: 내부 메모
- 제외: 접수 확인 메일(화면 안내만)

## 문의 폼 (web)

| 필드 | 검증 |
| --- | --- |
| `name` | 필수, 2~20자(앞뒤 공백 제거) |
| `email` | 필수, 형식 (답변받을 이메일). 실패 문구는 `emailInput`(00번). 아래에 "문의 답변 메일이 이 주소로 실제 발송됩니다." 안내 |
| `emailCode` | 필수. 메일로 받은 인증번호 6자리(13번 "이메일 인증번호", 2026-12-28 PM 결정) |
| `type` | 필수: `APPLY`(수강 신청) / `CURRICULUM`(커리큘럼) / `COST`(비용·지원금) / `ETC`(기타). 선택하지 않았을 때 문구 "문의 유형을 선택해 주세요."(2026-12-14) |
| `courseId` | 선택 (관련 과정) |
| `content` | 필수, 1~2,000자 (글자 수 표시) (2026-12-21 PM 결정, 이전 1,000자) |
| `agreeInquiry` | 필수 (`INQUIRY` 동의) |
| honeypot | 00번 |

안내 문구: 공개 질문은 커뮤니티, 비공개 1:1 문의는 이 폼.

접수가 끝나면 페이지 제목·설명과 폼을 숨기고 완료 카드만 보여 준다. 버튼은 "홈으로"(primary) 하나다. 시안의 "커뮤니티 보기" 버튼과 "평일 기준 1~2일" 문구는 쓰지 않는다(2026-12-21 PM 결정).

429 `RATE_LIMITED`이면 제출 버튼 바로 아래에 서버 문구와 남은 시간("약 N분 후 다시 시도할 수 있습니다")을 보여 주고 그동안 버튼을 막는다(2026-12-13 확정, FE 가이드 3.4.1).

## API

| 앱 | 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- | --- |
| web | POST | `/api/inquiries` | 없음 | 횟수 제한·honeypot, 저장 후 201 |
| admin | GET | `/api/inquiries` | 전체 관리자 | `?type=&courseId=&status=&q=` (`q`는 2차 화면용) |
| admin | GET | `/api/inquiries/[id]` | 전체 관리자 | |
| admin | PATCH | `/api/inquiries/[id]` | 전체 관리자 | `{ status: 'OPEN' | 'IN_PROGRESS' | 'ANSWERED' }`, `statusHistory` 추가 |
| admin | POST | `/api/inquiries/[id]/reply` | 전체 관리자 | `{ body }` → `notify.inquiryReply` 발송 성공 시 `reply { body, sentBy, sentAt }` 저장, 상태 ANSWERED |

## API 스키마 (확정 2026-12-11)

00번 "스키마 표기법". web `apps/web/src/lib/schema/inquiries/`, admin `apps/admin/src/lib/schema/inquiries/`.

```ts
type InquiryType = 'APPLY' | 'CURRICULUM' | 'COST' | 'ETC'
type InquiryStatus = 'OPEN' | 'IN_PROGRESS' | 'ANSWERED'

// web
type CreateInquiryRequest = {
  name: string              // personNameInput
  email: string             // emailInput
  type: InquiryType
  courseId: Id | null       // 04번 CourseCard.id. 없는 과정이면 400 (fields.courseId "존재하지 않는 과정입니다."). 비공개 과정은 있으므로 통과 (2026-12-17)
  content: string           // trim 1~2000자 (INQUIRY_CONTENT_MAX_LENGTH). 실패 문구: 빈 값 "문의 내용을 입력해 주세요.", 길이 "문의 내용은 2,000자 이내로 입력해 주세요."(2026-12-21). 화면에 글자 수 "0/2000"
  agreeInquiry: true
  emailCode: string         // 인증번호 6자리 (13번)
  website?: string          // honeypot
}

// admin
type AdminInquiryListItem = {
  id: Id
  name: string
  email: string
  type: InquiryType
  course: { id: Id; name: string } | null  // 과정을 고르지 않았거나 그 과정이 삭제됐으면 null (2026-12-17)
  status: InquiryStatus
  contentPreview: string    // 내용 앞 50자. 말줄임(…)은 화면이 붙인다 (2026-12-17)
  createdAt: IsoDateTime
  repliedAt: IsoDateTime | null
}
type InquiryListQuery = AdminPageQuery & {
  type?: InquiryType
  courseId?: Id
  status?: InquiryStatus
  q?: string                // 이름·이메일·내용 부분 일치. 화면 검색창은 2차라 ADM-18은 보내지 않는다. API는 이미 있어 그대로 둔다 (2026-12-20 PM 결정)
}
type AdminInquiryDetail = AdminInquiryListItem & {
  content: string
  statusHistory: { from: InquiryStatus; to: InquiryStatus; by: AdminRef; at: IsoDateTime }[]  // 관리자가 상태를 바꾼 기록만. 접수 시각은 createdAt(2026-12-16). 답변을 보내 ANSWERED가 될 때도 보낸 관리자로 남긴다 (2026-12-17)
  reply: { body: string; sentBy: AdminRef; sentAt: IsoDateTime } | null
}
type UpdateInquiryStatusRequest = { status: InquiryStatus }
type ReplyInquiryRequest = { body: string }  // trim 1~5,000자. 실패 문구: 빈 값 "답변 내용을 입력해 주세요.", 길이 "답변 내용은 5,000자 이내로 입력해 주세요." (2026-12-17)
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `POST /api/inquiries` (web) | `CreateInquiryRequest` | 201 `Ok` | 400, 429 |
| `GET /api/inquiries` | `InquiryListQuery` | `Page<AdminInquiryListItem>` (접수일 내림차순) | 400 |
| `GET /api/inquiries/[id]` | | `AdminInquiryDetail` | 404 |
| `PATCH /api/inquiries/[id]` | `UpdateInquiryStatusRequest` | `AdminInquiryDetail` | 404, 409 `SAME_STATUS` "이미 같은 상태입니다." |
| `POST /api/inquiries/[id]/reply` | `ReplyInquiryRequest` | `{ inquiry: AdminInquiryDetail; email: EmailResult }` | 404, 409 `ALREADY_REPLIED` "이미 답변한 문의입니다.", 429 `EMAIL_DAILY_LIMIT` "오늘 발송 한도를 넘었습니다. 내일 다시 시도해 주세요.", 502 `EMAIL_FAILED` "메일 발송에 실패했습니다. 잠시 후 다시 시도해 주세요." |

- 답변은 한 번만 보낸다. 보내기 전에 `reply`가 없는지 확인하고, 저장할 때도 `reply`가 없을 때만 저장한다(늦게 저장한 쪽은 409 `ALREADY_REPLIED`). 두 관리자가 동시에 보내면 메일이 2통 나갈 수 있지만 잠금 필드는 두지 않는다 (2026-12-17 PM 결정). 발송이 실패하면(`EMAIL_FAILED`, `EMAIL_DAILY_LIMIT`) `reply`를 저장하지 않고 상태도 바꾸지 않는다. 키가 없는 환경(Preview·Staging)은 `email: 'SKIPPED_NO_KEY'`로 저장·ANSWERED 처리하고, 화면에는 안내 문구 없이 정상 발송과 같게 보여 준다(2026-12-21 PM 결정). 운영에서 키가 없으면 `EMAIL_FAILED`다(13번).

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: web(`POST /api/inquiries`), admin(`/api/inquiries/...`).
- **이 명세 API 표의 BE(web·admin)는 모두 dev에 있다(#181, 2026-12-17).** 새 FE 작업은 MSW 없이 이 BE 코드에 맞춘다.
- **ADM-18 관련 과정 필터의 과정 목록은 04번 admin `GET /api/courses`(전체 관리자)를 쓴다** (2026-12-21 PM 결정). 비공개 과정도 그대로 보인다. 과정 등록·수정·삭제는 admin+ 그대로다.

## 완료 기준

- [ ] 비로그인 문의 접수 가능, 필수 동의 없으면 400.
- [ ] 10분 안에 6번째 제출하면 429와 `retryAfterSec`가 오고, 화면은 제출 버튼 바로 아래에 남은 분을 보여 주며 그동안 버튼이 비활성이다.
- [ ] 관리자 목록에서 유형·과정·상태 필터가 동작한다(manager 포함).
- [ ] 대시보드 "미처리 문의"는 `status = OPEN` 개수.
- [ ] 문의 접수가 성공하면 `trackEvent('inquiry_submit')`를 보낸다(문의 유형만 값으로 허용, 개인정보 값 없음).

## TBD

없음(2026-12-11 확정). 횟수 제한은 00번(IP당 10분에 5회).
