# 06. 초대 코드 · 수강 확정

> 2026-12-26 PM 결정으로 "계정 연동"의 이름을 **"수강 확정"**으로 바꾸고, 수강생을 만드는 시점을 승인에서 수강 확정으로 옮겼다. 경로 `/link`, 동의 종류 `LINK`, 필드 `agreeLink`·`linkedAt`·`linkConsent`, 에러 코드는 이름을 그대로 쓴다.

> 출처: 콘텐츠 기획서 7.1, 5.6, 6.4. 데이터: 01번 `invite_codes`, `students`, `user`.

## 범위

- 1차: 초대 링크로 들어오는 **수강 확정 페이지**, 로그인·가입 후 복귀, 전화번호·성별 입력 + 동의 + "수강 확정하기" POST(수강생 생성), 관리자 재발급·연결 해제
- 제외: 마이페이지에서 코드 입력(수강 확정은 초대 링크로만), 전화번호·성별 조회·수정 UI

## 흐름

초대 링크: `${APP_BASE_URL}/invite/<code>`

| 상황 | 화면 |
| --- | --- |
| 로그인 안 됨 | 코드 상태 확인 후 "로그인" / "회원가입" 버튼. 둘 다 `returnTo=/invite/<code>` |
| 로그인됨 | "OOO(닉네임) 계정으로 T/O Camp FE 16기 수강을 확정합니다" + 전화번호·성별 입력 + 개인정보 동의 + **"수강 확정하기"** 버튼 |
| 확정 완료 | "수강이 확정되었습니다" + "이제 QR 출결과 기수 커뮤니티를 이용할 수 있습니다." + 기수 뱃지("FE 16") |
| 코드 무효·만료·사용됨 | 상태별 안내 문구, 입력 폼 숨김. **만료·무효**는 "재발급이 필요하면 문의하기로 요청해 주세요" 안내 + 문의하기(`/contact`) 링크. 관리자는 문의를 보고 신청 상세(05번)에서 재발송 |

## API (web)

| 메서드 | 경로 | 인증 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/invites/[code]` | 없음 | 코드 상태와 기수 이름만 반환. **코드를 소모하지 않음** |
| POST | `/api/invites/[code]/link` | 회원 | 수강 확정 |

요청·응답 모양은 아래 "API 스키마". 수강생 이름·이메일은 반환하지 않는다. 성별 선택지는 남 / 여이고, 고르지 않고 제출하면 화면에 "성별을 선택해 주세요."를 보여 준다(2026-12-22 PM 결정, #318).

POST 처리 (MUST, 트랜잭션):

1. 검증: 전화번호 형식(한국 휴대폰, 하이픈 유무 허용 후 숫자만 저장), 성별 enum, 동의 필수. 공용 `createRouteHandler`가 먼저 하므로 400이 아래 오류보다 앞선다(다른 API와 같음, 2026-12-17).
2. `requireActiveMember`. 코드 조회, 없으면 404 "존재하지 않는 초대 링크입니다."(GET과 같음, 2026-12-17).
3. 상태 판정: `usedAt` 있음 → 지금 이 코드로 연결돼 있는 본인이면 409 "이미 수강을 확정했습니다.", 아니면 409 "이미 사용된 코드입니다". `revokedAt` → 410. `expiresAt < now` → 410.
4. 신청이 `ACCEPTED`(확정 대기)도 `CONFIRMED`(계정을 다시 연결하는 수강생)도 아니면 410. `CONFIRMED`인데 수강생이 `DROPPED`면 410.
5. 같은 회원이 이미 같은 기수의 다른 수강생과 연결돼 있으면 409.
6. 인증번호가 필요한 회원이면 확인한다. 틀리면 400 `fields.emailCode`(2026-12-28 PM 결정).
7. 수강생을 저장한다 (2026-12-26 PM 결정).
   - `ACCEPTED`: `students`를 **새로 만든다**. `name`·`email`·`cohortId`·`applicationId`는 신청 값, `status: ENROLLED`, `phone`, `gender`, `userId`, `linkedAt`, `linkConsent`. 신청은 `status: CONFIRMED`, `confirmedAt`, `studentId`. 신청을 고칠 때 `status: ACCEPTED`를 조건으로 걸어 합격 취소와 겹치면 저장하지 않고 410이다.
   - `CONFIRMED`(다시 연결): 있는 수강생의 `phone`, `gender`, `userId`, `linkedAt`, `linkConsent`만 바꾼다. 수강생을 새로 만들지 않는다.
8. `invite_codes`에 `usedAt`, `usedBy` 저장.
9. 응답 `{ data: { cohortName } }` (전화번호·성별을 돌려주지 않음).

## 관리자 API (07번에도 표기)

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| POST | `/api/applications/[id]/invite` | admin+ | **초대 메일 재발송**(ADM-08 버튼, 확정 대기): 05번 (2026-12-26 PM 결정) |
| POST | `/api/students/[id]/invite` | admin+ | **초대 메일 재발송**(ADM-10 버튼, 연결된 계정이 없는 수강생): 07번. 두 API는 같은 서버 함수를 쓴다. 기존 유효 코드 `revokedAt`, 새 코드 생성, 새 초대 링크 메일 발송(`notify.accepted` 재호출). 같은 신청에 60초 안에 다시 보내면 429. 메일이 가지 않았으면 바로 다시 보낼 수 있다(07번) |
| POST | `/api/students/[id]/unlink` | admin+ | 연결 해제: `userId`, `linkedAt` 제거. 전화번호·성별은 유지. 코드는 바꾸지 않아 계속 "사용됨"이고, 그 링크로 다시 들어오면 본인도 "이미 사용된 코드입니다"를 본다(2026-12-16 PM 결정). 다시 연결은 재발송으로. 연결을 해제해도 계속 수강생이다 |

## 규칙

- MUST: 링크 GET만으로는 아무것도 바뀌지 않는다.
- MUST: 가입 이메일과 신청 이메일이 달라도 허용한다. 대신 **신청 이메일로 보낸 인증번호**를 확인해 본인인지 가린다. 초대 링크만 얻은 사람은 수강을 확정할 수 없다(2026-12-28 PM 결정, 13번 "이메일 인증번호").
- 인증한 가입 이메일(`emailVerified: true`)이 신청 이메일과 같으면 인증번호를 다시 받지 않는다. 서버가 POST에서도 같은 조건을 확인한다(2026-12-28 PM 결정).
- MUST: 신청 이메일을 응답이나 화면에 넣지 않는다. 화면에는 "수강신청 때 쓴 이메일로 인증번호를 보냅니다."만 보여 준다.
- MUST: 한 회원이 여러 기수의 수강생이 될 수 있다.
- MUST: 전화번호·성별은 이 POST 외의 회원 API로 읽거나 바꿀 수 없다.

## API 스키마 (확정 2026-12-11)

00번 "스키마 표기법". `InviteState`는 admin(07번)도 쓰므로 `@repo/db/schemas/invites/`, 나머지는 `apps/web/src/lib/schema/invites/`.

```ts
type InviteState = 'VALID' | 'EXPIRED' | 'USED' | 'REVOKED'  // 판정 순서: 사용됨 > 무효 > 만료 > 유효

// 관리자 화면의 최신 코드 요약(05·07번). apps/admin/src/lib/schema/invites/ (2026-12-26)
type InviteSummary = { state: InviteState; expiresAt: IsoDateTime; emailFailed: boolean }

type InviteInfo = {
  state: InviteState        // 신청이 CANCELED이거나 수강생이 DROPPED면 REVOKED
  cohortName: string
  cohortBadge: string       // 기수 뱃지 'FE 16' (10번 "기수 뱃지" 표기, 2026-12-26)
  expiresAt: IsoDateTime
  needsEmailCode: boolean   // 인증번호가 필요하면 true. 비로그인은 true (2026-12-28)
  linkedToMe: boolean       // 로그인 회원이 이 코드로 지금 연결돼 있는 본인이면 true. 연결이 해제됐거나 비로그인이면 false
}

type LinkInviteRequest = {
  phone: string             // phoneInput (숫자만 저장)
  gender: 'MALE' | 'FEMALE'
  emailCode?: string        // needsEmailCode가 true면 필수 (2026-12-28)
  agreeLink: true
}
type LinkInviteResponse = { cohortName: string }
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `GET /api/invites/[code]` | | `InviteInfo` | 404 `NOT_FOUND` "존재하지 않는 초대 링크입니다." |
| `POST /api/invites/[code]/link` | `LinkInviteRequest` | `LinkInviteResponse` | 400, 401, 403 `BANNED`, 404 "존재하지 않는 초대 링크입니다.", 409 `ALREADY_LINKED` "이미 수강을 확정했습니다."(본인), 409 `CODE_USED` "이미 사용된 코드입니다.", 409 `COHORT_ALREADY_LINKED` "이미 이 기수의 수강생으로 등록된 계정입니다.", 410 `INVITE_EXPIRED` "만료된 초대 링크입니다.", 410 `INVITE_REVOKED` "더 이상 사용할 수 없는 초대 링크입니다." |

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: web(`/api/invites/[code]`, `/api/invites/[code]/link`), admin(`/api/students/[id]/invite`, `/api/students/[id]/unlink`, 07번과 같은 엔드포인트).
- **web 2개(`/api/invites/[code]`, `/link`)는 dev에 있다(#185, 2026-12-17).** WEB-15는 MSW 없이 이 BE 코드에 맞춘다. admin 재발급·연결 해제도 dev에 있다(#191).

## 완료 기준

- [ ] 로그인 없이 초대 링크 → 가입 → 자동 로그인 → 수강 확정 페이지로 복귀.
- [ ] 수강을 확정하면 그때 수강생 1명이 생기고 신청이 "수강 확정"으로 바뀐다. 확정 전에는 수강생 문서가 없다.
- [ ] 계정 연결을 해제한 수강생이 새 링크로 다시 연결하면 수강생이 새로 생기지 않고 출결 기록이 그대로 있다.
- [ ] 합격이 취소된 신청의 초대 링크는 410이다.
- [ ] 다른 사람이 초대 링크를 열어도 인증번호 없이는 400이고 수강생이 생기지 않는다.
- [ ] 다른 이메일로 가입한 합격자도 신청 이메일로 받은 인증번호로 수강을 확정할 수 있다.
- [ ] 확정 후 같은 코드로 다른 계정이 시도하면 409 "이미 사용된 코드입니다".
- [ ] 연결을 해제한 뒤 같은 링크로 들어오면 상태는 `USED`, `linkedToMe`는 `false`이고 "이미 사용된 코드입니다"가 보인다.
- [ ] 만료(30일 경과) 코드는 410.
- [ ] 확정 후 web의 어떤 회원 API 응답에도 phone, gender가 없다.
- [ ] 재발급하면 이전 코드는 410, 새 코드는 사용 가능.
- [ ] 60초 안에 다시 재발송하면 429이고, 코드와 메일이 새로 생기지 않는다. 동시에 두 번 요청해도 메일은 한 통이다.
- [ ] 승인이나 재발송의 메일이 가지 않았으면 60초 안이라도 바로 재발송할 수 있다 (2026-12-26 PM 결정).

## TBD

없음(2026-12-11 확정). 전화번호는 숫자만 저장(`01012345678`, 입력은 하이픈 유무 허용), 화면 표시는 `010-1234-5678`. 연결 해제 시 전화번호·성별은 유지한다.
