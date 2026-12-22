# 16. 약관 · 동의

> 출처: 콘텐츠 기획서 9장(약관·동의가 필요한 곳, 작성 규칙) · 개발 가이드 17장 · **원문 `docs/planning/legal-texts.md`(v1.0, 2026-12-15 시행)**.

## 동의 지점

| 화면 | 받는 정보 | 필수 동의 (Consent.kind) | "자세히 보기"로 여는 전문 페이지 |
| --- | --- | --- | --- |
| 회원가입 (web) | 이메일, 비밀번호, 닉네임 | `TERMS`(게시판 운영 규칙 포함), `PRIVACY`, `AGE_14` | `TERMS` → `/terms`, `PRIVACY` → `/legal/signup-privacy`, `AGE_14`는 전문 없음(체크박스 문구로 끝) |
| 수강신청 (web) | 이름, 이메일, 포트폴리오, 자소서 | `APPLICATION` — 없으면 제출 불가 | `/legal/application` |
| 계정 연동 (web) | 전화번호, 성별, 이후 출결 기록·과제 제출 여부·팀 프로젝트 기록(2026-12-15) | `LINK` | `/legal/link` |
| 문의 (web) | 이름, 이메일, 내용 | `INQUIRY` | `/legal/inquiry` |

개인정보처리방침(`/privacy`)은 동의를 받는 문서가 아니라 공개 고지다(`Consent`로 저장하지 않음).

마케팅 수신 동의는 없다.

요청 필드 이름(00번 `agree`): 회원가입 `agreeTerms`·`agreePrivacy`·`agreeAge14`, 수강신청 `agreeApplication`, 계정 연동 `agreeLink`, 문의 `agreeInquiry`. 모두 `true`만 허용하고, 아니면 `fields`에 "필수 약관에 동의해 주세요."(2026-12-14 확정). 서버가 `LEGAL_VERSIONS`로 `Consent`를 만들어 저장한다(요청으로 버전을 받지 않는다).

## 실제 이메일 사용 확인 (동의와 별도)

메일을 실제로 받는 이메일을 입력하는 제출 화면(**수강신청, 문의**)에만 약관 동의와 **별도의** 필수 체크박스 `realEmailConfirmed`를 둔다. 회원가입은 로그인용 이메일이라 두지 않는다. 개인정보 동의가 아니라 입력 확인이므로 `Consent`로 저장하지 않는다.

- 요청 스키마에 `realEmailConfirmed: z.literal(true)`. 없거나 false면 400 `VALIDATION_ERROR`.
- 기본 해제, "(필수)" 표시, 약관 동의와 이 체크박스가 모두 체크돼야 제출 버튼 활성.
- 문구는 콘텐츠 기획서 9장(메일 발송이 1차이므로 "…실제 발송됩니다"까지 전체 문구 사용). 쿠키·GA4·Sentry는 동의를 받지 않고 처리방침에 고지한다. Sentry는 사용자 정보·쿠키·요청 본문을 수집하지 않고(`dataCollection`), 프로젝트 설정 "Prevent Storing of IP Addresses"로 IP와 IP 기반 접속 위치도 저장하지 않는다. 처리방침의 에러 수집 항목은 "오류 내용, 브라우저·기기 종류"로 적는다. GA4는 데이터 보관 14개월, Google 신호 데이터 끔, 세부 위치 및 기기 데이터 수집은 기본값(켜짐)으로 두고(GA4는 IP를 저장하지 않음), 처리방침의 방문 분석 항목에 "방문 페이지, 이용 행동(버튼 클릭·신청 완료 등), 브라우저·기기 정보(기기 모델·화면 해상도 포함), 대략적인 지역(도시 단위) / 보관 14개월"로 적는다. 관리자 시스템은 측정하지 않는다.

## 구현 규칙

- 화면에는 현재 버전과 시행일만 보여 준다(이전 버전 보기 없음). 동의 기록에는 동의한 버전이 남는다.
- **약관 문서 (2026-12-14 확정)**: 원문은 `docs/planning/legal-texts.md`이고, web의 `src/content/legal/<문서>/<버전>.ts`로 옮겨 쓴다. 문장은 바꾸지 않는다.
  - 문서 폴더: `terms`, `privacy-policy`, `signup-privacy`, `age-14`, `application`, `link`, `inquiry`. 파일 이름은 버전(`1.0.ts`). 이전 버전 파일은 지우지 않는다(동의 기록의 버전과 맞춰 보기 위해).
  - **마크다운(.md)이 아니라 TS 데이터**로 둔다. 마크다운을 그리려면 새 라이브러리가 필요해서다(새 라이브러리는 PM 승인 대상). 파일은 `LegalDocument` 객체 하나를 export한다: `{ title, version, effectiveDate, summary: string[](세 줄), sections: { heading?: string; paragraphs?: string[]; items?: string[]; ordered?: boolean; table?: { head: string[]; rows: string[][] } }[] }`. 동의 문서의 표에는 소제목이 없어 `heading`은 선택 값이다(2026-12-22, #209). 타입은 `apps/web/src/types/legal.ts`. 공통 고지 4문장은 한 곳(`src/content/legal/common-notice.ts`)에 두고 모든 전문 페이지가 같이 쓴다.
  - 동의 문서의 현재 버전은 `LEGAL_VERSIONS[kind]`로 고른다. 처리방침은 동의가 아니므로 web 상수 `PRIVACY_POLICY_VERSION = '1.0'`(`apps/web/src/lib/constants/legal.ts`)로 고른다.
  - 문의처 이메일만 바꾸는 것은 동의 범위가 바뀌지 않으므로 버전을 올리지 않는다. 그 밖의 문장을 바꾸면 그 문서의 버전을 올리고 새 파일을 만든다.
- 2026-12-15에 `LINK`와 처리방침 원문에 과제 제출 여부·팀 프로젝트 기록을 더했다(PM 결정). 아직 web에 공개하거나 동의를 받은 적이 없어 버전은 1.0 그대로 둔다. **수강생이 과제 파일을 직접 올리는 2차 기능**을 만들 때는 파일을 수집 항목에 넣고 버전을 올린다.
- `LEGAL_VERSIONS`는 `packages/db/src/constants/legal.ts`(`@repo/db/constants`)에 둔다. 모든 kind를 `'1.0'`으로 시작한다. 약관을 고치면 **바뀐 kind의 버전만** 올린다.
- 동의 저장: `{ kind, version, agreedAt: now }`를 해당 문서(`user.consents`, `applications.consent`, `students.linkConsent`, `inquiries.consent`)에 저장.
- MUST: 서버에서 필수 동의 누락 시 400. 클라이언트 체크만 믿지 않는다.
- 체크박스는 기본 해제, "(필수)" 표시, 필수가 모두 체크돼야 제출 버튼 활성.
- 화면에는 체크박스 아래 세 줄 요약 + "자세히 보기" 링크. 링크는 위 표의 전문 페이지를 **새 탭**(`target="_blank"`, `rel="noopener noreferrer"`)으로 연다. 작성 중인 폼 입력이 사라지지 않게 하기 위해서다. 모달·펼치기로 그리지 않는다.
- 페이지: web `/terms`, `/privacy`, `/legal/[doc]`(`signup-privacy`·`application`·`link`·`inquiry`, 그 밖은 404). 로그인 없이 볼 수 있다. 모든 앱 footer에서 `/terms`·`/privacy` 링크(qr, about는 web 주소로), "개인정보처리방침"은 굵게.
- 전문 페이지 화면은 화면설계서 WEB-16(제목, 버전·시행일, 세 줄 요약, 프로젝트 안내 상자, 본문). 문의처는 본문 안에만 있고 따로 줄을 두지 않는다.

## 문구 (원문: `docs/planning/legal-texts.md`, 2026-12-14 작성)

- 시행일 2026-12-15, 모든 문서 v1.0. 문의처 john_lee0607@naver.com, 개인정보 보호책임자 "팀 T/O(이스트캠프 FE 16기 팀 프로젝트)"(개인 이름은 적지 않음).
- 각 동의 문서에 수집 항목, 목적, 보관 기간, 거부 권리와 불이익, 문의처가 표로 있다. 모든 문서에 공통 고지:

- 본 서비스는 이스트캠프 FE 16기 팀 프로젝트로 만든 토이 프로젝트이며, 상업적 목적으로 운영하지 않습니다.
- 수집한 개인정보는 제3자에게 절대 제공하지 않습니다.
- 프로젝트 내 모든 콘텐츠와 회원 정보는 24시간마다 처음 제공된 예시 데이터 상태로 자동 초기화되며, 이용자가 입력하거나 바꾼 내용은 모두 삭제됩니다.
- 서비스 운영을 위해 해외 클라우드 서비스(Vercel, MongoDB Atlas, Cloudflare 등)에 데이터가 저장됩니다. 이는 데이터 보관을 맡기는 것이며, 제3자에게 제공하는 것과는 다릅니다.

## 완료 기준

- [ ] 4개 화면 모두 필수 동의 없이 API 호출 시 400.
- [ ] 수강신청·문의는 `realEmailConfirmed` 없이 호출 시 400. 회원가입은 이 필드를 받지 않는다.
- [ ] 저장된 동의에 버전과 시각이 있다.
- [ ] `/terms`, `/privacy`, `/legal/signup-privacy`·`application`·`link`·`inquiry`가 로그인 없이 열리고, 제목·버전·시행일·세 줄 요약·프로젝트 안내·본문·문의처가 원문(`legal-texts.md`)과 한 글자도 다르지 않다. 없는 문서 이름은 404.
- [ ] 폼의 "자세히 보기"는 새 탭으로 열리고, 원래 탭의 입력값이 그대로 남는다.
- [ ] 처리방침 "해외 클라우드 보관" 목록의 저장 위치는 원문(2026-12-14 확인: Atlas 서울, Vercel 미국 동부, Sentry 미국, R2 APAC, Resend 도쿄)과 같다. 리전 설정을 바꾸면 처리방침도 함께 고친다.
