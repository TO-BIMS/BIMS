import { getSessionCookie } from 'better-auth/cookies';

import { buildMemberCookieOptions } from './cookie-options';

/**
 * proxy.ts용: 회원 세션 쿠키가 있는지만 본다(03번, web·qr 공용). 유효한 세션인지는 page·API가 다시 확인한다.
 * proxy가 DB·Better Auth 인스턴스를 불러오지 않게 `@repo/auth/session-cookie`로 따로 내보낸다.
 */
export const hasMemberSessionCookie = (headers: Headers): boolean => {
  const { cookiePrefix } = buildMemberCookieOptions({
    AUTH_COOKIE_PREFIX: process.env.AUTH_COOKIE_PREFIX,
  });
  return Boolean(getSessionCookie(headers, { cookiePrefix }));
};
