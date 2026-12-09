import 'server-only';

import { mongodbAdapter } from '@better-auth/mongo-adapter';
import { getMongoClient, getMongoDb } from '@repo/db';
import { betterAuth } from 'better-auth';
import { nextCookies, toNextJsHandler } from 'better-auth/next-js';
import { admin } from 'better-auth/plugins';

import { ADMIN_SESSION_HOURS } from '@/lib/constants/auth';
import { ADMIN_PASSWORD_MIN } from '@/lib/schema/auth';

import { ac, roles } from './permissions';

// 관리자 Better Auth 인스턴스 (docs/specs/02-auth-accounts.md)
// - 회원 인스턴스(@repo/auth)와 시크릿·쿠키·컬렉션을 모두 분리한다. web.* 쿠키를 읽지 않는다.
// - 회원가입 없음(disableSignUp). 계정은 시드 스크립트와 super_admin이 만든다.

export const auth = betterAuth({
  appName: 'BIMS Admin',
  secret: process.env.BETTER_AUTH_SECRET,
  // Preview에는 BETTER_AUTH_URL이 없어 요청 주소로 추론한다.
  ...(process.env.BETTER_AUTH_URL ? { baseURL: process.env.BETTER_AUTH_URL } : {}),
  database: mongodbAdapter(getMongoDb(), { client: getMongoClient() }),
  user: {
    modelName: 'admin_user',
    additionalFields: {
      // 데모 계정은 역할과 관계없이 비밀번호 변경·삭제 불가(DEMO_ACCOUNT_LOCKED)
      isDemo: { type: 'boolean', required: false, defaultValue: false, input: false },
    },
  },
  session: {
    modelName: 'admin_session',
    expiresIn: ADMIN_SESSION_HOURS * 60 * 60,
    // cookieCache는 설정하지 않는다(1차): 역할 변경이 다음 요청부터 바로 반영돼야 한다.
  },
  account: { modelName: 'admin_account' },
  verification: { modelName: 'admin_verification' },
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: ADMIN_PASSWORD_MIN,
    requireEmailVerification: false,
  },
  rateLimit: {
    enabled: true,
    storage: 'database',
    modelName: 'admin_rate_limit',
  },
  advanced: {
    cookiePrefix: 'admin',
    // Secure 쿠키는 production 빌드(Vercel 배포)에서만. 로컬 http(특히 Safari)에서는 끈다.
    useSecureCookies: process.env.NODE_ENV === 'production',
  },
  // nextCookies는 마지막 플러그인이어야 한다.
  plugins: [
    admin({ ac, roles, adminRoles: ['super_admin'], defaultRole: 'manager' }),
    nextCookies(),
  ],
});

export type AdminSession = typeof auth.$Infer.Session;

/** `/api/auth/[...all]/route.ts`에서 쓰는 핸들러 */
export const adminAuthHandler = toNextJsHandler(auth);
