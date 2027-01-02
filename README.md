<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="packages/ui/src/assets/images/to-bims-logo-white.svg" />
    <img src="packages/ui/src/assets/images/to-bims-logo.svg" alt="T/O BIMS" height="64" />
  </picture>
</p>

<p align="center">
  부트캠프 홈페이지와 운영을 하나로 잇는 B2B SaaS<br />
  이스트캠프 FE 16기 파이널 팀 프로젝트 · 2026-12-08 ~ 2026-12-30
</p>

<p align="center">
  <a href="https://about.bims.kr"><b>프로젝트 소개</b></a> ·
  <a href="https://bims.kr"><b>홈페이지 데모</b></a> ·
  <a href="https://admin.bims.kr"><b>관리자 시스템</b></a> ·
  <a href="https://qr.bims.kr"><b>QR 출결 데모</b></a>
</p>

![관리자 시스템의 출결 현황 화면](apps/about/public/assets/screens/admin-attendance.webp)

## BIMS는

기수를 한 번 등록하면 지원자가 보는 **모집 페이지**와 운영진이 쓰는 **수업 관리**가 함께 만들어집니다. 둘은 같은 기수로 1:1로 이어져 정보가 어긋나지 않습니다. 관리자는 어디가 최신인지 고민하지 않아도 됩니다.

|                    | 홈페이지                                    | 관리자 시스템                                                   |
| ------------------ | ------------------------------------------- | --------------------------------------------------------------- |
| 기수를 등록하면    | 기수 상세 페이지와 신청 폼이 만들어집니다.  | 같은 기수의 수업 일정과 출결 QR이 만들어집니다.                 |
| 기수 정보를 고치면 | 모집 기간과 수업 시간이 새 정보로 바뀝니다. | 캘린더와 내일부터의 수업 일정이 함께 바뀝니다.                  |
| 수강을 확정하면    | 지원자가 신청한 기수의 수강생이 됩니다.     | 같은 기수의 수강생 명단에 등록되고, 출결과 보고서로 이어집니다. |

데모 부트캠프의 이름은 **T/O Camp**입니다. 데모 데이터는 24시간마다 처음 상태로 돌아가며, 로그인 정보는 팀원의 이력서와 포트폴리오에서 안내합니다.

## 주요 기능

관리자 시스템 28개, 사용자 홈페이지 10개, QR 출결 2개로 모두 40개입니다. 전체 목록은 [기능 소개](https://about.bims.kr/guide)에 있습니다.

| 기능               | 할 수 있는 일                                                            |
| ------------------ | ------------------------------------------------------------------------ |
| 자체 수강신청      | 로그인 없이 신청, 포트폴리오 첨부, 기수마다 받을 항목 설정               |
| 신청 · 선발 관리   | 승인과 불합격 처리, 결과 메일 자동 발송, 초대 링크로 수강 확정           |
| 기수 · 수강생 관리 | 출석률과 진도 확인, 위험 신호 수강생 표시, 과제와 팀 프로젝트 기록       |
| 출결 · 보고서      | QR 스캔 출결 자동 반영, 미확인 출결 처리, PDF · Excel 보고서 4종         |
| 홈페이지 콘텐츠    | 배너 순서 변경, 뉴스와 인터뷰 작성, 게시 전 미리보기, 게시판 · 신고 관리 |
| 권한 · 기록        | 역할별 권한 설정, 감사 로그                                              |

|                              사용자 홈페이지                               |                           QR 출결                            |
| :------------------------------------------------------------------------: | :----------------------------------------------------------: |
| ![사용자 홈페이지 첫 화면](apps/about/public/assets/screens/web-home.webp) | ![QR 출결 화면](apps/about/public/assets/screens/qr-pc.webp) |

## 구조

```mermaid
flowchart LR
  web["apps/web<br/>사용자 홈페이지"] --> pkg
  qr["apps/qr<br/>QR 출결"] --> pkg
  admin["apps/admin<br/>관리자 시스템"] --> pkg
  about["apps/about<br/>소개 사이트 (DB 없음)"]
  pkg["packages<br/>api · auth · db · email · storage · ui · utils"]
  pkg --> db[("MongoDB Atlas")]
  pkg --> r2[("Cloudflare R2")]
  pkg --> mail["Resend"]
```

web, admin, qr은 같은 DB를 씁니다. web과 qr은 로그인을 공유하고, admin은 계정과 세션을 따로 둡니다.

| 분류      | 기술                                                    |
| --------- | ------------------------------------------------------- |
| 화면      | Next.js (App Router), React, TypeScript, Tailwind CSS   |
| 상태 · 폼 | TanStack Query, React Hook Form, Zod, Tiptap            |
| 서버      | Next.js Route Handler, Mongoose, Better Auth            |
| 외부 연동 | MongoDB Atlas, Cloudflare R2, Resend, Sentry, GA4 · GTM |
| 테스트    | Vitest, MSW, Playwright, Storybook                      |
| 배포      | pnpm + Turborepo, GitHub Actions, Vercel                |

## 신경 쓴 점

- **보안:** 관리자 로그인 연속 실패 차단, 메일 인증번호, 포트폴리오 비공개 보관과 자동 삭제, 서버의 파일 내용 검사, 반복 제출 제한, 보안 헤더
- **데이터 보호:** 개발과 운영의 DB와 파일 저장소를 나누고, 데모 계정은 서버에서 수정과 삭제를 막습니다.
- **배포 흐름:** 기능 브랜치 → `dev`(홈페이지 Staging) → `main`(Production). PR마다 린트, 타입, 테스트를 검사하고, 운영 배포는 E2E 검사와 PM 승인을 거칩니다.
- **AI와 협업:** 기획서와 기능 명세, 폴더별 규칙을 먼저 쓰고 [Claude Code](https://claude.com/claude-code)가 이를 읽고 개발하게 했습니다.

만든 과정과 의사결정은 [프로젝트 소개](https://about.bims.kr/project)에서 자세히 볼 수 있습니다.

## 로컬에서 실행하기

준비물: Node.js(버전은 `.nvmrc`), pnpm(`npm install -g pnpm`)

```bash
git clone https://github.com/TO-BIMS/BIMS.git
cd BIMS
pnpm install     # 패키지 설치 + Husky 자동 설치
pnpm dev         # 전체 앱 개발 서버 실행
```

- 패키지 매니저는 **pnpm만** 씁니다. `npm install`은 막혀 있습니다.
- 각 앱의 `.env.example`을 복사해 `.env.local`을 만들고, PM에게 받은 **development 값**만 넣습니다. `.env.local`은 커밋하지 않습니다.
- `package.json`을 바꿨다면 `pnpm-lock.yaml`도 함께 커밋합니다.

| 앱               | 포트 | 설명                       |
| ---------------- | ---- | -------------------------- |
| `apps/web`       | 3000 | 사용자 홈페이지 (T/O Camp) |
| `apps/admin`     | 3001 | 관리자 시스템              |
| `apps/qr`        | 3002 | QR 출결 페이지             |
| `apps/about`     | 3003 | 소개 사이트 T/O            |
| `apps/storybook` | 6006 | 공통 UI 카탈로그           |

| 하고 싶은 일             | 명령어                                       |
| ------------------------ | -------------------------------------------- |
| 전체 / 특정 앱 개발 서버 | `pnpm dev` / `pnpm --filter admin dev`       |
| 린트 · 타입 · 테스트     | `pnpm lint` · `pnpm typecheck` · `pnpm test` |
| 포맷                     | `pnpm format` (검사만: `pnpm format:check`)  |
| E2E (web)                | `pnpm test:e2e`                              |
| Storybook                | `pnpm --filter storybook dev`                |
| 개발 DB 예시 데이터 채움 | `pnpm seed` (기존 데이터는 초기화됩니다)     |

## 문서

| 문서                        | 위치                                                                   |
| --------------------------- | ---------------------------------------------------------------------- |
| 콘텐츠 기획서               | [`docs/planning/content-plan.md`](docs/planning/content-plan.md)       |
| 팀 개발 가이드              | [`docs/planning/dev-guide.md`](docs/planning/dev-guide.md)             |
| 화면설계서 브리프           | [`docs/planning/wireframe-brief.md`](docs/planning/wireframe-brief.md) |
| 기능 명세 (구현 기준)       | [`docs/specs/`](docs/specs)                                            |
| 코드 스타일 · FE/BE 가이드  | [`docs/conventions/`](docs/conventions)                                |
| 이어서 작업하기 (현재 상태) | [`docs/planning/handover.md`](docs/planning/handover.md)               |
| 에이전트 작업 지침          | [`AGENTS.md`](AGENTS.md), [`CLAUDE.md`](CLAUDE.md)                     |

## 팀 T/O

| 이름                                     | 역할                | 맡은 일                                                                   |
| ---------------------------------------- | ------------------- | ------------------------------------------------------------------------- |
| [이소망](https://github.com/HopeFullee)  | PM · 기획 · 풀스택  | 기획과 명세, 모든 API와 DB, 인프라, 공통 컴포넌트, 팀원 담당 외 모든 화면 |
| [김효경](https://github.com/becca202420) | 디자인 · 프론트엔드 | Figma 디자인과 디자인 시스템, 관리자 대시보드 · 캘린더 · 출결 화면        |
| [안경찬](https://github.com/gksd222-dev) | 프론트엔드          | 홈페이지 커뮤니티 · 후기 · 뉴스 · 문의, 관리자 콘텐츠 · 회원 · 문의 화면  |
