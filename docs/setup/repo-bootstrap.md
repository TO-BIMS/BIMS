# 저장소 초기 세팅 작업서 (Claude Code용)

> 기준: `docs/planning/dev-guide.md`(1·3·4·6·7·8·10장, 부록 B), `docs/conventions/code-style.md`, `AGENTS.md`.
> 이 작업서는 **골격(빈 앱과 공용 설정)만** 만든다. 기능(로그인, DB 모델, 화면)은 만들지 않는다.

## 진행 원칙

- 단계(A~D)마다 끝나면 멈추고, 한 일과 검증 결과를 보고한 뒤 다음 단계로 간다.
- 라이브러리는 **설치 시점의 최신 안정 버전**을 쓴다. 버전 때문에 이 문서와 다르게 해야 하면 이유를 적고 진행한다(예: Next.js 16 기본 생성물이 바뀐 경우).
- 이 문서에 없는 정책 결정, 유료 기능이 필요한 설정, 되돌리기 어려운 GitHub 설정은 **실행 전에 묻는다.**
- 이미 저장소에 있는 파일(`AGENTS.md`, `CLAUDE.md`, `.claude/`, `docs/`, `.gitignore`, `.prettierrc`, `packages/tailwind-config/`)은 **내용을 바꾸지 않는다.** 바꿔야 하면 묻는다.
- 비밀값(토큰, URI, 비밀번호)은 파일에 쓰지 않는다. `.env.example`에는 이름만 적는다.

## A. 로컬 골격

### A1. 루트

| 파일 | 내용 |
| --- | --- |
| `pnpm-workspace.yaml` | `apps/*`, `packages/*` |
| `package.json` | `private: true`, `packageManager: pnpm@<최신>`, `engines.node`, 스크립트 `dev`·`build`·`lint`·`typecheck`·`test`·`test:e2e`·`format`·`format:check`·`seed`(지금은 "아직 없음" 안내만), `preinstall: npx only-allow pnpm`. 루트 devDependencies는 turbo, husky, prettier와 두 플러그인 같은 **공통 도구만** |
| `turbo.json` | `dev`(cache 없음, persistent), `build`(outputs `.next/**`, `!.next/cache/**`, `dist/**`, `storybook-static/**`), `lint`, `typecheck`, `test` |
| `.nvmrc` | 현재 Active LTS Node 메이저 버전 (Next.js 16 지원 확인) |
| `.vscode/settings.json` | 저장 시 Prettier 포맷, ESLint 자동 수정, Tailwind 확장이 `packages/tailwind-config/shared-styles.css`를 보도록 설정 |
| `.vscode/extensions.json` | ESLint, Prettier, Tailwind CSS IntelliSense 추천 |
| `.prettierignore` | 빌드 산출물, `pnpm-lock.yaml`, `docs/planning/**`(사람용 원본, 서식 유지) |
| `README.md` | 프로젝트 한 줄 소개, 처음 세팅 순서(`dev-guide.md` 1장), 문서 위치 안내 |

### A2. 공용 패키지 (`packages/`)

| 패키지 | 내용 |
| --- | --- |
| `typescript-config` | `base.json`(strict), `nextjs.json`, `react-library.json` |
| `eslint-config` | Flat config. `docs/conventions/templates/eslint.config.original.js`의 규칙을 **그대로 옮기고** dev-guide 10장의 보완 4가지를 적용: ① `files`를 `**/*.{js,mjs,ts,tsx}`로 ② `typescript-eslint`, `@next/eslint-plugin-next` 추가, TS 파일은 `@typescript-eslint/no-unused-vars`(같은 옵션) ③ 설정·서버 파일에 Node globals ④ ignores에 `.next/**`, `dist/**`, `storybook-static/**`, `coverage/**`. `no-console`은 `[process.env.CI ? 'error' : 'warn', { allow: ['warn', 'error'] }]`. Prettier와 충돌하는 규칙은 끈다(`eslint-config-prettier`). 내보내기: `base`, `next`, `react-library` |
| `tailwind-config` | **이미 있음. 수정 금지.** |
| `ui` | `src/lib/cn.ts`(clsx + tailwind-merge), 예시 컴포넌트 `button.tsx`(CVA로 variant·size) + `button.stories.tsx`, `src/index.ts`에서 export. 실제 디자인은 Figma Variables가 나온 뒤 PM이 채운다 |
| `db` | 서버 전용 골격: `connectDB()`(Mongoose, 연결 캐시, `MONGODB_URI` 없으면 명확한 에러), `server-only` import. **모델·스키마는 만들지 않는다**(`docs/specs/01-data-model.md`는 다음 작업) |
| `auth` | 서버 전용 골격: 빈 `index.ts`와 "Better Auth 설정은 `docs/specs/02-auth-accounts.md` 작업에서" 주석. 라이브러리 설치하지 않음 |

모든 패키지 이름은 `@repo/<이름>`, 앱에서는 `workspace:*`로 참조한다.

### A3. 앱 (`apps/`)

| 앱 | 포트 | 만들 것 |
| --- | --- | --- |
| `web` | 3000 | Next.js 16 App Router, TS, `src/` |
| `admin` | 3001 | 같음 |
| `qr` | 3002 | 같음 |
| `about` | 3003 | 같음 (인증·DB 없음) |
| `storybook` | 6006 | Storybook(React + Vite), `packages/ui/src/**/*.stories.tsx`를 읽고 Tailwind(`@repo/tailwind-config`) 적용 |

Next.js 앱 4개 공통:

- `create-next-app`의 기본 ESLint·Tailwind 설정 대신 `@repo/eslint-config/next`, `@repo/tailwind-config`를 쓴다. `src/app/globals.css`는 `docs/conventions/templates/globals.css` 그대로.
- `tsconfig.json`은 `@repo/typescript-config/nextjs.json` 확장 + `"paths": { "@/*": ["./src/*"] }`.
- web·admin·qr은 AGENTS.md "앱 내부 구조"의 폴더를 만든다(빈 폴더는 `.gitkeep`, `src/mocks/`는 web만. admin·qr은 MSW가 처음 필요해질 때 만든다, 2026-12-14). about는 `src/app`, `src/components`만.
- `src/proxy.ts`: 아무것도 막지 않고 통과시키는 골격(접근 규칙은 `docs/specs/03-proxy-access.md` 작업에서).
- `src/api/core/axios-instance.ts`: baseURL은 같은 출처 `/api`, 에러 응답을 `docs/specs/00-conventions.md`의 `{ error: { code, message } }` 형식으로 다루는 인터셉터 골격.
- `src/providers/`: TanStack Query `QueryClientProvider`(+ Devtools는 개발 모드만). Zustand는 설치만.
- MSW는 처음에 **web에만** 설치한다(about에는 설치하지 않는다. admin·qr은 BE가 없는 API를 MSW로 만들어야 할 때 그 PR에서 설치한다, `docs/specs/00-conventions.md` "FE 구현 기준" 2026-12-14). web: `src/mocks/handlers.ts`(빈 배열), `browser.ts`, `server.ts`. `NEXT_PUBLIC_API_MOCKING=enabled`일 때만 개발 모드에서 켠다. `public/mockServiceWorker.js` 생성.
- `src/app/page.tsx`: 앱 이름과 **`h-100 w-100` 박스**(개발자 도구에서 100px인지 확인용) + `@repo/ui` Button 하나.
- `.env.example`: dev-guide 부록 B의 환경 변수 중 그 앱이 쓰는 이름만(값 없음).
- `vercel.json`: `{ "git": { "deploymentEnabled": false } }`.
- 앱별 `package.json` 이름은 폴더명(`web`, `admin`, `qr`, `about`), `dev` 스크립트에 포트 지정.

### A4. 테스트

- Vitest: web, admin, qr, about 4개 앱. 앱마다 `vitest.config.ts`(jsdom, `@/` 별칭)와 더미 테스트 1개(`// TODO: 실제 테스트로 교체`).
- Playwright: **web만**. `apps/web/e2e/`에 더미 테스트 1개, `baseURL`은 `E2E_BASE_URL` 환경 변수(없으면 `http://localhost:3000`).
- 루트 `pnpm test`는 turbo로 4개 앱 Vitest 실행.

### A5. Husky (pre-push)

`pnpm install` 때 자동 설치(`prepare` 스크립트). pre-push에서 순서대로:

1. ESLint (로컬이라 `console.log`는 경고만, 오류만 push 중단)
2. Vitest: 바뀐 파일 관련 테스트만(`vitest related` 또는 turbo `--filter=...[origin/dev]`)
3. Storybook 빌드: `packages/ui` 또는 `*.stories.tsx`가 바뀌었을 때만

### A 검증 (보고에 결과 포함)

- [ ] `pnpm install` 성공, `npm install`은 막힌다
- [ ] `pnpm dev`로 4개 앱이 3000~3003에서 뜨고, `h-100` 박스가 **100px**이다
- [ ] `pnpm --filter storybook dev`에서 Button 스토리가 Tailwind 스타일로 보인다
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` 통과
- [ ] 아무 파일에 `console.log`를 넣으면 로컬 lint는 경고, `CI=true pnpm lint`는 실패 (확인 후 되돌림)
- [ ] `pnpm format:check` 통과, import 순서와 Tailwind 클래스 정렬이 동작
- [ ] `git status`에 `.env*`, `node_modules`, `.next` 같은 파일이 없다

## B. GitHub 파일 (`.github/`)

| 파일 | 내용 |
| --- | --- |
| `pull_request_template.md` | dev-guide 4장 표 순서: 관련 Issue(`Closes #`), 변경사항, Preview 확인(체크박스), 스크린샷, 리뷰어에게, 개인정보 변경 |
| `ISSUE_TEMPLATE/feature.yml` | 작업 내용, 화면 ID(WEB·QR·ADM·ABT), 참고 스펙(`docs/specs/NN`), 완료 기준 |
| `ISSUE_TEMPLATE/bug.yml` | 재현 방법, 기대 결과, 실제 결과, 환경(로컬·Preview·Staging·Production) |
| `discord-users.json` | GitHub ID ↔ Discord ID 매핑. 값은 비워 두고 PM이 채운다 |
| `workflows/ci.yml` | PR(dev, main) 대상. `pnpm/action-setup` → `pnpm install --frozen-lockfile` → lint·typecheck·test(turbo, `CI=true`) + Storybook 빌드(ui·stories 변경 시만). job 이름은 필수 검사로 등록할 것이므로 짧고 고정된 이름(`lint`, `typecheck`, `test`, `storybook`) |
| `workflows/e2e.yml` | main 대상 PR만. Playwright, `E2E_BASE_URL`은 repository variable `STAGING_WEB_URL` |
| `workflows/preview.yml` | dev 대상 PR. 바뀐 앱만 Vercel CLI(`vercel pull` → `build` → `deploy --prebuilt`)로 Preview 배포, PR 봇 댓글 하나를 갱신 |
| `workflows/preview-cleanup.yml` | PR 종료 시 Preview 삭제 |
| `workflows/deploy-staging.yml` | dev push: web Staging(alias `STAGING_WEB_URL`), Storybook 배포, 배포 채널 알림. `concurrency: { group: deploy-dev, cancel-in-progress: false }` |
| `workflows/deploy-production.yml` | main push: 바뀐 앱만 Production, `@repo/ui` 변경 시 쓰는 앱 전부. `environment: production`. 배포 채널 알림 |
| `workflows/discord-notify.yml` | Ready for review(`ready_for_review` + Draft 아닌 `opened`, 리뷰어 없으면 PM 멘션), Approve, Merge 알림 |

- 배포·알림 워크플로는 **Secret이 아직 없으면 실패하지 말고** 해당 job을 건너뛰며 경고만 남긴다(첫 step에서 Secret 존재 여부 확인).
- Secret 이름은 dev-guide 부록 B "Secrets와 환경 변수"를 그대로 쓴다.

## C. 첫 push와 브랜치

1. 원격 저장소가 비어 있는지 확인한다(비어 있지 않으면 멈추고 묻는다).
2. A·B를 커밋해 `main`에 push한다(보호 규칙이 걸리기 전 첫 커밋 한 번만 직접 push).
3. `main`에서 `dev`를 만들어 push하고, 기본 브랜치를 `dev`로 바꾼다.
4. CI가 한 번 돌도록 `dev` 대상 테스트 PR을 Draft로 열어 결과를 확인한다(확인 후 닫아도 됨).

## D. 저장소 설정 (`gh` CLI, 실행 전 설정 목록을 보여 주고 확인받기)

| 설정 | 값 |
| --- | --- |
| 병합 방식 | Merge commit만 허용 / Squash·Rebase 끔(dev-guide 3장). 병합 후 브랜치 자동 삭제. "Update branch" 버튼 표시 |
| `dev` 규칙 | PR 필수, 승인 1명, 새 커밋 시 승인 취소, 필수 검사(`lint`, `typecheck`, `test`, `storybook`) 통과, 최신 상태 요구, 강제 push·삭제 금지, 병합 방식 Merge commit만 |
| `main` 규칙 | PR 필수(승인 0, PM이 병합), 필수 검사 + `e2e`, 강제 push·삭제 금지, 병합 방식 Merge commit만 |
| Bypass | PM 계정만 |
| 라벨 | `feat`, `fix`, `bug`, `docs`, `chore`, `design` |
| Environments | `development`, `production`(main 브랜치만, PM 승인 필요). 값은 넣지 않는다 |
| Repository variable | `STAGING_WEB_URL` (값은 PM이 입력) |

- 조직 플랜이 Free이고 저장소가 private이면 규칙(Rulesets·브랜치 보호)과 Environments 일부를 쓸 수 없다. 이 경우 진행하지 말고 "public으로 바꿀지, 유료 플랜을 쓸지"를 묻는다.
- 필수 검사는 C4에서 CI가 한 번 돈 뒤에 job 이름으로 등록한다.

## PM이 직접 할 일 (작업 끝에 체크리스트로 다시 알려 줄 것)

- Vercel 프로젝트 5개 생성(Root Directory: `apps/web`, `apps/admin`, `apps/qr`, `apps/about`, `apps/storybook`), about는 "Include files outside the root directory" 켜기
- GitHub Secrets 입력: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID_{WEB,ADMIN,QR,ABOUT,STORYBOOK}`, `DISCORD_WEBHOOK_PR`, `DISCORD_WEBHOOK_DEPLOY`
- Environments 값 입력(MongoDB, R2, Better Auth 등은 각 기능 작업 때)
- `discord-users.json` 채우기, `STAGING_WEB_URL` 입력
- 팀원 초대와 권한(Write) 부여
