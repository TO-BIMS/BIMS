import { describe, expect, it } from 'vitest';

import { buildMemberCookieOptions } from './cookie-options';

describe('buildMemberCookieOptions', () => {
  it('값이 없으면 prefix web, host-only, Secure 끔', () => {
    expect(buildMemberCookieOptions({})).toEqual({ cookiePrefix: 'web', useSecureCookies: false });
  });

  it('빈 문자열 도메인은 host-only로 취급한다', () => {
    const options = buildMemberCookieOptions({ AUTH_COOKIE_DOMAIN: '', AUTH_COOKIE_PREFIX: '' });
    expect(options.crossSubDomainCookies).toBeUndefined();
    expect(options.cookiePrefix).toBe('web');
  });

  it('production에서만 Secure 쿠키를 켠다', () => {
    expect(buildMemberCookieOptions({ NODE_ENV: 'production' }).useSecureCookies).toBe(true);
    expect(buildMemberCookieOptions({ NODE_ENV: 'development' }).useSecureCookies).toBe(false);
    expect(buildMemberCookieOptions({ NODE_ENV: 'test' }).useSecureCookies).toBe(false);
  });

  it('도메인이 있으면 서브도메인 공유를 켠다', () => {
    expect(
      buildMemberCookieOptions({
        NODE_ENV: 'production',
        AUTH_COOKIE_DOMAIN: 'dev.bims.kr',
        AUTH_COOKIE_PREFIX: 'web-staging',
      }),
    ).toEqual({
      cookiePrefix: 'web-staging',
      useSecureCookies: true,
      crossSubDomainCookies: { enabled: true, domain: 'dev.bims.kr' },
    });
  });
});
