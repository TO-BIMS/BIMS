type CookieEnv = {
  NODE_ENV?: string;
  AUTH_COOKIE_PREFIX?: string;
  AUTH_COOKIE_DOMAIN?: string;
};

export type MemberCookieOptions = {
  cookiePrefix: string;
  useSecureCookies: boolean;
  crossSubDomainCookies?: { enabled: true; domain: string };
};

/**
 * 회원 쿠키 옵션.
 * - prefix: 운영 `web`, Staging `web-staging`(AUTH_COOKIE_PREFIX), 없으면 `web`
 * - AUTH_COOKIE_DOMAIN이 있을 때만 서브도메인 공유(web ↔ qr). 없으면 host-only(로컬·Preview)
 * - Secure 쿠키는 production 빌드(Vercel 배포 전부)에서만. 로컬 http(특히 Safari)에서는
 *   Secure 쿠키가 저장되지 않을 수 있어 `pnpm dev`(development)에서는 끈다.
 */
export const buildMemberCookieOptions = (env: CookieEnv): MemberCookieOptions => {
  const prefix = env.AUTH_COOKIE_PREFIX?.trim() || 'web';
  const domain = env.AUTH_COOKIE_DOMAIN?.trim();

  return {
    cookiePrefix: prefix,
    useSecureCookies: env.NODE_ENV === 'production',
    ...(domain ? { crossSubDomainCookies: { enabled: true, domain } } : {}),
  };
};
