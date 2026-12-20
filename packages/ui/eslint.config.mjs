import { iconRestrictions } from '@repo/eslint-config/base';
import { reactLibrary } from '@repo/eslint-config/react-library';

export default [
  ...reactLibrary,
  // 공용 필드는 <input>·<select>·<textarea>를 쓴다(<svg>·<path> 금지는 그대로)
  {
    files: ['src/components/**/*.tsx'],
    rules: { 'no-restricted-syntax': ['error', ...iconRestrictions] },
  },
  // 스프라이트를 그리는 Icon만 <svg>를 쓴다
  {
    files: ['src/components/icon.tsx'],
    rules: { 'no-restricted-syntax': 'off' },
  },
];
