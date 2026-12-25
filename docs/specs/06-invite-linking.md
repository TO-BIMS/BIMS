# 06. 초대 코드 · 계정 연동

> 출처: 콘텐츠 기획서 7.1, 5.6, 6.4. 데이터: 01번 `invite_codes`, `students`, `user`.

## 범위

- 1차: 초대 링크로 들어오는 **계정 연동 페이지**, 로그인·가입 후 복귀, 전화번호·성별 입력 + 동의 + "계정 연동" POST, 관리자 재발급·연결 해제
- 제외: 마이페이지에서 코드 입력(연동은 초대 링크로만), 전화번호·성별 조회·수정 UI

## 흐름

초대 링크: `${APP_BASE_URL}/invite/<code>`

| 상황 | 화면 |
| --- | --- |
| 로그인 안 됨 | 코드 상태 확인 후 "로그인" / "회원가입" 버튼. 둘 다 `returnTo=/invite/<code>` |
| 로그인됨 | "OOO(닉네임) 계정에 T/O Camp FE 16기를 연동합니다" + 전화번호·성별 입력 + 개인정보 동의 + **"계정 연동"** 버튼 |
| 코드 무효·만료·사용됨 | 상태별 안내 문구, 연동 폼 숨김. **만료·무효**는 "재발급이 필요하면 문의하기로 요청해 주세요" 안내 + 문의하기(`/contact`) 링크. 관리자는 문의를 보고 07번 재발급 API로 처리 |

## API (web)

| 메서드 | 경로 | 인증 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/invites/[code]` | 없음 | 코드 상태와 기수 이름만 반환. **코드를 소모하지 않음** |
| POST | `/api/invites/[code]/link` | 회원 | 연동 실행 |

요청·응답 모양은 아래 "API 스키마". 수강생 이름·이메일은 반환하지 않는다. 성별 선택지는 남 / 여이고, 고르지 않고 제출하면 화면에 "성별을 선택해 주세요."를 보여 준다(2026-12-22 PM 결정, #318).

POST 처리 (MUST, 트랜잭션):

1. 검증: 전화번호 형식(한국 휴대폰, 하이픈 유무 허용 후 숫자만 저장), 성별 enum, 동의 필수. 공용 `createRouteHandler`가 먼저 하므로 400이 아래 오류보다 앞선다(다른 API와 같음, 2026-12-17).
2. `requireActiveMember`. 코드 조회, 없으면 404 "존재하지 않는 초대 링크입니다."(GET과 같음, 2026-12-17).
3. 상태 판정: `usedAt` 있음 → 지금 이 코드로 연동돼 있는 본인이면 409 "이미 연결되었습니다", 아니면 409 "이미 사용된 코드입니다". `revokedAt` → 410. `expiresAt < now` → 410.
4. 수강생 `status === DROPPED`면 410.
5. 같은 회원이 이미 같은 기수 수강생과 연동돼 있으면 409.
6. `students`에 `phone`, `gender`, `userId`, `linkedAt`, `linkConsent` 저장.
7. `invite_codes`에 `usedAt`, `usedBy` 저장.
8. 응답 `{ data: { cohortName } }` (전화번호·성별을 돌려주지 않음).

## 관리자 API (07번에도 표기)

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| POST | `/api/students/[id]/invite` | admin+ | **초대 코드 재발송**(ADM-10 버튼): 기존 유효 코드 `revokedAt`, 새 코드 생성, 새 초대 링크 메일 발송(`notify.accepted` 재호출). 같은 수강생에게 60초 안에 다시 보내면 429. 메일이 가지 않았으면 바로 다시 보낼 수 있다(07번) |
| POST | `/api/students/[id]/unlink` | admin+ | 연결 해제: `userId`, `linkedAt` 제거. 전화번호·성별은 유지. 코드는 바꾸지 않아 계속 "사용됨"이고, 그 링크로 다시 들어오면 본인도 "이미 사용된 코드입니다"를 본다(2026-12-16 PM 결정). 재연동은 재발급으로 |

## 규칙

- MUST: 링크 GET만으로는 아무것도 바뀌지 않는다.
- MUST: 가입 이메일과 신청 이메일이 달라도 허용한다(코드를 가진 사람이 본인).
- MUST: 한 회원이 여러 기수와 연동될 수 있다.
- MUST: 전화번호·성별은 이 POST 외의 회원 API로 읽거나 바꿀 수 없다.

## API 스키마 (확정 2026-12-11)

00번 "스키마 표기법". `InviteState`는 admin(07번)도 쓰므로 `@repo/db/schemas/invites/`, 나머지는 `apps/web/src/lib/schema/invites/`.

```ts
type InviteState = 'VALID' | 'EXPIRED' | 'USED' | 'REVOKED'  // 판정 순서: 사용됨 > 무효 > 만료 > 유효

type InviteInfo = {
  state: InviteState        // 수강생이 DROPPED면 REVOKED
  cohortName: string
  expiresAt: IsoDateTime
  linkedToMe: boolean       // 로그인 회원이 이 코드로 지금 연동돼 있는 본인이면 true. 연결이 해제됐거나 비로그인이면 false
}

type LinkInviteRequest = {
  phone: string             // phoneInput (숫자만 저장)
  gender: 'MALE' | 'FEMALE'
  agreeLink: true
}
type LinkInviteResponse = { cohortName: string }
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `GET /api/invites/[code]` | | `InviteInfo` | 404 `NOT_FOUND` "존재하지 않는 초대 링크입니다." |
| `POST /api/invites/[code]/link` | `LinkInviteRequest` | `LinkInviteResponse` | 400, 401, 403 `BANNED`, 404 "존재하지 않는 초대 링크입니다.", 409 `ALREADY_LINKED` "이미 연결되었습니다."(본인), 409 `CODE_USED` "이미 사용된 코드입니다.", 409 `COHORT_ALREADY_LINKED` "이미 이 기수에 연동된 계정입니다.", 410 `INVITE_EXPIRED` "만료된 초대 링크입니다.", 410 `INVITE_REVOKED` "더 이상 사용할 수 없는 초대 링크입니다." |

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: web(`/api/invites/[code]`, `/api/invites/[code]/link`), admin(`/api/students/[id]/invite`, `/api/students/[id]/unlink`, 07번과 같은 엔드포인트).
- **web 2개(`/api/invites/[code]`, `/link`)는 dev에 있다(#185, 2026-12-17).** WEB-15는 MSW 없이 이 BE 코드에 맞춘다. admin 재발급·연결 해제도 dev에 있다(#191).

## 완료 기준

- [ ] 로그인 없이 초대 링크 → 가입 → 자동 로그인 → 연동 페이지로 복귀.
- [ ] 연동 후 같은 코드로 다른 계정이 시도하면 409 "이미 사용된 코드입니다".
- [ ] 연결을 해제한 뒤 같은 링크로 들어오면 상태는 `USED`, `linkedToMe`는 `false`이고 "이미 사용된 코드입니다"가 보인다.
- [ ] 만료(30일 경과) 코드는 410.
- [ ] 연동 후 web의 어떤 회원 API 응답에도 phone, gender가 없다.
- [ ] 재발급하면 이전 코드는 410, 새 코드는 사용 가능.
- [ ] 60초 안에 다시 재발송하면 429이고, 코드와 메일이 새로 생기지 않는다. 동시에 두 번 요청해도 메일은 한 통이다.
- [ ] 승인이나 재발송의 메일이 가지 않았으면 60초 안이라도 바로 재발송할 수 있다 (2026-12-26 PM 결정).

## TBD

없음(2026-12-11 확정). 전화번호는 숫자만 저장(`01012345678`, 입력은 하이픈 유무 허용), 화면 표시는 `010-1234-5678`. 연결 해제 시 전화번호·성별은 유지한다.
