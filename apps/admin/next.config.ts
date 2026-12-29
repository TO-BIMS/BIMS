import { withSentryConfig } from '@sentry/nextjs/config';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // 워크스페이스 패키지는 TS 소스 그대로 export하므로 Next가 함께 컴파일한다.
  transpilePackages: ['@repo/db', '@repo/ui'],
  // 보고서 PDF가 실행 중에 읽는 한글 글꼴을 Vercel 함수에 넣는다 (14번)
  outputFileTracingIncludes: {
    '/api/reports': ['./src/lib/server/reports/fonts/*'],
    '/api/reports/preview': ['./src/lib/server/reports/fonts/*'],
  },
  // next dev가 앱 폴더에 AGENTS.md를 만들지 않게 한다. 에이전트 지침은 루트 AGENTS.md 하나만 쓴다.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  poweredByHeader: false,
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    },
  ],
};

// 소스맵 업로드는 SENTRY_AUTH_TOKEN이 있는 Production 배포 job에서만 한다.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  widenClientFileUpload: true,
  sourcemaps: {
    disable: !process.env.SENTRY_AUTH_TOKEN,
  },
});
