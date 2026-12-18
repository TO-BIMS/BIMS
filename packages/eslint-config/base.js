// @repo/eslint-config/base
// 출처: docs/conventions/templates/eslint.config.original.js (규칙은 그대로 옮김)
// 보완(dev-guide 10장): ① TS 파일까지 검사 ② typescript-eslint 추가 ③ Node globals ④ ignores 추가
import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import prettier from 'eslint-config-prettier';
import unicorn from 'eslint-plugin-unicorn';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const unusedVarsOptions = { argsIgnorePattern: '^_' };

// 아이콘은 @repo/ui의 Icon만 쓴다(AGENTS.md "아이콘", 2026-12-18 PM 결정)
export const iconRestrictions = ['svg', 'path'].map((tag) => ({
  selector: `JSXOpeningElement[name.name='${tag}']`,
  message: `<${tag}>를 직접 쓰지 말고 packages/ui/src/assets/icons에 SVG를 넣어 @repo/ui의 <Icon type="..." />를 쓰세요.`,
}));

// 입력은 @repo/ui의 공용 필드만 쓴다(FE 가이드 3.3.1, 2026-12-19 PM 결정)
export const fieldRestrictions = ['input', 'select', 'textarea'].map((tag) => ({
  selector: `JSXOpeningElement[name.name='${tag}']`,
  message: `<${tag}>를 직접 쓰지 말고 @repo/ui의 공용 필드(TextField, SelectField 등)를 쓰세요.`,
}));

export const base = [
  // 검사 제외 대상
  {
    ignores: [
      'node_modules/**',
      'tailwind.config.js',
      '.next/**',
      'dist/**',
      'storybook-static/**',
      'coverage/**',
      // 자동 생성 파일
      '**/next-env.d.ts',
      '**/public/mockServiceWorker.js',
    ],
  },

  // ESLint 기본 추천 규칙
  js.configs.recommended,

  // TypeScript 추천 규칙 (.ts/.tsx에만 적용)
  ...tseslint.configs.recommended.map((config) => ({
    ...config,
    files: ['**/*.{ts,tsx}'],
  })),

  // 소스 코드 (JS + TS)
  {
    files: ['**/*.{js,mjs,ts,tsx}'],
    plugins: { unicorn, '@stylistic': stylistic },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
      },
    },
    rules: {
      // 파일명은 케밥케이스만 허용 (sign-in.ts ✅ / signIn.ts ⚠️)
      'unicorn/filename-case': ['warn', { case: 'kebabCase' }],

      // 문자열은 작은따옴표만 허용 (안에 '가 들어가면 큰따옴표 허용)
      '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],

      // 매개변수 재할당 금지 (props: true → 매개변수의 프로퍼티 변경도 금지)
      'no-param-reassign': [
        'error',
        {
          props: true,
          // DOM 요소·reduce 누산기처럼 프로퍼티 변경이 흔한 이름은 예외
          ignorePropertyModificationsFor: ['acc', 'el', 'form', 'element'],
        },
      ],

      // 단골 규칙
      'no-unused-vars': ['warn', unusedVarsOptions],
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: ['error', 'always'],

      // 함수는 화살표 함수로 (code-style.md "함수는 화살표 함수로")
      // function 선언 금지 → const name = () => {}
      // 예외(제너레이터, 함수 오버로드, this 필요)는 그 줄에 eslint-disable-next-line + 이유 주석
      'func-style': ['error', 'expression'],
      // 콜백에 function 표현식 대신 화살표 함수
      'prefer-arrow-callback': 'error',
      // 로컬은 경고, CI(CI=true)는 오류 (dev-guide 10장 권장 설정)
      'no-console': [process.env.CI ? 'error' : 'warn', { allow: ['warn', 'error'] }],
    },
  },

  // TS 파일: no-unused-vars 대신 @typescript-eslint/no-unused-vars (같은 옵션)
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['warn', unusedVarsOptions],
    },
  },

  // 아이콘·입력 요소 직접 사용 금지. 예외는 packages/ui의 eslint.config.mjs에서 푼다
  {
    files: ['**/*.tsx'],
    rules: {
      'no-restricted-syntax': ['error', ...iconRestrictions, ...fieldRestrictions],
    },
  },

  // Node 환경에서 실행되는 설정·서버 파일
  {
    files: [
      '**/*.config.{js,mjs,ts}',
      'eslint.config.{js,mjs}',
      '.storybook/**/*.{js,ts}',
      '**/src/app/api/**/*.ts',
      '**/src/proxy.ts',
      '**/src/mocks/server.ts',
      '**/e2e/**/*.ts',
      '**/scripts/**/*.{js,mjs}',
    ],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },

  // Prettier와 충돌하는 규칙 끄기 (항상 마지막)
  prettier,
];

export default base;
