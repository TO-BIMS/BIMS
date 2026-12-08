// @repo/eslint-config/next: Next.js 앱(web, admin, qr, advertise)용
import nextPlugin from '@next/eslint-plugin-next';
import globals from 'globals';

import { base } from './base.js';

export const next = [
  ...base,
  {
    files: ['**/*.{js,mjs,ts,tsx}'],
    plugins: { '@next/next': nextPlugin },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
    },
  },
  // Next.js 서버 코드(Route Handler, 서버 컴포넌트 등)가 섞이므로 앱 전체에 Node globals 허용
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
];

export default next;
