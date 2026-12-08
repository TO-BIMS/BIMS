# 코드 스타일 (에이전트용)

> 출처: 팀이 공유한 `eslint.config.js`, `.prettierrc`, `tailwind.config.js`. 사람용 설명은 `docs/planning/dev-guide.md` 10장.

## ESLint

- 파일명 kebab-case (`unicorn/filename-case`).
- 문자열 작은따옴표, 내부에 `'`가 있으면 큰따옴표 허용.
- 매개변수와 그 프로퍼티 재할당 금지(`no-param-reassign`, props: true). 예외 이름: `acc`, `el`, `form`, `element`. 새 객체를 만들어 반환한다.
- `const` 우선, `var` 금지, `===`만.
- 안 쓰는 인자는 `_` 접두사(`_req`).
- `console.log`, `console.info` 쓰지 않는다. 로컬은 warn이지만 CI(`CI=true`)는 error로 올린다(권장 설정). `console.warn`, `console.error`는 허용. 유일한 예외: `lib/email` 1차 알림 스텁(`// eslint-disable-next-line no-console`).
- 주의: 받은 설정은 `**/*.{js,mjs}`만 검사한다. TS 적용(typescript-eslint, Next 플러그인)은 `packages/eslint-config`에서 진행 예정. 규칙을 바꿀 일이 생기면 앱에서 덮어쓰지 말고 사람에게 묻는다.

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
- 브레이크포인트는 `sm` 480px, `md` 800px, `lg` 1920px만 있다(`xl`, `2xl` 없음). 모바일 우선.
- 클래스 조합은 `cn()`(clsx + tailwind-merge), 변형은 CVA.
- 버전: **Tailwind v4**. px 확장 설정은 공용 패키지 `packages/tailwind-config`(`@repo/tailwind-config`)에 있다. 패키지의 `shared-styles.css`가 `@import 'tailwindcss'`, `@config './tailwind.config.js'`, `@source '../ui/src'`를 담고 있다.
- 각 앱 `src/app/globals.css`는 `@import '@repo/tailwind-config';` 한 줄로 시작한다. 앱에서 `@config`나 상대 경로로 설정을 직접 불러오지 않는다.
- 새 앱을 만들면 devDependencies에 `"@repo/tailwind-config": "workspace:*"`를 추가한다. `packages/tailwind-config`의 파일은 사람 확인 없이 바꾸지 않는다.
- v4 문법을 쓴다(`@tailwind base` 같은 v3 지시어 금지). JS 설정에 `corePlugins`, `safelist`, `separator`를 넣지 않는다(v4 미지원).
- Prettier 클래스 정렬은 `.prettierrc`의 `tailwindStylesheet`(`packages/tailwind-config/shared-styles.css`)를 기준으로 한다.
