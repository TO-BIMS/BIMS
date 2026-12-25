# 13. 알림 · 이메일

> 출처: 콘텐츠 기획서 7.3, 7.4, 9장 · 개발 가이드 14장. **1차 기능.** 개발 완료 시점에 실제 이메일로 시연한다.

## 메일 5종 (모두 1차)

| 함수 | 호출 위치 | 시점 |
| --- | --- | --- |
| `notify.applicationReceived({ to, name, cohort })` | web 신청 API | 신청 저장 직후 |
| `notify.accepted({ to, name, cohort, inviteUrl, expiresAt })` | admin 승인·재발송 API | 승인·재발송 트랜잭션 후 |
| `notify.rejected({ to, name, cohort })` | admin 불합격 API | 불합격 확정 후 |
| `notify.acceptanceCanceled({ to, name, cohort })` | admin 합격 취소 API(05번) | 합격 취소 후 (2026-12-26 PM 결정) |
| `notify.inquiryReply({ to, name, inquiryType, inquiryContent, answer })` | admin 문의 답변 API | "답변 보내기" |

인자 타입(호출하는 05·07·11 담당자용, 모두 `Promise<EmailResult>`를 돌려준다):

| 함수 | 인자 |
| --- | --- |
| `applicationReceived`, `rejected`, `acceptanceCanceled` | `{ to: string; name: string; cohort: CohortRef }` |
| `accepted` | 위 + `inviteUrl: string; expiresAt: Date` |
| `inquiryReply` | `{ to: string; name: string; inquiryType: InquiryType; inquiryContent: string; answer: string }` |

- `CohortRef` = `{ courseCode: string; number: number }`, `@/lib/email`에서 import한다.
- `expiresAt`은 초대 코드의 만료 시각 `Date`를 그대로 넘긴다. 메일 모듈이 KST 날짜(`YYYY-MM-DD`)로 바꾼다. 호출하는 쪽에서 문자열로 바꾸지 않는다.
- `inquiryType`은 enum 값(`APPLY`·`CURRICULUM`·`COST`·`ETC`)을 넘긴다. 한국어 본문에는 11번 이름, 영어 본문에는 7.4 이름이 들어간다.

- `cohort`: `{ courseCode: string; number: number }`. 본문 `{{course}}`에는 과정 코드(`courses.code`, 예: FE), `{{cohortNo}}`에는 기수 번호(예: 16)를 넣는다 → "FE 16기"(2026-12-13 확정). 호출하는 API(05·07·11)는 이 모양으로 넘긴다.

구현 위치: 새 패키지 `packages/email`(`@repo/email`, 서버 전용)에 발송·템플릿·`notify` 5종을 한 벌 둔다. 앱은 `apps/<app>/src/lib/email/notify.ts`(+ barrel)에서 다시 export만 하고 `@/lib/email`로 쓴다(`@repo/storage`와 같은 방식, 2026-12-13 확정). 템플릿은 React Email 컴포넌트, 서비스는 Resend.

## 환경별 동작 (MUST)

| 환경 | 실제 발송 | 서버 로그 (초대 링크 등) |
| --- | --- | --- |
| 로컬 개발 (`pnpm dev`) | `RESEND_API_KEY`가 있으면 발송, 없으면 생략 | **출력** — 메일함을 열지 않고 링크를 복사해 테스트 |
| Preview · Staging | 하지 않음 (키를 넣지 않음) | 출력하지 않음 |
| Production | **발송** | **출력하지 않음** (console 전부 제거) |

- 로그는 **합격 메일(`accepted`)만** 남긴다(받는 주소와 초대 링크). 나머지 4종은 로그를 남기지 않는다(2026-12-13 확정).
- 로그 출력은 **개발 모드에서만** 실행한다: `if (process.env.NODE_ENV === 'development') { ... }`.
- 그 외의 `console.log`는 ESLint(CI에서 error)가 막으므로 별도의 console 제거 빌드 설정(`removeConsole` 등)은 두지 않는다.

```ts
// 개발 모드 전용: 메일함을 열지 않고 초대 링크를 확인하기 위한 로그.
if (process.env.NODE_ENV === 'development') {
  // eslint-disable-next-line no-console
  console.info(`[notify] accepted → ${to} / ${inviteUrl}`)
}
```

- 이 로그는 `packages/email/src/notify.ts` 한 곳에만 둔다. 그 밖에서 `console.*`로 초대 링크를 찍지 않는다.
- 발송 실패는 호출한 처리(신청, 승인, 불합격)를 실패시키지 않는다. 실패는 `EmailResult`(`FAILED`)로 돌려줘 호출한 API가 관리자 화면에 경고를 보여 주게 하고, Sentry에도 보고한다. Sentry에는 메일 종류와 Resend 에러 이름만 보내고 받는 주소·이름 같은 개인정보는 넣지 않는다(2026-12-13 확정).
- 관리자 화면 경고 문구(2026-12-14 확정, 승인·초대 재발송은 2026-12-26 PM 결정으로 다시 시도하는 방법을 안내): 승인 `FAILED` "승인은 완료됐지만 초대 메일 전송에 실패했습니다. 초대 메일을 재발송해 주세요."(같은 신청 상세에 재발송 버튼이 있다), 재발송 `FAILED` "초대 메일 전송에 실패했습니다. 다시 시도해 주세요.", 승인·재발송 `SKIPPED_DAILY_LIMIT` "오늘 발송 한도를 넘어 초대 메일을 보내지 못했습니다. 내일 초대 메일을 재발송해 주세요.", 불합격·합격 취소 `FAILED` "처리는 완료됐지만 메일 발송에 실패했습니다.", 불합격·합격 취소 `SKIPPED_DAILY_LIMIT` "처리는 완료됐지만 오늘 발송 한도를 넘어 메일을 보내지 못했습니다.", 공통 `SKIPPED_NO_KEY` "이 환경에서는 메일을 보내지 않습니다." `SENT`면 경고 없음. 화면 상단 경고 배너(화면설계서 "메일 미발송 경고"). 문의 답변은 11번(발송 실패 시 저장하지 않음)을 따른다. 문의 답변은 발송 실패 시 상태를 ANSWERED로 바꾸지 않는다.

## 규칙

- 보내는 주소: **`T/O Camp <no-reply@mail.bims.kr>`**(발신 전용, 환경 변수 `EMAIL_FROM`. production과, 로컬에 `RESEND_API_KEY`를 넣는 사람의 `.env.local`에 같은 값을 넣는다. 비어 있으면 Resend가 거절해 `FAILED`가 되고 1통으로 세진다, 2026-12-13). Resend에 서브도메인 `mail.bims.kr`를 등록하고 Cloudflare DNS에 SPF·DKIM을 추가한다(PM 작업, BE가 DNS 값과 절차를 정리해 전달, 2026-12-13 확정).
- 로컬 `RESEND_API_KEY`는 **메일을 실제로 받아 볼 사람만** `.env.local`에 넣는다. Resend 무료 한도(하루 100통)는 계정 전체가 같이 쓰고, dev DB와 prod DB는 따로 세기 때문이다. 키가 없으면 `SKIPPED_NO_KEY`로 건너뛰고 초대 링크는 개발 로그로 확인한다(2026-12-13 확정).
- **운영(`VERCEL_ENV === 'production'`)에서 키가 없으면 `FAILED`로 돌려주고 Sentry에 보고한다** (2026-12-21 PM 결정, #266). 발송 수는 세지 않는다. `SKIPPED_NO_KEY`는 운영이 아닌 환경에서만 나온다.
- Resend 도메인 설정: 열람 추적·클릭 추적은 **끈다**(초대 링크가 추적 주소로 바뀌지 않게, 받는 사람 모르게 열람을 기록하지 않게). 수신도 끈다(발신 전용, 2026-12-13 확정).
- 일일 발송 상한 `EMAIL_DAILY_LIMIT = 80`(KST 하루 기준, Resend 무료 100통보다 낮게). 초과 시 발송 생략 + 관리자 화면 경고. 신청·승인 처리 자체는 성공한다.
  - 세는 법: 발송 직전에 `email_daily_counts`(01번)의 오늘(KST) 문서를 `$inc: { count: 1 }`·upsert로 올리고, 올린 값이 80을 넘으면 보내지 않고 `SKIPPED_DAILY_LIMIT`. 실패한 발송도 1통으로 센다. 키가 없는 환경(`SKIPPED_NO_KEY`)은 세지 않는다.
- 템플릿: 콘텐츠 기획서 **7.4장 문구를 그대로**. 구조: 공통 안내문(한·영) → 본문(한) → 본문(영) → 공통 바닥글(한·영).
- 변수: `name`, `course`, `cohortNo`, `inviteUrl`, `expiresAt`(KST 날짜), `inquiryType`(영어 본문은 Course application / Curriculum / Cost and funding / Other), `inquiryContent`, `answer`.
- `inviteUrl` 기준 주소는 `APP_BASE_URL`(Preview 주소가 들어가지 않게).
- 승인·불합격·합격 취소·초대 메일 재발송·답변 보내기 버튼은 "OOO@…로 발송됩니다" 확인 창을 거친다.

## 완료 기준

- [ ] 로컬 개발에서 승인하면 서버 로그에 `[notify] accepted → 이메일 / 초대 링크`가 찍히고, 링크로 바로 수강을 확정할 수 있다.
- [ ] Production에서 승인해도 `[notify]` 로그가 찍히지 않는다(개발 모드 조건).
- [ ] Production에서 신청·승인·불합격·답변 보내기 시 메일이 실제로 도착한다(템플릿 7.4 문구).
- [ ] 키가 없는 환경(Preview·Staging)에서는 발송하지 않고 오류도 나지 않는다.
- [ ] CI ESLint 통과(예외 주석은 `packages/email/src/notify.ts`에만).
- [ ] Resend 발송이 실패하면 `FAILED`를 돌려주고 Sentry에 메일 종류·에러 이름만 보고된다(개인정보 없음).
