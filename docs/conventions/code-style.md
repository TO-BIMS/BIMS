# 코드 스타일 (에이전트용)

> 출처: 팀이 공유한 `eslint.config.js`, `.prettierrc`, `tailwind.config.js`. 사람용 설명은 `docs/planning/dev-guide.md` 10장.

## ESLint

- 파일명 kebab-case (`unicorn/filename-case`).
- 문자열 작은따옴표, 내부에 `'`가 있으면 큰따옴표 허용.
- 매개변수와 그 프로퍼티 재할당 금지(`no-param-reassign`, props: true). 예외 이름: `acc`, `el`, `form`, `element`. 새 객체를 만들어 반환한다.
- `const` 우선, `var` 금지, `===`만.
- 안 쓰는 인자는 `_` 접두사(`_req`).
- `console.log`, `console.info` 쓰지 않는다. 로컬은 warn이지만 CI(`CI=true`)는 error로 올린다(권장 설정). `console.warn`, `console.error`는 허용. 유일한 예외: `packages/email/src/notify.ts`의 개발 모드 합격 메일(초대 링크) 로그 한 줄(`// eslint-disable-next-line no-console`).
- 공통 설정 `packages/eslint-config`가 `**/*.{js,mjs,ts,tsx}`를 검사한다(typescript-eslint, `func-style` 포함). 규칙을 바꿀 일이 생기면 앱에서 덮어쓰지 말고 사람에게 묻는다.

## 함수는 화살표 함수로 (MUST, 프로젝트 전체)

- 컴포넌트, 커스텀 훅, 유틸 함수, FE 요청 함수, Route Handler, 콜백 모두 **화살표 함수**로 쓴다.
  - `export const PostList = ({ posts }: PostListProps) => { ... };`
  - `export const useCreatePost = () => useMutation({ ... });`
  - `export const GET = async (request: Request) => { ... };`
- default export가 필요한 파일도 화살표 함수를 쓴 뒤 내보낸다: `const Page = () => { ... }; export default Page;`
- `function` 선언은 아래 경우에만 쓴다: 제너레이터(`function*`), 함수 오버로드, `this` 바인딩이 필요한 경우.
- ESLint로 강제한다(`packages/eslint-config/base.js`): `func-style: ['error', 'expression']`, `prefer-arrow-callback: 'error'`. 위 예외에 해당하면 그 줄에 `// eslint-disable-next-line func-style -- 이유`를 단다.

## 폴더 구성과 export 규칙 (MUST, 프로젝트 전체)

### 폴더는 관심사 묶음

- 폴더 하나는 관심사 하나를 묶는다. 같은 관심사의 파일은 그 폴더 아래에 두고, 새 파일도 관련 관심사 폴더가 있으면 그 아래에 만든다. 없으면 관심사 이름(kebab-case)으로 폴더를 만든다.
- 커스텀 훅은 모두 `src/hooks/<관심사>/`에 둔다. TanStack Query 훅은 도메인 폴더로 묶는다(`hooks/board/`에 `use-posts.ts`, `use-create-post.ts`, `use-edit-post.ts`, `use-delete-post.ts`). 파일 이름은 kebab-case, 훅 이름은 camelCase.
- 컴포넌트·훅은 한 파일에 하나. 파일 이름은 그 이름의 kebab-case(`useCreatePost` → `use-create-post.ts`).
- 요청 함수·쿼리 옵션·스키마·유틸은 같은 리소스의 작은 함수끼리 한 파일에 묶어도 된다. 파일 이름은 리소스 이름(`posts.ts`, `post-query-options.ts`), 150줄을 넘으면 나눈다. 하나뿐이면 함수 이름 파일(`get-posts.ts`). 폴더와 barrel은 그대로 둔다(AGENTS.md "폴더는 관심사 묶음", 2026-12-13).
- 코드는 주니어가 처음 읽어도 이해할 수 있게 쓴다(AGENTS.md "코드 단순성").
- 예: `src/api/board/posts.ts`, `src/hooks/board/use-create-post.ts`(`useCreatePost`), `src/lib/schema/board/post-schemas.ts`, `src/lib/utils/date/iso-date-to-string.ts`.
- `src/api/`에는 비동기 API 통신 함수만 둔다. 변환·계산 같은 순수 함수는 `src/lib/utils/<관심사>/`(한 앱 전용) 또는 `packages/utils`(`@repo/utils`, 여러 앱 공용)에 둔다(AGENTS.md "유틸 함수 위치").
- TanStack Query의 쿼리 키·쿼리 옵션은 `src/lib/query/query-key/`·`src/lib/query/query-options/<관심사>/`에 둔다. 목업은 MSW만 쓰고, 핸들러와 가짜 데이터는 `src/mocks/handlers/`·`src/mocks/data/`에 둔다(AGENTS.md "API 코드 위치", "TanStack Query 코드 위치", "MSW 목업 구조").

### export 규칙

- **named export**를 기본으로 한다. `export default`는 쓰지 않는다.
- **default export는 프레임워크·도구가 요구하는 파일에서만** 쓴다.
  - Next.js App Router 규약 파일: `page`, `layout`, `loading`, `error`, `not-found`, `template`, `default`, `global-error`, `opengraph-image` 등
  - 설정 파일: `next.config.*`, `eslint.config.*`, `tailwind.config.*`, `postcss.config.*`, `vitest.config.*`, `playwright.config.*`, `.storybook/main.*`·`preview.*`
  - Storybook 스토리 파일(`*.stories.tsx`)의 `meta`
  - Route Handler(`route.ts`)는 `GET`·`POST` 같은 named export를 쓴다(default 아님).
- **barrel export**: 폴더마다 `index.ts`를 두고 밖으로 내보낼 것만 다시 export한다(`export { getPosts, getPost } from './posts';`). 다른 폴더에서는 barrel로 import한다(`import { getPosts } from '@/api/board';`).
- barrel 예외:
  - 같은 폴더 안에서는 barrel을 거치지 않고 파일을 직접 import한다(순환 참조 방지).
  - `src/app/` 아래에는 barrel을 두지 않는다(라우트 규약 폴더).
  - 서버 전용 코드(`server-only`, DB, Better Auth 서버)와 `'use client'` 코드를 한 barrel에서 함께 내보내지 않는다. 클라이언트 번들에 서버 코드가 섞인다. 필요하면 `index.ts`(공용)와 `server.ts`(서버 전용)로 나눈다.
  - `packages/*`는 `package.json`의 `exports`가 barrel 역할을 한다(예: `@repo/db`, `@repo/db/constants`).
- ESLint로 강제 예정: `import/no-default-export`를 켜고 위 허용 파일 패턴만 끈다(`packages/eslint-config`, 사람 확인 후 적용).

## Prettier

singleQuote, semi, tabWidth 2, printWidth 100, trailingComma all, arrowParens always, endOfLine lf. 플러그인: `prettier-plugin-tailwindcss`(클래스 정렬), `@ianvs/prettier-plugin-sort-imports`.

import 순서 (그룹 사이 빈 줄, Prettier가 정렬하므로 이 순서로 작성):

1. Node 내장 (`node:fs`)
2. 외부 패키지 (`react`, `@tanstack/*`, 현재는 `@repo/*`도 여기)
3. `@/` 앱 내부 절대 경로 (`@/*` → `src/*`)
4. 상대 경로 (`./`, `../`)

## Tailwind: 숫자 클래스는 px

`tailwind.config.js`가 숫자 키를 px로 확장한다. **Tailwind 기본(rem, 1 = 4px)으로 계산하지 않는다.**

| 클래스 | 값 | 범위 |
| --- | --- | --- |
| `w-` `h-` `size-` `min-w-` `max-w-` `min-h-` `max-h-` | N = Npx | 0~1920 |
| `p*-` `m*-` (음수 `-m*-` 포함) | N = Npx | 0~300 |
| spacing 계열: `gap-` `space-*` `inset-` `top-` `right-` `bottom-` `left-` `translate-*` `scroll-m*-` `scroll-p*-` | N = Npx | 0~300 |
| `text-` (font-size만) | N = Npx | 0~300 |
| `border-` (두께) | N = Npx | 0~50 |

예: `h-100` → 100px (400px 아님), `w-375` → 375px, `px-24` → 좌우 24px, `gap-12` → 12px, `text-16` → 16px, `border-2` → 2px.

규칙:

- 디자인 px 값을 그대로 숫자로 쓴다. 범위 안이면 임의 값(`h-[100px]`) 쓰지 않는다.
- 범위 밖(예: `top-400`)만 임의 값 `top-[400px]`.
- 소수 키(`p-0.5`), `px` 키, 분수(`w-1/2`)는 기본 rem·%라 쓰지 않는다. 비율이 필요하면 `w-full`, `w-[50%]`.
- `text-N`은 line-height를 바꾸지 않는다. 줄 높이는 `leading-[Npx]`로 지정한다(`leading-*`, `rounded-*`, `tracking-*`는 확장되지 않은 기본값).
- 브레이크포인트는 `sm` 480px, `md` 800px, `lg` 1920px만 있다(`xl`, `2xl` 없음). 모바일 우선. 단, admin은 PC 화면만 만들어 브레이크포인트 클래스를 쓰지 않는다(2026-12-21 PM 결정).
- 클래스 조합은 `cn()`(clsx + tailwind-merge), 변형은 CVA.
- 버전: **Tailwind v4**. px 확장 설정은 공용 패키지 `packages/tailwind-config`(`@repo/tailwind-config`)에 있다. 패키지의 `shared-styles.css`가 `@import 'tailwindcss'`, `@config './tailwind.config.js'`, `@source '../ui/src'`를 담고 있다.
- 각 앱 `src/app/globals.css`는 `@import '@repo/tailwind-config';` 한 줄로 시작한다. 앱에서 `@config`나 상대 경로로 설정을 직접 불러오지 않는다.
- 새 앱을 만들면 devDependencies에 `"@repo/tailwind-config": "workspace:*"`를 추가한다. `packages/tailwind-config`의 파일은 사람 확인 없이 바꾸지 않는다.
- v4 문법을 쓴다(`@tailwind base` 같은 v3 지시어 금지). JS 설정에 `corePlugins`, `safelist`, `separator`를 넣지 않는다(v4 미지원).
- Prettier 클래스 정렬은 `.prettierrc`의 `tailwindStylesheet`(`packages/tailwind-config/shared-styles.css`)를 기준으로 한다.
