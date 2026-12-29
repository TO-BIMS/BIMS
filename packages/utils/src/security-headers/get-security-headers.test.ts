import { describe, expect, it } from 'vitest';

import { getSecurityHeaders } from './get-security-headers';

const permissionsOf = (rules: ReturnType<typeof getSecurityHeaders>) =>
  rules[0]?.headers.find(({ key }) => key === 'Permissions-Policy')?.value;

describe('getSecurityHeaders (03번)', () => {
  it('카메라는 켠 앱에서만 열린다', () => {
    expect(permissionsOf(getSecurityHeaders())).toBe('camera=(), microphone=(), geolocation=()');
    expect(permissionsOf(getSecurityHeaders({ camera: true }))).toBe(
      'camera=(self), microphone=(), geolocation=()',
    );
  });

  it('API 응답만 저장하지 않게 한다', () => {
    const rules = getSecurityHeaders().filter(({ headers }) =>
      headers.some(({ key }) => key === 'Cache-Control'),
    );
    expect(rules).toEqual([
      { source: '/api/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
    ]);
  });
});
