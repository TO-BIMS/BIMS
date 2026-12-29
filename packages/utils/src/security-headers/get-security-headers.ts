// SPEC: 03 PM 결정(2026-12-29) 4개 앱의 모든 경로에 같은 보안 헤더를 넣는다. 카메라는 QR을 스캔하는 qr만 연다
/** next.config.ts의 headers()가 돌려줄 값 */
export const getSecurityHeaders = ({ camera = false } = {}) => [
  {
    source: '/:path*',
    headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      {
        key: 'Permissions-Policy',
        value: `camera=(${camera ? 'self' : ''}), microphone=(), geolocation=()`,
      },
    ],
  },
  // 개인정보가 담긴 응답이 브라우저에 남지 않게 한다
  { source: '/api/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
];
