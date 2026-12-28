# 13. 알림 · 이메일

> 출처: 콘텐츠 기획서 7.3, 7.4, 9장 · 개발 가이드 14장. **1차 기능.** 개발 완료 시점에 실제 이메일로 시연한다.

## 메일 6종 (모두 1차)

| 함수 | 호출 위치 | 시점 |
| --- | --- | --- |
| `notify.applicationReceived({ to, name, cohort })` | web 신청 API | 신청 저장 직후 |
| `notify.accepted({ to, name, cohort, inviteUrl, expiresAt })` | admin 승인·재발송 API | 승인·재발송 트랜잭션 후 |
| `notify.rejected({ to, name, cohort })` | admin 불합격 API | 불합격 확정 후 |
| `notify.acceptanceCanceled({ to, name, cohort })` | admin 합격 취소 API(05번) | 합격 취소 후 (2026-12-26 PM 결정) |
| `notify.inquiryReply({ to, name, inquiryType, inquiryContent, answer })` | admin 문의 답변 API | "답변 보내기" |
| `notify.emailCode({ to, code })` | web 인증번호 발송 API | "인증번호 받기" (2026-12-28 PM 결정) |

인자 타입(호출하는 05·07·11 담당자용, 모두 `Promise<EmailResult>`를 돌려준다):

| 함수 | 인자 |
| --- | --- |
| `applicationReceived`, `rejected`, `acceptanceCanceled` | `{ to: string; name: string; cohort: CohortRef }` |
| `accepted` | 위 + `inviteUrl: string; expiresAt: Date` |
| `inquiryReply` | `{ to: string; name: string; inquiryType: InquiryType; inquiryContent: string; answer: string }` |
| `emailCode` | `{ to: string; code: string }` |

- `CohortRef` = `{ courseCode: string; number: number }`, `@/lib/email`에서 import한다.
- `expiresAt`은 초대 코드의 만료 시각 `Date`를 그대로 넘긴다. 메일 모듈이 KST 날짜(`YYYY-MM-DD`)로 바꾼다. 호출하는 쪽에서 문자열로 바꾸지 않는다.
- `inquiryType`은 enum 값(`APPLY`·`CURRICULUM`·`COST`·`ETC`)을 넘긴다. 본문에는 11번 이름이 들어간다.

- `cohort`: `{ courseCode: string; number: number }`. 본문 `{{course}}`에는 과정 코드(`courses.code`, 예: FE), `{{cohortNo}}`에는 기수 번호(예: 16)를 넣는다 → "FE 16기"(2026-12-13 확정). 호출하는 API(05·07·11)는 이 모양으로 넘긴다.

구현 위치: 새 패키지 `packages/email`(`@repo/email`, 서버 전용)에 발송·템플릿·`notify` 6종을 한 벌 둔다. 앱은 `apps/<app>/src/lib/email/notify.ts`(+ barrel)에서 다시 export만 하고 `@/lib/email`로 쓴다(`@repo/storage`와 같은 방식, 2026-12-13 확정). 템플릿은 React Email 컴포넌트, 서비스는 Resend.

## 환경별 동작 (MUST)

| 환경 | 실제 발송 | 서버 로그 (초대 링크 등) |
| --- | --- | --- |
| 로컬 개발 (`pnpm dev`) | `RESEND_API_KEY`가 있으면 발송, 없으면 생략 | **출력** — 메일함을 열지 않고 링크를 복사해 테스트 |
| Preview · Staging | 하지 않음 (키를 넣지 않음) | 출력하지 않음 |
| Production | **발송** | **출력하지 않음** (console 전부 제거) |

- 로그는 **합격 메일(`accepted`)만** 남긴다(받는 주소와 초대 링크). 나머지 5종은 로그를 남기지 않는다(2026-12-13 확정).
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
- 일일 발송 상한 `EMAIL_DAILY_LIMIT = 90`(KST 하루 기준, Resend 무료 100통보다 낮게. 2026-12-28 PM 결정, 이전 80). 초과 시 발송 생략 + 관리자 화면 경고. 신청·승인 처리 자체는 성공한다.
  - 세는 법: 발송 직전에 `email_daily_counts`(01번)의 오늘(KST) 문서를 `$inc: { count: 1 }`·upsert로 올리고, 올린 값이 90을 넘으면 보내지 않고 `SKIPPED_DAILY_LIMIT`. 실패한 발송도 1통으로 센다. 키가 없는 환경(`SKIPPED_NO_KEY`)은 세지 않는다.
- 템플릿: 콘텐츠 기획서 **7.4장 문구를 그대로**. 구조: 공통 안내문(한·영) → 본문(한) → 공통 바닥글(한). 제목도 한국어만 쓴다. 영어는 공통 안내문에만 둔다(2026-12-27 PM 결정).
- 변수: `name`, `course`, `cohortNo`, `inviteUrl`, `expiresAt`(KST 날짜), `inquiryType`(11번 이름), `inquiryContent`, `answer`.
- `inviteUrl` 기준 주소는 `APP_BASE_URL`(Preview 주소가 들어가지 않게).
- 승인·불합격·합격 취소·초대 메일 재발송·답변 보내기 버튼은 "OOO@…로 발송됩니다" 확인 창을 거친다.

## 이메일 인증번호 (2026-12-28 PM 결정)

수강신청(05번), 문의(11번), 회원가입(02번), 수강 확정(06번)이 함께 쓴다. 이메일을 두 번 입력하는 칸과 "실제 이메일 사용 확인" 체크박스를 대신한다.

1. "인증번호 받기"를 누르면 `POST /api/email-verifications`가 6자리 숫자를 메일로 보낸다.
2. 폼을 제출할 때 `emailCode`를 함께 보내고, 서버가 다른 검사를 모두 통과한 뒤 저장 직전에 확인한다. 확인만 하는 API는 없다.

```ts
type EmailVerificationRequest =
  | { purpose: 'APPLICATION' | 'INQUIRY' | 'SIGN_UP'; email: string } // emailInput
  | { purpose: 'LINK'; inviteCode: string } // 로그인 필요. 서버가 신청 이메일로 보낸다
```

| 엔드포인트 | 응답 | 에러 |
| --- | --- | --- |
| `POST /api/email-verifications` (web) | 201 `Ok` | 400, 429 `RATE_LIMITED`, 429 `EMAIL_DAILY_LIMIT` "오늘 발송 한도를 넘었습니다. 내일 다시 시도해 주세요.", 502 `EMAIL_FAILED` "메일 발송에 실패했습니다. 잠시 후 다시 시도해 주세요.". `LINK`는 401과 06번 초대 코드 오류도 |

- 번호는 10분 동안 쓸 수 있고, 5번까지 확인할 수 있다. 맞으면 지워서 두 번 쓰지 못한다. 용도가 다르면 쓸 수 없다. 저장은 `email_verifications`(01번).
- 실패 문구(`fields.emailCode`): 비었거나 6자리가 아니면 "인증번호 6자리를 입력해 주세요.", 틀리면 "인증번호가 올바르지 않습니다.", 만료되었거나 5번을 넘기면 "인증번호를 다시 받아 주세요."
- 화면은 네 폼이 web 공용 `EmailCodeField`(`apps/web/src/components/ui/email-code-field.tsx`)를 함께 쓴다. 입력칸 예시 글자는 "숫자 6자리"(2026-12-28 PM 결정). 다시 받기가 실패해도 먼저 받은 번호는 쓸 수 있으므로 입력한 값을 지우지 않는다.
- 발송 제한: IP당 용도별 10분 5회, 받는 이메일당 10분 5회.
- 하루 한도: 오늘 보낸 메일이 70통(`EMAIL_CODE_DAILY_LIMIT`) 미만일 때만 보낸다. 합격 메일 같은 다른 메일이 쓸 20통을 남기기 위해서다. 한도에 닿으면 다음 날까지 네 기능을 새로 제출할 수 없다.
- MUST: 메일 키가 없는 로컬·Preview·Staging에서만 번호가 `000000`이다. 운영에서는 키가 없어도 쓰지 않고 502로 실패한다.
- MUST: 번호를 로그·Sentry·응답에 넣지 않는다. 회원가입에서 이미 가입한 이메일인지 알려 주지 않는다.

## 완료 기준

- [ ] 맞는 인증번호는 한 번만 통과한다. 5번 틀리거나 10분이 지나면 맞는 번호도 400이다.
- [ ] 오늘 70통을 보냈으면 인증번호는 429이고 합격 메일은 발송된다.
- [ ] 로컬 개발에서 승인하면 서버 로그에 `[notify] accepted → 이메일 / 초대 링크`가 찍히고, 링크로 바로 수강을 확정할 수 있다.
- [ ] Production에서 승인해도 `[notify]` 로그가 찍히지 않는다(개발 모드 조건).
- [ ] Production에서 신청·승인·불합격·답변 보내기 시 메일이 실제로 도착한다(템플릿 7.4 문구).
- [ ] 키가 없는 환경(Preview·Staging)에서는 발송하지 않고 오류도 나지 않는다.
- [ ] CI ESLint 통과(예외 주석은 `packages/email/src/notify.ts`에만).
- [ ] Resend 발송이 실패하면 `FAILED`를 돌려주고 Sentry에 메일 종류·에러 이름만 보고된다(개인정보 없음).
