# BIMS 모노레포 작업 지침

이 파일은 이 저장소에서 일하는 모든 코딩 에이전트(Claude Code 등)가 매 작업 전에 따르는 규칙이다. 사람용 문서는 `docs/planning/`에 있고, 구현 기준은 `docs/specs/`에 있다.

## 프로젝트 한 줄 요약

부트캠프 운영(모집 → 신청 → 선발 → 수강생 → 출결 → 보고)을 관리하는 B2B SaaS **BIMS**. 데모 부트캠프 이름은 **T/O Camp**(사용자 화면·메일에 표시), 홍보 사이트는 **T/O**.

## 작업 순서 (반드시 지킬 것)

1. 요청받은 작업이 어느 기능인지 아래 "기능 명세 색인"에서 찾는다.
2. 코드를 쓰기 전에 **해당 명세 파일과 `docs/specs/00-conventions.md`를 먼저 읽는다.** 서버 코드(Route Handler, 서버 로직, DB) 작업이면 `docs/conventions/backend-guide.md`, 화면 코드(페이지, 컴포넌트, 훅, 요청 함수, MSW) 작업이면 `docs/conventions/frontend-guide.md`도 읽는다. 화면 코드 작업이면 명세 API 표의 엔드포인트마다 BE가 dev에 있는지 먼저 확인하고, 있으면 그 BE 코드(Route Handler·스키마)에 맞춰, 없으면 MSW로 만든다(`docs/specs/00-conventions.md` "FE 구현 기준", 2026-12-14 PM 결정).
3. **코드를 쓰기 전에 "구현 전 결정 목록"을 만들어 사용자(담당 팀원)에게 묻는다 (MUST, 2026-12-13).** 명세를 읽고, 구현하면서 정해야 할 것을 **전부** 미리 적어 보여 주고 답을 받은 뒤에 코드를 쓴다. 목록이 비었으면 "결정 목록 없음"이라고 적고 시작한다. 형식은 `docs/conventions/backend-guide.md` 1.3(FE 작업도 같은 형식). 결정마다 아래 3단계 중 하나로 분류한다.
   - **① 에이전트가 정함(이것만)**: 밖으로 드러나지 않는 내부 함수·변수 이름, 비공개 헬퍼를 나누는 방식, 한 파일 안의 코드 배치, 테스트에 쓰는 가짜 값, 주석.
   - **② 담당 팀원이 정함**: 영향이 **이 PR의 내 화면·내 기능 안에서 끝나는 것**. 예: 로딩·빈 상태 표현, 컴포넌트 나누기, 애니메이션, 명세·화면설계서 범위 안의 화면 세부. 팀원이 답하면 진행하고, 전달 문서(PR 본문, `docs/conventions/backend-guide.md` 8.2) "D"에 남긴다.
   - **③ PM 협의 필요**: 영향이 **이 PR 밖의 코드나 다른 팀원에게 가는 것**. 예: API 요청·응답 필드, HTTP 상태·에러 코드·문구, DB 컬렉션·필드·인덱스, 공용 패키지·공용 폴더·공용 파일(`packages/*`, `@repo/*`, 다른 관심사 폴더), 라이브러리, 환경 변수, 외부 서비스 설정, 권한, 정책 값(크기·개수·시간·길이 기준), 부수 효과(메일·파일 삭제·세션 종료), 다른 팀원이 만드는 화면과 맞물리는 것, 명세끼리 다른 곳.
     - 예외(2026-12-13): **이미 정해진 결정**(명세·PM 답)을 따르느라 앱의 `package.json`에 저장소 안 패키지(`"@repo/<이름>": "workspace:*"`)를 추가하는 것은 ③이 아니다. 묻지 않고 추가하고 전달 문서 "E"에 적는다. 외부 라이브러리 추가·버전 변경은 그대로 ③이다.
   - **판단 기준은 하나다: "이 결정이 내 PR 밖의 코드나 사람에게 영향을 주는가?"** 준다면 ③, 애매해도 ③이다.
   - ③이 하나라도 있으면 **그 부분은 구현하지 않고 멈춘 뒤**, 사용자에게 "PM과 협의가 필요합니다"라고 알리고 PM에게 보여 줄 질문(무엇, 명세 근거, 선택지, 추천, 영향받는 코드·사람)을 정리해 준다. ③과 상관없는 부분은 계속 진행해도 된다. 팀원 혼자 ③을 정해 진행하지 않는다.
   - 구현 중에 목록에 없던 결정이 새로 생겨도 같은 기준으로 다시 분류하고, ③이면 그 자리에서 멈춘다. 정한 뒤에 PR이나 전달 문서로 알리는 방식은 허용하지 않는다.
4. **요청(Payload)·응답(Response) 타입은 직접 쓰기 전에 이미 있는 스키마부터 찾는다 (MUST).** 1차 API의 요청·응답 Zod 스키마는 모두 코드에 있다(명세 "API 스키마" 절과 1:1).
   - 찾는 곳: `packages/db/src/schemas/`(`@repo/db/schemas`, 여러 앱 공용) → `apps/<앱>/src/lib/schema/<관심사>/`(그 앱 전용). 명세 "API 스키마" 절의 타입 이름(예: `PostListItem` → `postListItemSchema`)으로 검색한다.
   - 있으면 그 스키마를 import하고 타입은 `z.infer`로 쓴다. 같은 모양의 `interface`·`type`·Zod 스키마를 새로 만들지 않는다.
   - **찾을 수 없으면 새로 만들기 전에 멈추고 개발자에게 알린다.** 무엇을 찾았는지(검색한 이름·경로), 어떤 기능·명세 절에 필요한지, 제안하는 모양을 적어 확인을 받는다. 확인 전에는 임시 타입도 만들지 않는다.
   - 명세에 없는 응답 필드·요청 필드·에러 코드·상수도 같은 기준이다. 목업(MSW)도 같은 스키마 모양으로 응답한다(`docs/specs/00-conventions.md` "API 스키마").
5. 명세에 `TBD`·`[제안]`으로 표시된 항목을 만나면 아래 "기획 문서와 다를 때" 기준으로 처리한다.
6. 명세와 요청이 다르면 구현 전에 차이를 알리고 확인받는다.
7. 구현 후 명세의 "완료 기준"을 하나씩 확인한다.
8. **BE 기능을 만들었으면 PR 전에 더미 요청으로 크로스체크한다 (MUST).** 로컬 서버에 성공·에러·권한별 요청을 보내 응답이 명세, 응답 스키마, FE 요청 함수, MSW 핸들러(있으면)와 어긋나지 않는지 확인하고 결과 표를 PR에 남긴다. 방법은 `docs/conventions/backend-guide.md` 7.1.

## 기능 명세 색인

| 기능 | 명세 | 주요 앱 |
| --- | --- | --- |
| 공통 규칙(응답 형식, 시간, 에러, 상수) | `docs/specs/00-conventions.md` | 전체 |
| 데이터 모델 전체 | `docs/specs/01-data-model.md` | `packages/db` |
| 인증·회원·관리자 계정 | `docs/specs/02-auth-accounts.md` | web, qr, admin, `packages/auth` |
| 접근 제어(proxy.ts) | `docs/specs/03-proxy-access.md` | web, qr, admin |
| 과정·기수·캘린더 | `docs/specs/04-courses-cohorts-schedule.md` | admin, web |
| 수강신청·선발 | `docs/specs/05-applications.md` | web, admin |
| 초대 코드·수강 확정 | `docs/specs/06-invite-linking.md` | web, admin |
| 수강생 관리·DROP | `docs/specs/07-students.md` | admin |
| QR 출결 | `docs/specs/08-attendance-qr.md` | qr, admin |
| CMS(배너·뉴스·후기) | `docs/specs/09-cms.md` | admin, web |
| 커뮤니티·마이페이지·탈퇴 | `docs/specs/10-community-mypage.md` | web, admin |
| 문의 | `docs/specs/11-inquiries.md` | web, admin |
| 파일 업로드(R2) | `docs/specs/12-files-r2.md` | web, admin |
| 알림·이메일 | `docs/specs/13-notifications-email.md` | admin, web |
| 보고서 출력 | `docs/specs/14-reports.md` | admin |
| 대시보드 | `docs/specs/15-dashboard.md` | admin |
| 약관·동의 | `docs/specs/16-legal-consent.md` | web, qr, about |
| 데모 초기화 (1차, 후반 적용) | `docs/specs/17-demo-reset.md` | Atlas |
| 홍보 사이트 T/O (마지막 순서) | `docs/specs/18-about-planning.md` | about |
| 기수 상세(모니터링·수업 과제·팀 프로젝트) | `docs/specs/19-cohort-detail.md` | admin |
| 감사 로그·운영 설정 | `docs/specs/20-audit-settings.md` | admin |
| 역할별 권한 설정 | `docs/specs/21-role-permissions.md` | admin |
| 코드 스타일(ESLint·Prettier·Tailwind px) | `docs/conventions/code-style.md` | 전체 |
| BE 개발 가이드 | `docs/conventions/backend-guide.md` | 서버 코드 |
| FE 개발 가이드 | `docs/conventions/frontend-guide.md` | 화면 코드 |

## 저장소 구조

```
apps/web         사용자 홈페이지 (T/O Camp)      :3000  bims.kr
apps/admin       관리자 시스템                    :3001  admin.bims.kr
apps/qr          QR 출결 페이지 (모의 구현)       :3002  qr.bims.kr
apps/about       홍보 사이트 T/O                  :3003  about.bims.kr
apps/storybook   Storybook                        :6006
packages/ui      공통 UI (+ *.stories.tsx)
packages/utils   여러 앱이 쓰는 순수 유틸 함수 (@repo/utils)
packages/api     서버 공통 처리: 응답 헬퍼, ApiError, 라우트 래퍼 (@repo/api, 서버 전용)
packages/storage R2 업로드·저장·삭제 헬퍼 (@repo/storage, 서버 전용. 앱은 src/lib/storage에서 다시 export)
packages/email   메일 발송(Resend)·템플릿(React Email)·notify 6종 (@repo/email, 서버 전용. 앱은 src/lib/email에서 다시 export)
packages/tailwind-config  Tailwind v4 공용 CSS + px 확장 설정 (@repo/tailwind-config)
packages/db      DB 연결, Mongoose 모델, 공용 Zod 스키마, 공용 상수 (본체는 서버 전용, `/constants`·`/schemas` 진입점은 클라이언트에서도 import 가능)
packages/auth    Better Auth 회원 인스턴스 설정 (web·qr 공용, 서버 전용)
packages/eslint-config, packages/typescript-config
```

도메인은 **bims.kr**(확정). 코드에서는 주소를 하드코딩하지 않고 환경 변수(`APP_BASE_URL` 등)로만 읽는다.

## 명령어

```
pnpm install                 # pnpm만 사용 (npm/yarn 금지)
pnpm dev                     # 전체
pnpm --filter <app> dev      # 특정 앱
pnpm lint | pnpm test        # ESLint | Vitest
pnpm --filter <app> add <pkg>  # 라이브러리는 쓰는 앱에만 설치
pnpm seed                    # development DB 시드
```

## 기술 스택

Next.js App Router(16, 미들웨어 파일명 `src/proxy.ts`), TypeScript, TailwindCSS v4(`@repo/tailwind-config`) + tailwind-merge/clsx/CVA, TanStack Query(서버 데이터), Zustand(화면 상태만), Axios, React Hook Form + Zod, Motion, MongoDB Atlas + Mongoose, Better Auth, Cloudflare R2(presigned URL, `@aws-sdk/client-s3`·`@aws-sdk/s3-request-presigner`, 이미지 크기 확인 `image-size`), MSW(BE가 아직 없는 API의 개발용 목업), Vitest, Playwright(web만), Storybook, Resend + React Email(이메일), Tiptap(에디터, `@repo/ui`), Recharts(대시보드 차트), exceljs·@react-pdf/renderer(보고서). `@dnd-kit/core` + `@dnd-kit/sortable` + `@dnd-kit/utilities`(드래그 앤 드롭, 1.0 전인 `@dnd-kit/react`는 쓰지 않음, 2026-12-22 PM 결정), `swiper`(web 메인 배너만, 2026-12-23 PM 결정). 코딩 에이전트에는 Claude Code 플러그인 Ponytail(코드 단순화, 아래 "코드 단순성")을 쓴다.

## 절대 규칙

- **시간 판단은 서버 시간으로만** 한다. 클라이언트가 보낸 시각 값을 받거나 쓰지 않는다. DB에는 UTC `Date`로 저장하고, 표시할 때만 `Asia/Seoul`로 바꾼다.
- **권한 확인은 Route Handler마다** 한다. `proxy.ts`는 1차 관문일 뿐이다.
- 로그인 확인은 `@/lib/auth`의 헬퍼로 한다: web·qr은 `getMemberSession(headers)`, admin은 `getAdminSession(headers)`(로그인·권한이 꼭 필요하면 00번의 `require*`). `auth.api.getSession`을 직접 부르지 않는다. 직접 부르면 한 요청에서 회원 세션을 여러 번 조회한다(2026-12-23 PM 결정, #377). 토큰을 localStorage나 Authorization 헤더에 두지 않는다.
- admin 코드에서 회원 쿠키(`web.*`, 배포 환경에서는 `__Secure-web.*`)를 쓰지 않는다. admin은 별도 Better Auth 인스턴스(`cookiePrefix: "admin"`).
- **회원(users)과 수강생(students)은 다른 데이터**다. 수강생은 합격자가 초대 링크에서 **수강을 확정할 때** 생기고 그때 회원과 연결된다. 승인만 된 사람(확정 대기)은 수강생이 아니라 신청(`ACCEPTED`)이다(2026-12-26 PM 결정).
- 수강생의 전화번호·성별은 **수강생용 API로 조회·수정할 수 없다.** 입력은 수강 확정 POST에서 한 번뿐이다.
- 신청 이력, 수강생(DROP 포함), 출결 기록은 **삭제하지 않는다.** 상태로 표현한다.
- DB 연결은 `@repo/db`의 `connectDB()`만 쓴다. `@repo/db`, `@repo/api`, `@repo/storage`, `@repo/email`, `lib/storage`, `lib/email`은 `"use client"`에서 import 금지.
- R2 파일은 정식 경로 키(예: `board/<uuid>.webp`)만 DB에 저장한다(`temp/` 금지, 전체 URL 금지). 삭제 시점은 `docs/specs/12-files-r2.md`.
- WYSIWYG HTML과 사용자 입력 HTML은 **서버에서 sanitize** 후 저장한다.
- `console.log` 금지(CI 실패). 예외는 `packages/email/src/notify.ts`의 **개발 모드 전용** 합격 메일(초대 링크) 로그 한 곳뿐(`docs/specs/13-notifications-email.md`). Production에는 console 출력이 없어야 한다.
- import 규칙: apps → packages만 허용. 앱끼리, packages → apps, 패키지 내부 경로(`@repo/ui/src/...`) import 금지.
- 파일·폴더 이름은 소문자 kebab-case.
- 이벤트·로그·에러 리포트에 이름·이메일·전화번호를 넣지 않는다.
- **목업은 MSW만 쓴다 (2026-12-11, 2026-12-14 PM 결정으로 admin·qr에도 허용).** MockAPI(mockapi.io), json-server 같은 외부 목업 서버·가짜 API 서비스는 쓰지 않는다. FE는 BE API가 dev에 있으면 그 BE 코드에 맞춰 만들고, 없을 때만 MSW로 만든다(`docs/specs/00-conventions.md` "FE 구현 기준").
- 기획 문서에 정해진 **도구·라이브러리·외부 서비스를 바꾸거나 새로 들이려면 코드를 쓰기 전에 PM에게 알리고 승인**을 받는다(대체 이유와 영향 범위를 적는다). 승인 없이 바꾼 코드는 PR에서 되돌린다.
- 모든 `.env*` 파일은 커밋하지 않는다(`.gitignore`가 막음). 새 환경 변수는 `.env.example`에 이름만 추가한다.

## 코드 단순성 (MUST, 2026-12-13)

목표는 **이 팀의 주니어 팀원이 처음 읽어도 이해할 수 있는 코드**다. 명세를 똑같이 만족한다면 짧고 평범한 코드를 고른다. **오버엔지니어링을 피하고 가능한 한 간단하게 쓰되, 기존 폴더 규칙(아래 "앱 내부 구조")은 예외 없이 엄격하게 따른다**(2026-12-16 PM 결정).

- **지금 필요한 것만** 만든다. "나중에 쓸지도 모르는" 옵션·인자·설정·확장 지점·범용화를 넣지 않는다.
- **새 추상화는 두 곳 이상에서 실제로 쓸 때만** 만든다(래퍼, 팩토리, 고차 함수, 공용 헬퍼, 공용 컴포넌트). 한 곳에서만 쓰면 그 자리에 바로 쓴다.
- **새 타입 기교를 만들지 않는다**: 새 제네릭 타입 매개변수, 조건부 타입, 매핑된 타입, `infer`를 새로 만들지 않는다. 라이브러리나 이미 있는 공용 코드의 제네릭을 쓰는 것은 된다. 타입은 스키마의 `z.infer`와 평범한 `type`으로 충분하다. 예외는 공용 폼 필드와 `useDraftForm`(작성하던 내용을 보존하는 모달 폼)의 React Hook Form 제네릭뿐이다(아래 "폼", 2026-12-26 PM 결정).
- **읽히는 흐름**: 함수 하나는 한 화면(약 40줄) 안에 들어오게, 중첩은 3단계까지, 조건은 early return으로 쓴다. 중첩 삼항, 길게 이어 붙인 체이닝, `reduce`로 객체 만들기 같은 영리한 코드보다 풀어 쓴 `if`·`for...of`를 쓴다.
- **폼 (2026-12-13)**: 모든 폼은 React Hook Form + Zod 스키마로 검증하고, 검증 시점은 `mode: 'onBlur'`다(2026-12-18 PM 결정, FE 가이드 3.3). 폼 컴포넌트는 **폼마다 따로** 만든다(로그인, 회원가입, 문의, 수강신청, 댓글 작성, 댓글 수정…). 폼마다 필드와 흐름이 달라서, 공용 폼 하나에 `variant`·`mode` prop으로 분기하면 오히려 읽기 어렵다. 대신 **입력 필드는 `@repo/ui`의 공용 필드 컴포넌트만 쓰고**, 앱 코드에서 `<input>`·`<select>`·`<textarea>`를 직접 쓰지 않는다(ESLint로 막음, 2026-12-19 PM 결정). `@repo/ui`에는 필드 단위만 두고 폼은 각 앱에서 조립한다. 공용 필드와 `useDraftForm`만 RHF 타입을 제네릭(`<T extends FieldValues>`, `control: Control<T>`, `name: FieldPath<T>`)으로 받는다. 자세한 모양은 `docs/conventions/frontend-guide.md` 3.3.1.
- **라이브러리가 하는 일을 다시 만들지 않는다**: TanStack Query, React Hook Form, Zod, Better Auth, Next.js가 이미 하는 캐시·폼 상태·검증·세션·라우팅을 직접 구현하지 않는다.
- **주석은 "왜"만** 한국어 한 줄로 쓴다. 코드가 하는 일을 다시 설명하거나 모든 함수에 JSDoc을 붙이지 않는다. `// SPEC:` 주석은 그대로 둔다.
- **줄이지 않는 것**: 명세의 MUST(입력 검증, 권한 확인, 에러 코드·문구, sanitize, 트랜잭션, 응답에서 개인정보 빼기)와 완료 기준 테스트는 단순화 대상이 아니다.
- **폴더·barrel 구조는 그대로 둔다**(아래 "앱 내부 구조"). 새 파일도 그 규칙의 경로·이름에 정확히 맞춘다. 코드를 줄이려고 파일을 다른 폴더에 두거나 규칙에 없는 폴더를 만들지 않는다. 폴더 경로만 보고 코드 위치를 알 수 있게 하려는 규칙이다. 단순화는 파일 **안**의 코드를 줄이는 일이지 폴더 경로를 바꾸는 일이 아니다.
- **Ponytail (PM 승인 2026-12-13)**: 저장소 `.claude/settings.json`에 Ponytail 플러그인이 켜져 있다(켜지지 않았으면 `/plugin marketplace add DietrichGebert/ponytail` → `/plugin install ponytail@ponytail`). 코드를 쓸 때 Ponytail 규칙을 따르고, PR을 열기 전에 `/ponytail-review`를 실행해 나온 삭제 목록을 처리한 뒤 결과를 PR 본문 "단순화 확인"에 적는다. Ponytail 제안이 이 문서·명세와 부딪히면 **이 문서·명세가 우선**한다(예: 폴더·barrel을 없애자는 제안, 명세 MUST 검증을 빼자는 제안은 따르지 않는다).
- **단순화(리팩토링) PR**은 동작, API 요청·응답, DB 모양을 바꾸지 않고 기존 테스트를 그대로 통과해야 한다. 이 중 하나라도 바뀌어야 하면 ③이다.

## 코드 스타일 요약 (자세히: `docs/conventions/code-style.md`)

- 작은따옴표, 세미콜론, 들여쓰기 2칸, 한 줄 100자, trailing comma all, 화살표 함수 인자 괄호.
- **화살표 함수 지향**: 컴포넌트·훅·유틸·요청 함수·Route Handler 모두 `const name = () => {}`로 쓴다(`export const PostList = () => {}`, `export const GET = async (request: Request) => {}`). `function` 선언은 제너레이터, 함수 오버로드, `this`가 필요한 경우에만.
- **named export + 폴더별 barrel(`index.ts`)** 이 기본. `export default`는 Next.js 규약 파일(page·layout 등), 설정 파일, Storybook meta처럼 default가 필요한 곳에서만. 같은 폴더 안에서는 barrel을 거치지 않고 파일을 직접 import. `src/app/`에는 barrel 없음, 서버 전용 코드와 `'use client'` 코드는 한 barrel에 섞지 않음(자세히: code-style.md "export 규칙").
- import 순서: Node 내장 → 외부 패키지(`@repo/*` 포함) → `@/`(앱 src) → 상대 경로. 그룹 사이 빈 줄.
- **TypeScript `enum`을 쓰지 않는다 (MUST, 2026-12-16 PM 결정)**: 값 목록은 일반 상수(`export const BOARD_REPORT_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const`)로 두고, 타입은 `(typeof BOARD_REPORT_STATUSES)[number]`, 검증은 `z.enum(BOARD_REPORT_STATUSES)`, Mongoose는 `enum: BOARD_REPORT_STATUSES` 옵션으로 쓴다. 이름표가 필요하면 `as const` 객체를 쓴다. 문서에서 "enum"이라고 부르는 것은 이런 상수 목록이다.
- 매개변수·매개변수 프로퍼티 재할당 금지(예외 이름 `acc`, `el`, `form`, `element`), `===`만, `const` 우선.
- **Tailwind 숫자 클래스는 px**: `h-100` = 100px(400px 아님), `p-16` = 16px, `text-14` = 14px. 크기 0~1920, 여백·spacing 0~300, text 0~300, border 0~50. 범위 안에서는 임의 값(`[100px]`) 금지. `text-N`은 font-size만 바꾸므로 줄 높이는 `leading-[Npx]`. 브레이크포인트는 sm 480 / md 800 / lg 1920. **admin은 모바일을 지원하지 않으므로**(최소 너비 1200px 고정, 모바일은 2차) `apps/admin`에서는 브레이크포인트 클래스를 쓰지 않는다(2026-12-21 PM 결정, `docs/conventions/frontend-guide.md` 5장 "admin 화면"). Tailwind는 **v4**이며 각 앱 `globals.css`는 `@import '@repo/tailwind-config';` 한 줄로 설정을 불러온다.

## 기획 문서와 명세의 동기화

- 기준 문서는 이 저장소의 `docs/planning/`(사람용)과 `docs/specs/`(구현 기준)다.
- `docs/planning/`이 바뀌면 영향받는 `docs/specs/` 파일을 찾아 **같은 변경(PR)에서 함께** 고친다. 어떤 명세를 왜 고쳤는지 PR 본문에 적는다.
- 명세와 기획서가 서로 다르면 구현하지 말고 사람에게 알린다.

## 앱 내부 구조 (web, admin, qr 공통)

`src/app/`(페이지), `src/app/api/`(Route Handlers), `src/api/core/`(axios), `src/api/<관심사>/<함수>.ts`(FE 요청 함수), `src/components/pages|ui/`, `src/hooks/<관심사>/`, `src/lib/`(auth, constants, `query/query-key/`, `query/query-options/<관심사>/`, schema, storage, email, analytics, metadata, `utils/<관심사>/`), `src/mocks/`(MSW를 쓰는 앱만), `src/providers/`, `src/stores/`, `src/types/`, `src/proxy.ts`.

### 폴더는 관심사 묶음 (MUST, 프로젝트 전체)

- 폴더 하나는 **관심사 하나**(예: `board`, `auth`, `attendance`)를 묶는다. 같은 관심사의 파일은 그 폴더 아래에 둔다.
- 새 파일을 만들 때 **같은 관심사의 폴더가 이미 있으면 그 아래에** 만들고, 없으면 관심사 이름(kebab-case)으로 폴더를 새로 만든다. 다른 관심사 폴더에 끼워 넣지 않는다.
- **컴포넌트·훅은 한 파일에 하나**, 파일 이름은 그 이름의 kebab-case로 한다(`useCreatePost` → `use-create-post.ts`).
- **요청 함수·쿼리 옵션·스키마·유틸은 같은 리소스의 작은 함수끼리 한 파일에 묶어도 된다 (2026-12-13).** 파일 이름은 묶은 리소스 이름(kebab-case)으로 하고, 한 파일이 150줄을 넘으면 나눈다. 함수가 하나뿐이면 지금처럼 함수 이름 파일(`get-posts.ts`)로 둔다. 어느 쪽이든 관심사 폴더의 barrel로 내보내므로 import 경로(`@/api/board`)는 같다.
  - 예: `src/api/board/posts.ts`(`getPosts`·`getPost`·`createPost`·`updatePost`·`deletePost`), `src/api/board/comments.ts`, `src/lib/query/query-options/board/post-query-options.ts`(`postListQueryOptions`·`postDetailQueryOptions`), `src/lib/schema/board/post-schemas.ts`·`post-form-schemas.ts`.
  - 묶지 않는 것: 서로 다른 관심사의 함수, 서버 전용 코드와 `'use client'` 코드.
- 폴더마다 `index.ts`(barrel)를 두고 밖으로 내보낼 것을 다시 export한다(아래 export 규칙).
- 적용 예: `src/api/board/posts.ts`, `src/hooks/board/use-posts.ts`, `src/lib/schema/board/post-schemas.ts`, `src/components/pages/board/post-list.tsx`.

### 공통 컴포넌트 찾기와 위치 (MUST, 모든 앱 공통, 2026-12-17 PM 결정)

화면 컴포넌트를 만들기 **전에** 아래 순서로 확인한다.

1. `packages/ui`(`@repo/ui`)에 쓸 수 있는 컴포넌트가 있는지 찾는다.
2. 없으면 그 앱의 `src/components/ui/`에서 찾는다.
3. 둘 다 없을 때만 새로 만든다. 만든 뒤 다른 앱도 같은 UI를 쓰는지 다른 앱의 `src/components/`와 화면 명세에서 확인한다.
   - 다른 앱도 쓴다 → `packages/ui`에 `*.stories.tsx`와 함께 등록한다. 공용 패키지 변경이라 작업 순서 3의 ③이다(구현 전 결정 목록에 넣는다).
   - 이 앱에서만 재사용한다 → `apps/<앱>/src/components/ui/`에 둔다.
   - 한 관심사 화면에서만 쓴다 → `apps/<앱>/src/components/pages/<관심사>/`에 둔다.

- 예전 이름 `src/components/common/`은 쓰지 않는다(`src/components/ui/`로 바꿨다).
- 폼 입력 필드의 위치는 `docs/conventions/frontend-guide.md` 3.3.1을 따른다.
- **시안 공통 요소 미리 만들기 (2026-12-19 PM 결정, #220)**: web·admin Figma 시안에 여러 화면에서 반복되는 요소(입력 필드, 에러 문구, 버튼 등)는 화면 이슈를 기다리지 않고 `@repo/ui`에 미리 만든다. 시안은 Figma MCP로 직접 읽는다.
- **새 화면은 시안, 만든 뒤에는 코드가 기준 (2026-12-21 PM 결정)**: 화면을 처음 만들 때는 [디자이너(김효경)의 Figma 시안](https://www.figma.com/design/GykaP1K8FepgC2wif6eM6N/Bootcamp-Final-Project---T-O?node-id=0-1)을 기준으로 한다. 단, PM(HopeFullee) 담당 이슈의 화면은 [PM Draft](https://www.figma.com/design/gpEHnFBnyxeBhapj5HPdxy/Bootcamp-Final-Project---T-O--Copy-?node-id=0-1)를 본다(PM Draft는 dev seat 요금제라 Figma MCP로 읽을 수 있다). 어느 파일인지는 이슈의 "Figma 디자인" 주소를 따른다. 이미 만든 화면의 디자인(색·크기·여백·글자·문구·배치)을 고칠 때는 코드만 고치고 Figma 파일은 고치지 않는다. 이미 만든 화면·공통 요소나 문서가 시안과 다르면 코드와 문서(명세·가이드)를 따르고, 공통 요소는 `@repo/ui`와 `docs/conventions/frontend-guide.md` 5장(버튼 크기·모양, 색 토큰 등)을 따른다.
- **공용 정적 파일 (2026-12-18 PM 확정, #215)**: 여러 앱이 쓰는 이미지는 `packages/ui/src/assets/images/`, 아이콘은 `packages/ui/src/assets/icons/`에 두고 `@repo/ui` 컴포넌트 안에서만 import한다. 주소 문자열이 필요한 곳은 `@repo/ui`가 export하는 상수를 쓴다: 출결 QR 가운데 로고 `LOGO_MARK_SRC`, 공유 이미지 `CAMP_OG_IMAGE_SRC`(web·qr)와 `TEAM_ONE_OG_IMAGE_SRC`(about), 탭 아이콘 `SITE_ICONS`(2026-12-28, #481, #486, #520). 여러 앱이 똑같이 쓰는 파일은 앱마다 복사하지 않고, 쓰지 않는 옛 파일은 지운다(2026-12-28 PM 결정). 별도 `@repo/assets` 패키지는 만들지 않는다.
- **페이지 메타 정보 (MUST, 2026-12-27 PM 결정, #486)**: 새 `page.tsx`에는 `generateMetadata`를 두고 `@/lib/metadata`의 `createPageMetadata`로 만든다(공통 함수는 `@repo/utils`의 `createMetadata`). 아이콘과 `metadataBase`는 루트 `layout.tsx`에만 둔다. page와 `generateMetadata`가 같은 데이터를 읽으면 서버 함수를 React `cache`로 감싸 DB를 한 번만 읽는다. admin 제목에 수강생·신청자 이름을 쓰지 않고, 게시글 상세에는 글 제목과 내용을 넣지 않는다(이유는 콘텐츠 기획서 13.6, 13.7).
  - import 타입은 `packages/ui/src/types/assets.d.ts`에 있다. Next.js는 `{ src }` 객체를, Storybook(Vite)·Vitest는 문자열을 주므로 컴포넌트에서 둘 다 주소로 맞춘다(예: `Logo`). 지금은 `*.png`·`*.svg`가 선언되어 있고, 다른 형식은 처음 쓸 때 선언을 추가한다.
- **아이콘 (MUST, 2026-12-18 PM 결정, #218)**: 아이콘은 `packages/ui/src/assets/icons/<type>.svg`(파일 이름 = type, kebab-case, `viewBox` 필수, 색은 `currentColor`, 안쪽 요소에 `id` 금지: Figma가 내보내는 `clipPath` 등의 id가 스프라이트 안에서 겹치기 때문)에 두고, 화면에서는 `@repo/ui`의 `<Icon type="..." className="..." />`만 쓴다. `Icon` 밖에서 `<svg>`·`<path>`를 직접 쓰지 않는다(ESLint로 막음).
  - 스크립트 `packages/ui/scripts/build-icons.mjs`(라이브러리 없음)가 스프라이트 `packages/ui/src/assets/sprite.svg`와 type 목록 `packages/ui/src/lib/icon-types.ts`(`ICON_TYPES`·`IconType`)를 만든다. 원본 SVG와 생성 파일을 모두 커밋한다. 파일 이름이 kebab-case가 아니거나 `viewBox`가 없거나 `id`가 있으면 오류로 멈추고, `width`·`height`·`id`·`class`는 스크립트가 지운다.
  - 자동 생성: web·admin·qr·about·storybook의 `predev`·`prebuild`에서 돈다. 루트 `pnpm dev`·`pnpm build`도 같은 hook을 거친다. 아이콘을 추가할 때 따로 명령을 실행하지 않는다(직접 만들 때는 `pnpm --filter @repo/ui icons`). CI는 `icons:check`로 커밋된 생성 파일이 원본과 다르면 실패한다.
  - ESLint(`@repo/eslint-config` base `no-restricted-syntax`)가 `.tsx`의 `<svg>`·`<path>`를 막는다. 예외는 `packages/ui/src/components/icon.tsx` 하나다.
  - `Icon` props는 `type`·`className`만 두고 항상 `aria-hidden`이다. 버튼 이름은 감싸는 버튼의 `aria-label`로 붙인다.

### 페이지 본문 감싸기 (MUST, 모든 앱 공통, 2026-12-22 PM 결정)

- 모든 앱의 화면 파일(`page.tsx`·`not-found.tsx`·`error.tsx`)은 본문을 `@repo/ui`의 `PageContainer`로 감싼다. 화면 파일에 여백·너비 클래스(`px-*`·`py-*`·`mx-auto max-w-*`)를 직접 쓰지 않고, 앱마다 컨테이너를 따로 만들지 않는다.
- `variant`는 `common`(기본, web·qr·about)과 `admin` 두 개다. admin 앱은 항상 `variant="admin"`을 쓴다.
- 감싸는 곳은 `page.tsx`가 기본이다. 예외는 두 가지다: ① 같은 여백을 쓰는 화면 묶음은 하위 `layout.tsx`에서 한 번만 감싼다(예: web 게시판). ② `page.tsx`가 `HydrationBoundary` 안에 화면 전체를 그리는 페이지 컴포넌트 하나만 렌더링하면 그 컴포넌트 안에서 감싼다(예: web 기수 상세, admin 대시보드).
- 배경 그림·고정 높이 줄처럼 여백이 본문과 다른 구역(Hero, CONTACT, 신청 구역, 기수 선택 줄)은 `PageContainer` 밖에 두고 구역이 직접 여백을 준다. 음수 여백으로 컨테이너 여백을 지우지 않는다.
- 값과 prop(`width`·`className`·`bgClassName`)은 `docs/conventions/frontend-guide.md` "본문 여백"을 따른다.

### API 코드 위치 (MUST, 모든 앱 공통)

- FE 요청 함수: `apps/<앱>/src/api/<관심사>/<리소스 또는 함수>.ts`(예: `apps/web/src/api/board/posts.ts`. 같은 리소스의 요청 함수는 한 파일에 묶는다, 위 "폴더는 관심사 묶음"), 관심사 폴더의 `index.ts`에서 다시 export해 `import { getPosts } from '@/api/board'`로 쓴다. `src/api/core/`의 axios 인스턴스만 사용하고, 컴포넌트·훅에서 axios나 fetch를 직접 호출하지 않는다.
- MUST: **`src/api/`에는 실제 BE API(우리 앱의 Route Handler `/api/...`)와 통신하는 비동기 함수만 둔다.** 파일에는 요청을 보내고 `Promise`를 돌려주는 함수만 둔다(같은 리소스의 요청 함수는 한 파일에 묶을 수 있다, 위 "폴더는 관심사 묶음"). 예외는 `src/api/core/`(axios 인스턴스, 요청 에러 판별)뿐이다.
  - 예외: presigned URL로 R2에 직접 올리는 함수(`src/api/uploads/upload-to-presigned-url.ts`). 우리 BE가 발급한 URL로만 보내는 업로드 흐름의 일부라 `src/api/uploads/`에 둔다. 그 밖의 외부 주소로 요청하는 함수는 두지 않는다.
  - BE가 아직 없어도 FE 요청 함수는 **처음부터 실제 엔드포인트(명세 API 표의 경로)로** `src/api/<관심사>/`에 쓴다. 개발 중 응답은 MSW 핸들러가 가로채 돌려준다. 목업용 fetch 함수나 목업 전용 요청 함수를 따로 만들지 않는다. BE Route Handler가 생기면 MSW만 끄면 되고 FE 코드는 바꾸지 않는다. BE가 이미 있으면 MSW 없이 그 Route Handler와 스키마에 맞춰 쓴다(00번 "FE 구현 기준").
  - TanStack Query 코드(`queryOptions`, `mutationOptions`, 쿼리 키)도 `src/api/`에 두지 않는다(아래 "TanStack Query 코드 위치").
  - 두지 않는 것: 날짜·문자열 변환, 정렬·비교, HTML 처리, 응답 가공(mapper), 계산 함수, 목업 전용 타입·변환. 이런 순수 함수는 아래 "유틸 함수 위치"를 따른다.

### 유틸 함수 위치 (MUST, 모든 앱 공통)

- 한 앱만 쓰는 유틸: `apps/<앱>/src/lib/utils/<관심사>/<함수>.ts` + barrel (예: `src/lib/utils/date/iso-date-to-string.ts` → `import { isoDateToString } from '@/lib/utils/date'`).
- 여러 앱이 쓰는 유틸: `packages/utils/src/<관심사>/<함수>.ts`, 패키지 이름 `@repo/utils` (예: `getClientIp`, 전화번호 표시 형식). 관심사 폴더별 barrel, Vitest 테스트 포함.
  - `@repo/utils`는 의존성이 없는 순수 함수만 둔다. DB·mongoose·React·Next.js를 import하지 않는다. 스키마와 상수는 `@repo/db`(`/schemas`, `/constants`), 컴포넌트는 `@repo/ui`에 둔다.
  - 처음에 한 앱에만 두었다가 다른 앱도 쓰게 되면 `@repo/utils`로 옮긴다(복사하지 않는다).
- MSW 핸들러만 쓰는 코드(가짜 데이터, 핸들러 안 헬퍼)는 `src/mocks/`에 둔다(아래 "MSW 목업 구조"). 판단 기준: **실서버로 바꾸면 필요 없어지는 코드**는 `src/mocks/`, 실서버에서도 계속 쓰는 순수 함수는 `src/lib/utils/<관심사>/`(여러 앱이면 `@repo/utils`).
- BE API: `apps/<앱>/src/app/api/<엔드포인트>/route.ts`(Next.js Route Handlers). FE 요청 함수를 이 폴더에 두지 않는다(Next.js가 라우트로 해석). `src/app/api/` 아래에는 `route.ts`만 두고, Route Handler는 `@repo/api`의 `createRouteHandler`로 만든다.
- 서버 로직: 그 앱만 쓰면 `apps/<앱>/src/lib/server/<관심사>/<함수>.ts`(`import 'server-only'`), 여러 앱이 쓰는 DB 로직은 `packages/db/src/services/<관심사>/`(예: `getMemberBadges`). 자세히는 `docs/conventions/backend-guide.md` 2장.

### MSW 목업 구조 (MUST, MSW를 쓰는 앱: web·admin·qr)

```
src/mocks/
  browser.ts, server.ts        // setupWorker / setupServer
  handlers.ts                  // 관심사별 핸들러를 모아 내보냄
  handlers/<관심사>.ts         // 예: board.ts → boardHandlers (http.get('/api/board/posts', ...))
  data/<관심사>/<이름>.ts      // 예: data/board/posts.ts → 메모리 가짜 데이터
  utils/<이름>.ts              // 핸들러 공통 헬퍼: 에러 응답, 로그인·차단 검사, Zod 실패 → fields, 가짜 id 등
```

- 핸들러는 **명세 API 표의 경로·메서드 그대로** 가로챈다. 요청은 같은 요청 스키마로 검사하고, 응답은 같은 응답 스키마 모양(`{ data }`, `{ data, page }`, `{ error }`)과 명세의 에러 코드·문구로 돌려준다(00번 "API 스키마").
- 가짜 데이터는 스키마 타입(`z.infer`)으로 작성한다. 목업 전용 원본 타입을 새로 설계하지 않는다. 다만 저장 모양은 응답 스키마 타입에서 **응답할 때 계산하는 필드를 빼고(`Omit`) 서버 내부 필드를 더한(`&`) 타입**으로 만들 수 있다(예: `PostDetail`에서 `author`·`isMine`·`commentCount`를 빼고 `authorId`·`hidden`·`deleted`를 더함). 01번 데이터 모델에 있는 필드만 더한다.
- MSW는 브라우저 요청만 가로챈다. MSW로 개발하는 동안 데이터 조회는 클라이언트(TanStack Query)에서 하고, 서버 컴포넌트에서 API를 미리 부르지(prefetch) 않는다. 실제 API가 dev에 있으면 아래 "서버 prefetch"를 따른다.
- 생성·수정·삭제는 메모리 데이터에 반영해 화면 흐름을 확인할 수 있게 한다(새로고침하면 처음 상태로 돌아가도 된다).
- 로그인 상태·차단 같은 화면 분기는 `GET /api/me` 핸들러가 돌려주는 값으로 바꿔 본다(가짜 현재 사용자도 `data/me/`에 `Me` 타입으로 둔다).

### TanStack Query 코드 위치 (MUST, 모든 앱 공통)

`src/lib/query/` 하나의 관심사 아래에 쿼리 키와 쿼리 옵션을 둔다.

```
src/lib/query/
  query-key/
    board.ts            // export const postKeys = {...}; export const commentKeys = {...}
    index.ts            // barrel → import { postKeys } from '@/lib/query/query-key'
  query-options/
    board/
      post-query-options.ts   // export const postListQueryOptions = (page) => queryOptions({...}); export const postDetailQueryOptions = (id) => queryOptions({ queryKey: postKeys.detail(id), queryFn: () => getPost(id) })
      index.ts          // barrel → import { postDetailQueryOptions } from '@/lib/query/query-options/board'
```

- 쿼리 키: `src/lib/query/query-key/<관심사>.ts`. 파일은 관심사마다 하나, 그 안의 키 팩토리 객체는 리소스별로 둔다(예: `board.ts`에 `postKeys`·`commentKeys`).
- MUST: 조회 훅(`useQuery`)은 모두 쿼리 옵션을 거친다. 훅 안에서 `queryKey`·`queryFn`을 직접 쓰지 않는다.
- 쿼리 옵션: `src/lib/query/query-options/<관심사>/<이름>-query-options.ts`. 같은 리소스의 쿼리 옵션은 한 파일에 묶을 수 있다(예: `post-query-options.ts`에 목록·상세). `queryFn`은 `src/api/<관심사>/`의 요청 함수만 쓴다.
- 훅(`src/hooks/<관심사>/`)은 쿼리 옵션과 쿼리 키를 가져다 쓴다. 컴포넌트에서 `queryKey` 배열을 직접 쓰지 않는다.

### 서버 prefetch와 HydrationBoundary (MUST, 2026-12-16 PM 결정)

화면이 쓰는 조회 API의 Route Handler가 dev에 있으면(00번 "FE 구현 기준") 첫 렌더링 데이터를 서버에서 미리 채운다. 목적은 Next.js SSR로 첫 화면을 그리고, 페이지가 뜬 직후 클라이언트가 같은 데이터를 다시 요청해 리렌더링하는 일을 막는 것이다. MSW로 만드는 동안은 위 "MSW 목업 구조"대로 클라이언트에서만 조회한다.

```tsx
// src/app/board/[id]/page.tsx (서버 컴포넌트)
const Page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const session = await getMemberSession(await headers());
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: postKeys.detail(id),
    queryFn: () => getPostDetail(id, session?.user.id), // src/lib/server/board: Route Handler가 쓰는 함수 그대로
  });
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PostDetail id={id} />
    </HydrationBoundary>
  );
};
export default Page;
```

- **page.tsx**에서 그 화면의 데이터를 prefetch하고 `HydrationBoundary`로 클라이언트 컴포넌트를 감싼다. 여러 page가 같이 쓰는 데이터(예: 현재 사용자, 기수 기본 정보)는 그 구간의 **중첩 layout.tsx**에서 한 번만 prefetch한다.
- `queryFn`은 **`src/lib/server/<관심사>/`의 서버 함수를 직접** 부른다. 자기 앱의 `/api/...`를 HTTP로 다시 부르지 않고, 브라우저용 `src/api/` 요청 함수도 쓰지 않는다. 서버 함수가 Route Handler와 같은 응답 모양을 돌려주므로 화면 쪽 훅을 그대로 쓴다.
- `queryKey`는 `src/lib/query/query-key`의 키 팩토리를 쓴다. 클라이언트 훅의 쿼리 옵션과 같은 키여야 캐시를 이어받는다. 키 배열을 직접 쓰지 않는다.
- 로그인이 필요한 데이터는 `getMemberSession(await headers())`(admin은 `getAdminSession`)로 세션을 읽고, Route Handler와 같은 권한 확인 함수를 쓴다. 권한이 없으면 prefetch하지 않는다(클라이언트 훅이 401·403을 처리).
- 클라이언트 컴포넌트는 지금처럼 `useQuery` 훅을 쓴다. QueryProvider의 `staleTime: 60 * 1000`을 낮추지 않는다(낮추면 하이드레이션 직후 다시 요청한다).
- 서버용 QueryClient 헬퍼나 공용 prefetch 래퍼는 만들지 않는다. page·layout마다 `new QueryClient()`를 쓴다.

### 커스텀 훅 위치 (MUST, 모든 앱 공통)

- **서버 데이터는 TanStack Query 커스텀 훅으로만 다룬다 (MUST, 2026-12-16 PM 결정)**: 조회는 `useQuery`, 생성·수정·삭제·업로드는 `useMutation`을 감싼 `src/hooks/<관심사>/`의 커스텀 훅을 만들어 쓴다. 컴포넌트·이벤트 핸들러에서 `src/api/` 요청 함수나 axios를 직접 부르지 않고, `useEffect` + `useState`로 서버 데이터를 불러오거나 들고 있지 않는다. 로딩·에러·재시도·캐시 무효화는 훅(TanStack Query)에 맡긴다. 예외는 서버 컴포넌트의 prefetch(위 "서버 prefetch")뿐이다.
- **변경(mutation)도 조회 훅과 똑같이 커스텀 훅으로 만든다 (MUST, 2026-12-17 PM 결정)**: `useMutation`과 `useQueryClient`는 `src/hooks/<관심사>/`의 훅 안에서만 부르고, 성공 뒤 쿼리 무효화도 그 훅 안에서 한다. 컴포넌트는 훅이 돌려준 `mutate`·`mutateAsync`와 상태 값(`isPending`·`isSuccess`·`error` 등)만 쓴다. 저장 버튼을 막는 조건과 수정 폼의 값(`values`)은 `docs/conventions/frontend-guide.md` 3.2·3.3을 따른다 (MUST, 2026-12-26 PM 결정). **컴포넌트에서 `useQueryClient`로 queryClient를 불러오거나 `useMutation`으로 mutation을 직접 만들지 않는다.**

- 모든 커스텀 훅은 `apps/<앱>/src/hooks/`에 둔다. 컴포넌트 파일 안이나 다른 폴더에 훅을 정의하지 않는다(그 컴포넌트에서만 쓰는 간단한 상태 묶음도 훅으로 뺄 때는 이 경로).
- TanStack Query 훅(조회 `useQuery`, 변경 `useMutation`)은 **도메인(관심사) 폴더**로 묶는다: `src/hooks/<관심사>/<훅>.ts`. 같은 관심사의 조회·생성·수정·삭제 훅은 한 폴더에 모은다.
  - 예: `src/hooks/board/use-posts.ts`(`usePosts`), `use-post.ts`(`usePost`), `use-create-post.ts`(`useCreatePost`), `use-edit-post.ts`(`useEditPost`), `use-delete-post.ts`(`useDeletePost`), `index.ts`(barrel).
  - 훅은 `src/lib/query/query-options/<관심사>/`의 쿼리 옵션(변경 훅은 `src/api/<관심사>/`의 요청 함수)을 쓰고, 쿼리 키는 `src/lib/query/query-key`에서 가져온다. 같은 관심사 이름을 `api/`·`hooks/`·`query-options/`·`query-key/`에 똑같이 쓴다(`api/board` ↔ `hooks/board` ↔ `query-options/board` ↔ `query-key/board.ts`).
- TanStack Query가 아닌 훅도 관심사 폴더로 묶는다(예: `src/hooks/ui/use-media-query.ts`, `src/hooks/form/use-unsaved-changes.ts`).
- 파일 이름은 kebab-case(`use-create-post.ts`), 내보내는 훅 이름은 camelCase(`useCreatePost`). 한 파일에 훅 하나, named export.

## Git

브랜치 `<작업자>-<feat|fix|docs>/<무엇을>`, dev에서 분기. PR은 Draft로 열고 본문에 `Closes #이슈번호`. 커밋·PR은 사람이 요청할 때만 만든다. PR 제목과 본문은 한국어로 쓴다(코드, 파일 경로, 명령어, 라이브러리 이름 같은 고유명사는 원문 그대로).

- **docs 전용 PR 예외 (2026-12-13)**: `docs/`·`AGENTS.md`·`CLAUDE.md`·`.claude/`·`.github/pull_request_template.md`만 바꾸는 PR은 Draft 없이 연다. 사람이 병합을 요청하면 CI 통과를 확인한 뒤 바로 병합한다. 코드 파일이 하나라도 섞이면 일반 PR과 같다(Draft).
- **이슈가 없는 PR (2026-12-13)**: 전달 사항 반영·후속 수정·docs PR처럼 이슈 없이 만든 PR은 `Closes` 대신 본문 첫 줄에 출발점 번호를 적는다(예: `관련: #65 후속`, `관련: #88 전달 사항`). 새 기능은 지금처럼 이슈를 먼저 만들고 `Closes`를 쓴다.

- **CI Auto-fix 금지 (MUST, 2026-12-13)**: PR의 CI(lint·typecheck·test)가 실패해도 에이전트가 스스로 고쳐 다시 push하지 않는다. 실패한 검사와 로그 요약을 사람에게 보여 주고, 사람이 원인을 본 뒤 고칠지 정한다. 테스트를 통과시키려고 테스트를 고치거나 지우지 않는다.
- **PR 전 단순화 확인 (MUST, 2026-12-13)**: 코드 PR은 `/ponytail-review` 결과(삭제 목록과 처리 여부)를 PR 본문 "단순화 확인"에 적는다(위 "코드 단순성").
- **`gh pr merge --admin`은 CI 통과 후에만 (MUST, 2026-12-13)**: 사람이 병합을 요청했고, `gh pr checks <번호>`로 모든 검사가 통과한 것을 확인한 뒤에만 쓴다. 실패·진행 중인 검사가 하나라도 있으면 병합하지 않고 알린다.

## 기획 문서와 다를 때 (MUST)

- `docs/planning/`, `docs/specs/`, `AGENTS.md`, `.claude/`는 수정하지 않는다. 예외: 사용자가 기획 문서 수정을 명시적으로 요청했고, 브랜치가 `docs/` 변경만 담을 때.
- 구현 중 명세와 어긋나거나 정해지지 않은 부분을 만나면 아래 기준으로 처리한다.
  - API 요청·응답 구조, 데이터 필드, 권한이 바뀌어야 하는 경우: 구현을 멈추고 사용자에게 알린다(PM 확인 필요).
  - TBD·[제안]·명세에 없는 값: 스스로 정하지 않는다. 작업 순서 3번 "구현 전 결정 목록"에 올려 ②는 담당 팀원, ③은 PM 답을 받는다.
  - 명세에 없는 화면 세부: 화면설계서 브리프를 따른다.
  - 문서끼리 모순: 콘텐츠 기획서를 기준으로 한다.
- ③ PM 결정을 반영한 코드에는 `// SPEC: <명세 번호> <PM 결정 내용>` 주석을 남긴다. ③ 결정은 전달 문서 "A", ② 팀원 결정은 "D"에 적는다. PM이 문서 반영을 요청하면 코드와 섞지 않은 docs 전용 PR로 명세에 반영한다(`docs/planning/handover.md` 4장, 명세 반영 전에도 PM 답이 기준).
- PR 본문의 "기획과 다른 점" 섹션에 위 항목을 모두 적는다. 없으면 "없음".