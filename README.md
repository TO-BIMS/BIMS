# BIMS

부트캠프 운영(모집 → 신청 → 선발 → 수강생 → 출결 → 보고)을 관리하는 B2B SaaS. 데모 부트캠프 이름은 **T/O Camp**, 홍보 사이트는 **T/O**.

## 처음 세팅 순서

준비물: Node.js(버전은 `.nvmrc`), pnpm(`npm install -g pnpm`)

```
git clone <저장소 주소>
pnpm install     # 패키지 설치 + Husky 자동 설치
pnpm dev         # 전체 앱 개발 서버 실행
```

- 패키지 매니저는 **pnpm만** 씁니다. `npm install`은 막혀 있습니다.
- 로컬 환경 변수는 각 앱의 `.env.example`을 복사해 `.env.local`을 만들고, PM에게 받은 **development 값**만 넣습니다. `.env` 파일은 절대 커밋하지 않습니다.
- `package.json`을 바꿨다면 `pnpm-lock.yaml`도 함께 커밋합니다.

## 앱과 포트

| 앱               | 포트 | 설명                       |
| ---------------- | ---- | -------------------------- |
| `apps/web`       | 3000 | 사용자 홈페이지 (T/O Camp) |
| `apps/admin`     | 3001 | 관리자 시스템              |
| `apps/qr`        | 3002 | QR 출결 페이지             |
| `apps/about`     | 3003 | 홍보 사이트 T/O            |
| `apps/storybook` | 6006 | 공통 UI 카탈로그           |

## 자주 쓰는 명령어

| 하고 싶은 일             | 명령어                                       |
| ------------------------ | -------------------------------------------- |
| 전체 / 특정 앱 개발 서버 | `pnpm dev` / `pnpm --filter admin dev`       |
| 특정 앱에 패키지 설치    | `pnpm --filter web add axios`                |
| Lint · 타입 · 테스트     | `pnpm lint` · `pnpm typecheck` · `pnpm test` |
| 포맷                     | `pnpm format` (검사만: `pnpm format:check`)  |
| E2E (web)                | `pnpm test:e2e`                              |
| Storybook                | `pnpm --filter storybook dev`                |

## 문서 위치

| 문서                    | 위치                             |
| ----------------------- | -------------------------------- |
| 에이전트 작업 지침      | `AGENTS.md`, `CLAUDE.md`         |
| 팀 개발 가이드 (사람용) | `docs/planning/dev-guide.md`     |
| 기능 명세 (구현 기준)   | `docs/specs/`                    |
| 코드 스타일             | `docs/conventions/code-style.md` |
| 저장소 초기 세팅 작업서 | `docs/setup/repo-bootstrap.md`   |

