import { mongodbAdapter } from '@better-auth/mongo-adapter';
import { getMongoClient, getMongoDb } from '@repo/db';
import { betterAuth } from 'better-auth';
import { APIError, createAuthMiddleware, getSessionFromCtx } from 'better-auth/api';
import { nextCookies, toNextJsHandler } from 'better-auth/next-js';

import {
  MEMBER_PASSWORD_MIN,
  MEMBER_SESSION_EXPIRES_IN,
  MEMBER_SESSION_UPDATE_AGE,
} from './constants';
import { buildMemberCookieOptions } from './cookie-options';
import { demoAccountLocked, isDemoSelfLockedRequest } from './demo-guard';

// 회원 Better Auth 인스턴스 (web·qr 공용). docs/specs/02-auth-accounts.md
// - 핸들러는 web(`/api/auth/*`)에만 있다. qr은 세션 읽기만 한다.
// - 컬렉션: user, session, account, verification, rateLimit (관리자는 admin_* 로 분리)

const LOGIN_FAILED_MESSAGE = '이메일 또는 비밀번호가 올바르지 않습니다.';

const trustedOrigins = [process.env.APP_BASE_URL, process.env.QR_BASE_URL].filter(
  (origin): origin is string => Boolean(origin),
);

export const auth = betterAuth({
  appName: 'T/O Camp',
  secret: process.env.BETTER_AUTH_SECRET,
  // Preview에는 BETTER_AUTH_URL이 없어 요청 주소로 추론한다.
  ...(process.env.BETTER_AUTH_URL ? { baseURL: process.env.BETTER_AUTH_URL } : {}),
  trustedOrigins,
  database: mongodbAdapter(getMongoDb(), { client: getMongoClient() }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: MEMBER_PASSWORD_MIN,
    requireEmailVerification: false,
  },
  // cookieCache는 설정하지 않는다(1차): 밴·탈퇴가 다음 요청부터 바로 반영돼야 한다.
  session: {
    expiresIn: MEMBER_SESSION_EXPIRES_IN,
    updateAge: MEMBER_SESSION_UPDATE_AGE,
  },
  rateLimit: {
    enabled: true,
    storage: 'database',
  },
  user: {
    additionalFields: {
      status: { type: 'string', required: false, defaultValue: 'ACTIVE', input: false },
      withdrawnAt: { type: 'date', required: false, input: false },
      // 데모 계정(접속 정보 공개). 값은 시드만 쓴다. 바꾸는 API는 두지 않는다(02번)
      isDemo: { type: 'boolean', required: false, defaultValue: false, input: false },
    },
  },
  advanced: buildMemberCookieOptions({
    NODE_ENV: process.env.NODE_ENV,
    AUTH_COOKIE_PREFIX: process.env.AUTH_COOKIE_PREFIX,
    AUTH_COOKIE_DOMAIN: process.env.AUTH_COOKIE_DOMAIN,
  }),
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      // 회원가입은 필수 동의·닉네임 중복 검사를 붙이는 회원가입 작업 전까지 막는다.
      if (ctx.path === '/sign-up/email') {
        throw new APIError('FORBIDDEN', { message: '회원가입은 아직 준비 중입니다.' });
      }
      // MUST: isDemo 회원은 비밀번호·이메일 변경, 탈퇴 불가
      if (isDemoSelfLockedRequest(ctx.path, ctx.body)) {
        const session = await getSessionFromCtx(ctx);
        if ((session?.user as { isDemo?: boolean } | undefined)?.isDemo) {
          throw demoAccountLocked();
        }
      }
    }),
  },
  databaseHooks: {
    session: {
      create: {
        // MUST: 탈퇴한 회원은 로그인할 수 없다.
        before: async (session, ctx) => {
          const user = await ctx?.context.internalAdapter.findUserById(session.userId);
          if (user && (user as { withdrawnAt?: Date | null }).withdrawnAt) {
            throw new APIError('UNAUTHORIZED', { message: LOGIN_FAILED_MESSAGE });
          }
        },
      },
    },
  },
  // nextCookies는 마지막 플러그인이어야 한다.
  plugins: [nextCookies()],
});

export type MemberSession = typeof auth.$Infer.Session;

/** web `/api/auth/[...all]/route.ts`에서 쓰는 핸들러. 앱이 better-auth를 직접 의존하지 않게 여기서 만든다. */
export const memberAuthHandler = toNextJsHandler(auth);
