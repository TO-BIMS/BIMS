import { reactLibrary } from '@repo/eslint-config/react-library';

export default [
  ...reactLibrary,
  // 스프라이트를 그리는 Icon만 <svg>를 쓴다
  {
    files: ['src/components/icon.tsx'],
    rules: { 'no-restricted-syntax': 'off' },
  },
];
