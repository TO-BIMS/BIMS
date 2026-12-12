# 13. 알림 · 이메일

> 출처: 콘텐츠 기획서 7.3, 7.4, 9장 · 개발 가이드 14장. **1차 기능.** 개발 완료 시점에 실제 이메일로 시연한다.

## 메일 4종 (모두 1차)

| 함수 | 호출 위치 | 시점 |
| --- | --- | --- |
| `notify.applicationReceived({ to, name, cohort })` | web 신청 API | 신청 저장 직후 |
| `notify.accepted({ to, name, cohort, inviteUrl, expiresAt })` | admin 승인·재발급 API | 승인 트랜잭션 후 |
| `notify.rejected({ to, name, cohort })` | admin 불합격 API | 불합격 확정 후 |
| `notify.inquiryReply({ to, name, inquiryType, inquiryContent, answer })` | admin 문의 답변 API | "답변 보내기" |

구현 위치: `apps/<app>/src/lib/email/notify.ts`(web·admin이 같은 인터페이스). 템플릿은 React Email 컴포넌트, 서비스는 Resend.

## 환경별 동작 (MUST)

| 환경 | 실제 발송 | 서버 로그 (초대 링크 등) |
| --- | --- | --- |
| 로컬 개발 (`pnpm dev`) | `RESEND_API_KEY`가 있으면 발송, 없으면 생략 | **출력** — 메일함을 열지 않고 링크를 복사해 테스트 |
| Preview · Staging | 하지 않음 (키를 넣지 않음) | 출력하지 않음 |
| Production | **발송** | **출력하지 않음** (console 전부 제거) |

- 로그 출력은 **개발 모드에서만** 실행한다: `if (process.env.NODE_ENV === 'development') { ... }`.
- 그 외의 `console.log`는 ESLint(CI에서 error)가 막으므로 별도의 console 제거 빌드 설정(`removeConsole` 등)은 두지 않는다.

```ts
// 개발 모드 전용: 메일함을 열지 않고 초대 링크를 확인하기 위한 로그.
if (process.env.NODE_ENV === 'development') {
  // eslint-disable-next-line no-console
  console.info(`[notify] accepted → ${to} / ${inviteUrl}`)
}
```

- 이 파일 밖에서 `console.*`로 초대 링크를 찍지 않는다.
- 발송 실패는 호출한 처리(신청, 승인, 불합격)를 실패시키지 않는다. 실패를 기록하고 관리자 화면에 경고를 보여 준다. 문의 답변은 발송 실패 시 상태를 ANSWERED로 바꾸지 않는다.

## 규칙

- 보내는 이름: **T/O Camp**. 발신 전용 주소. 발신 도메인 SPF·DKIM 설정 필요.
- 일일 발송 상한 `EMAIL_DAILY_LIMIT = 80`(KST 하루 기준, Resend 무료 100통보다 낮게). 초과 시 발송 생략 + 관리자 화면 경고. 신청·승인 처리 자체는 성공한다.
  - 세는 법: 발송 직전에 `email_daily_counts`(01번)의 오늘(KST) 문서를 `$inc: { count: 1 }`·upsert로 올리고, 올린 값이 80을 넘으면 보내지 않고 `SKIPPED_DAILY_LIMIT`. 실패한 발송도 1통으로 센다. 키가 없는 환경(`SKIPPED_NO_KEY`)은 세지 않는다.
- 템플릿: 콘텐츠 기획서 **7.4장 문구를 그대로**. 구조: 공통 안내문(한·영) → 본문(한) → 본문(영) → 공통 바닥글(한·영).
- 변수: `name`, `course`, `cohortNo`, `inviteUrl`, `expiresAt`(KST 날짜), `inquiryType`(영어 본문은 Course application / Curriculum / Cost and funding / Other), `inquiryContent`, `answer`.
- `inviteUrl` 기준 주소는 `APP_BASE_URL`(Preview 주소가 들어가지 않게).
- 승인·불합격·답변 보내기 버튼은 "OOO@…로 발송됩니다" 확인 창을 거친다.

## 완료 기준

- [ ] 로컬 개발에서 승인하면 서버 로그에 `[notify] accepted → 이메일 / 초대 링크`가 찍히고, 링크로 바로 연동할 수 있다.
- [ ] Production에서 승인해도 `[notify]` 로그가 찍히지 않는다(개발 모드 조건).
- [ ] Production에서 신청·승인·불합격·답변 보내기 시 메일이 실제로 도착한다(템플릿 7.4 문구).
- [ ] 키가 없는 환경(Preview·Staging)에서는 발송하지 않고 오류도 나지 않는다.
- [ ] CI ESLint 통과(예외 주석은 notify 파일에만).
