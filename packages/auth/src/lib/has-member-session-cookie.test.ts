import { afterEach, describe, expect, it, vi } from 'vitest';

import { hasMemberSessionCookie } from './has-member-session-cookie';

const withCookie = (cookie: string) => hasMemberSessionCookie(new Headers({ cookie }));

describe('hasMemberSessionCookie (03번)', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('로컬 쿠키와 배포 환경의 __Secure- 쿠키를 모두 찾는다', () => {
    vi.stubEnv('AUTH_COOKIE_PREFIX', '');
    expect(withCookie('web.session_token=a')).toBe(true);
    expect(withCookie('__Secure-web.session_token=a')).toBe(true);
  });

  it('쿠키가 없거나 관리자·다른 환경의 쿠키면 false', () => {
    vi.stubEnv('AUTH_COOKIE_PREFIX', 'web-staging');
    expect(hasMemberSessionCookie(new Headers())).toBe(false);
    expect(withCookie('admin.session_token=a')).toBe(false);
    expect(withCookie('web.session_token=a')).toBe(false);
    expect(withCookie('web-staging.session_token=a')).toBe(true);
  });
});
