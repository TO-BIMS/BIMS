# BIMS 모노레포 작업 지침

이 파일은 이 저장소에서 일하는 모든 코딩 에이전트(Claude Code 등)가 매 작업 전에 따르는 규칙이다. 사람용 문서는 `docs/planning/`에 있고, 구현 기준은 `docs/specs/`에 있다.

## 프로젝트 한 줄 요약

부트캠프 운영(모집 → 신청 → 선발 → 수강생 → 출결 → 보고)을 관리하는 B2B SaaS **BIMS**. 데모 부트캠프 이름은 **T/O Camp**(사용자 화면·메일에 표시), 홍보 사이트는 **T/O**.

## 작업 순서 (반드시 지킬 것)

1. 요청받은 작업이 어느 기능인지 아래 "기능 명세 색인"에서 찾는다.
2. 코드를 쓰기 전에 **해당 명세 파일과 `docs/specs/00-conventions.md`를 먼저 읽는다.**
3. 명세에 `TBD`로 표시된 항목을 만나면 **추측해서 구현하지 말고 사람에게 묻는다.**
4. 명세와 요청이 다르면 구현 전에 차이를 알리고 확인받는다.
5. 구현 후 명세의 "완료 기준"을 하나씩 확인한다.

## 기능 명세 색인

| 기능 | 명세 | 주요 앱 |
| --- | --- | --- |
| 공통 규칙(응답 형식, 시간, 에러, 상수) | `docs/specs/00-conventions.md` | 전체 |
| 데이터 모델 전체 | `docs/specs/01-data-model.md` | `packages/db` |
| 인증·회원·관리자 계정 | `docs/specs/02-auth-accounts.md` | web, qr, admin, `packages/auth` |
| 접근 제어(proxy.ts) | `docs/specs/03-proxy-access.md` | web, qr, admin |
| 과정·기수·캘린더 | `docs/specs/04-courses-cohorts-schedule.md` | admin, web |
| 수강신청·선발 | `docs/specs/05-applications.md` | web, admin |
| 초대 코드·계정 연동 | `docs/specs/06-invite-linking.md` | web, admin |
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
| 홍보 사이트 T/O · 기획 페이지 (마지막 순서) | `docs/specs/18-about-planning.md` | about |
| 코드 스타일(ESLint·Prettier·Tailwind px) | `docs/conventions/code-style.md` | 전체 |

## 저장소 구조

```
apps/web         사용자 홈페이지 (T/O Camp)      :3000  bims.kr
apps/admin       관리자 시스템                    :3001  admin.bims.kr
apps/qr          QR 출결 페이지 (모의 구현)       :3002  qr.bims.kr
apps/about       홍보 사이트 T/O                  :3003  about.bims.kr
apps/storybook   Storybook                        :6006
packages/ui      공통 UI (+ *.stories.tsx)
packages/tailwind-config  Tailwind v4 공용 CSS + px 확장 설정 (@repo/tailwind-config)
packages/db      DB 연결, Mongoose 모델, Zod 스키마, 공용 상수 (서버 전용)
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

Next.js App Router(16, 미들웨어 파일명 `src/proxy.ts`), TypeScript, TailwindCSS v4(`@repo/tailwind-config`) + tailwind-merge/clsx/CVA, TanStack Query(서버 데이터), Zustand(화면 상태만), Axios, React Hook Form + Zod, Motion, MongoDB Atlas + Mongoose, Better Auth, Cloudflare R2(presigned URL), MSW(web만), Vitest, Playwright(web만), Storybook, Resend(이메일).

## 절대 규칙

- **시간 판단은 서버 시간으로만** 한다. 클라이언트가 보낸 시각 값을 받거나 쓰지 않는다. DB에는 UTC `Date`로 저장하고, 표시할 때만 `Asia/Seoul`로 바꾼다.
- **권한 확인은 Route Handler마다** 한다. `proxy.ts`는 1차 관문일 뿐이다.
- 로그인 확인은 `auth.api.getSession({ headers })`. 토큰을 localStorage나 Authorization 헤더에 두지 않는다.
- admin 코드에서 회원 쿠키(`web.*`, 배포 환경에서는 `__Secure-web.*`)를 쓰지 않는다. admin은 별도 Better Auth 인스턴스(`cookiePrefix: "admin"`).
- **회원(users)과 수강생(students)은 다른 데이터**다. 수강생은 신청 승인으로 생기고, 초대 코드 연동으로 회원과 연결된다.
- 수강생의 전화번호·성별은 **수강생용 API로 조회·수정할 수 없다.** 입력은 계정 연동 POST에서 한 번뿐이다.
- 신청 이력, 수강생(DROP 포함), 출결 기록은 **삭제하지 않는다.** 상태로 표현한다.
- DB 연결은 `@repo/db`의 `connectDB()`만 쓴다. `@repo/db`, `lib/storage`, `lib/email`은 `"use client"`에서 import 금지.
- R2 파일은 정식 경로 키(예: `board/<uuid>.webp`)만 DB에 저장한다(`temp/` 금지, 전체 URL 금지). 삭제 시점은 `docs/specs/12-files-r2.md`.
- WYSIWYG HTML과 사용자 입력 HTML은 **서버에서 sanitize** 후 저장한다.
- `console.log` 금지(CI 실패). 예외는 `lib/email/notify.ts`의 **개발 모드 전용** 초대 링크 로그 한 곳뿐(`docs/specs/13-notifications-email.md`). Production에는 console 출력이 없어야 한다.
- import 규칙: apps → packages만 허용. 앱끼리, packages → apps, 패키지 내부 경로(`@repo/ui/src/...`) import 금지.
- 파일·폴더 이름은 소문자 kebab-case.
- 이벤트·로그·에러 리포트에 이름·이메일·전화번호를 넣지 않는다.
- 모든 `.env*` 파일은 커밋하지 않는다(`.gitignore`가 막음). 새 환경 변수는 `.env.example`에 이름만 추가한다.

## 코드 스타일 요약 (자세히: `docs/conventions/code-style.md`)

- 작은따옴표, 세미콜론, 들여쓰기 2칸, 한 줄 100자, trailing comma all, 화살표 함수 인자 괄호.
- import 순서: Node 내장 → 외부 패키지(`@repo/*` 포함) → `@/`(앱 src) → 상대 경로. 그룹 사이 빈 줄.
- 매개변수·매개변수 프로퍼티 재할당 금지(예외 이름 `acc`, `el`, `form`, `element`), `===`만, `const` 우선.
- **Tailwind 숫자 클래스는 px**: `h-100` = 100px(400px 아님), `p-16` = 16px, `text-14` = 14px. 크기 0~1920, 여백·spacing 0~300, text 0~300, border 0~50. 범위 안에서는 임의 값(`[100px]`) 금지. `text-N`은 font-size만 바꾸므로 줄 높이는 `leading-[Npx]`. 브레이크포인트는 sm 480 / md 800 / lg 1920. Tailwind는 **v4**이며 각 앱 `globals.css`는 `@import '@repo/tailwind-config';` 한 줄로 설정을 불러온다.

## 기획 문서와 명세의 동기화

- 기준 문서는 이 저장소의 `docs/planning/`(사람용)과 `docs/specs/`(구현 기준)다.
- `docs/planning/`이 바뀌면 영향받는 `docs/specs/` 파일을 찾아 **같은 변경(PR)에서 함께** 고친다. 어떤 명세를 왜 고쳤는지 PR 본문에 적는다.
- 명세와 기획서가 서로 다르면 구현하지 말고 사람에게 알린다.

## 앱 내부 구조 (web, admin, qr 공통)

`src/app/`(페이지), `src/app/api/`(Route Handlers), `src/api/core/`(axios), `src/components/pages|common/`, `src/hooks/use-<domain>/`, `src/lib/`(auth, constants, query-key, schema, storage, email, analytics, utils), `src/mocks/`(web만), `src/providers/`, `src/stores/`, `src/types/`, `src/proxy.ts`.

## Git

브랜치 `<작업자>-<feat|fix>/<무엇을>`, dev에서 분기. PR은 Draft로 열고 본문에 `Closes #이슈번호`. 커밋·PR은 사람이 요청할 때만 만든다.

## 기획 문서와 다를 때 (MUST)

- `docs/planning/`, `docs/specs/`, `AGENTS.md`, `.claude/`는 수정하지 않는다. 예외: 사용자가 기획 문서 수정을 명시적으로 요청했고, 브랜치가 `docs/` 변경만 담을 때.
- 구현 중 명세와 어긋나거나 정해지지 않은 부분을 만나면 아래 기준으로 처리한다.
  - API 요청·응답 구조, 데이터 필드, 권한이 바뀌어야 하는 경우: 구현을 멈추고 사용자에게 알린다(PM 확인 필요).
  - TBD·[제안]: [제안] 값이 있으면 그 값, 없으면 가장 단순한 값으로 구현한다.
  - 명세에 없는 화면 세부: 화면설계서 브리프를 따른다.
  - 문서끼리 모순: 콘텐츠 기획서를 기준으로 한다.
- 위 판단을 한 코드에는 `// SPEC: <명세 번호> <무엇을 어떻게 정했는지>` 주석을 남긴다.
- PR 본문의 "기획과 다른 점" 섹션에 위 항목을 모두 적는다. 없으면 "없음".