import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    // @repo/api 등 서버 전용 진입점의 'server-only'는 Next.js 밖(Vitest)에서 import 오류를 낸다
    setupFiles: ['./vitest.setup.ts'],
  },
});
