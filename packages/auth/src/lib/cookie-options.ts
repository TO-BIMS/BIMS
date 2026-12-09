type CookieEnv = {
  AUTH_COOKIE_PREFIX?: string;
  AUTH_COOKIE_DOMAIN?: string;
};

export type MemberCookieOptions = {
  cookiePrefix: string;
  useSecureCookies: true;
  crossSubDomainCookies?: { enabled: true; domain: string };
};

/**
 * 회원 쿠키 옵션.
 * - prefix: 운영 `web`, Staging `web-staging`(AUTH_COOKIE_PREFIX), 없으면 `web`
 * - AUTH_COOKIE_DOMAIN이 있을 때만 서브도메인 공유(web ↔ qr). 없으면 host-only(로컬·Preview)
 */
export const buildMemberCookieOptions = (env: CookieEnv): MemberCookieOptions => {
  const prefix = env.AUTH_COOKIE_PREFIX?.trim() || 'web';
  const domain = env.AUTH_COOKIE_DOMAIN?.trim();

  return {
    cookiePrefix: prefix,
    useSecureCookies: true,
    ...(domain ? { crossSubDomainCookies: { enabled: true, domain } } : {}),
  };
};
