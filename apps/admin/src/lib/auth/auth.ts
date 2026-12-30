import 'server-only';

import { mongodbAdapter } from '@better-auth/mongo-adapter';
import { connectDB, getMongoClient, getMongoDb } from '@repo/db';
import { betterAuth } from 'better-auth';
import { APIError, createAuthMiddleware, getSessionFromCtx } from 'better-auth/api';
import { nextCookies, toNextJsHandler } from 'better-auth/next-js';
import { admin } from 'better-auth/plugins';

import { ADMIN_PASSWORD_MIN, ADMIN_SESSION_HOURS } from '@/lib/constants/auth';

import { blockAdminPluginPaths } from './block-admin-plugin-paths';
import { demoAccountLocked, demoLockedTargetId, isDemoSelfLockedRequest } from './demo-guard';
import { checkLoginBlocked, recordLoginResult } from './login-failures';
import { ac, roles } from './permissions';

// 관리자 Better Auth 인스턴스 (docs/specs/02-auth-accounts.md)
// - 회원 인스턴스(@repo/auth)와 시크릿·쿠키·컬렉션을 모두 분리한다. web.* 쿠키를 읽지 않는다.
// - 회원가입 없음(disableSignUp). 데모 계정 3개는 시드가 만들고, 그 외 계정은 super_admin이 만든다(isDemo false).

export const auth = betterAuth({
  appName: 'BIMS Admin',
  secret: process.env.BETTER_AUTH_SECRET,
  // Preview에는 BETTER_AUTH_URL이 없어 요청 주소로 추론한다.
  ...(process.env.BETTER_AUTH_URL ? { baseURL: process.env.BETTER_AUTH_URL } : {}),
  database: mongodbAdapter(getMongoDb(), { client: getMongoClient() }),
  user: {
    modelName: 'admin_user',
    additionalFields: {
      // 데모 계정(접속 정보 공개): 역할과 관계없이 비밀번호·이메일 변경, 역할 변경, 비활성화, 삭제 불가.
      // 값은 시드만 쓴다. 바꾸는 API는 두지 않는다(DEMO_ACCOUNT_LOCKED, 02번)
      isDemo: { type: 'boolean', required: false, defaultValue: false, input: false },
      // 삭제한 계정(02번 "관리자 계정 삭제"). 값은 DELETE /api/admin-users/[id]만 쓴다
      deletedAt: { type: 'date', required: false, input: false },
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
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      // MUST: 로그인 3번 실패하면 15분 차단
      if (ctx.path === '/sign-in/email') {
        await checkLoginBlocked(ctx.headers ?? new Headers());
      }
      // MUST: isDemo 계정은 본인 비밀번호·이메일 변경, 삭제 불가
      if (isDemoSelfLockedRequest(ctx.path, ctx.body)) {
        const session = await getSessionFromCtx(ctx);
        if ((session?.user as { isDemo?: boolean } | undefined)?.isDemo) {
          throw demoAccountLocked();
        }
      }
      // SPEC: 02 PM 결정(2026-12-14) 관리자 본인 비밀번호 변경은 없다. 데모 검사 뒤라 데모 계정은 DEMO_ACCOUNT_LOCKED가 먼저
      if (ctx.path === '/change-password') {
        throw new APIError('FORBIDDEN', {
          code: 'FORBIDDEN',
          message: '관리자 비밀번호는 super_admin만 변경할 수 있습니다.',
        });
      }
      // MUST: 누구도(데모 super_admin 포함) isDemo 계정의 비밀번호·역할·활성 상태를 바꾸거나 지울 수 없다.
      // 방문자가 만든 관리자 계정(isDemo false)은 관리할 수 있다.
      const targetId = demoLockedTargetId(ctx.path, ctx.body);
      if (targetId) {
        const target = await ctx.context.internalAdapter.findUserById(targetId);
        if ((target as { isDemo?: boolean } | null)?.isDemo) {
          throw demoAccountLocked();
        }
      }
    }),
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path === '/sign-in/email') {
        await recordLoginResult(ctx.headers ?? new Headers(), ctx.context.returned);
        // SPEC: 02 PM 결정(2026-12-28) 새로 로그인하면 그 계정의 이전 세션을 모두 끊는다.
        // 데모 계정은 여러 방문자가 함께 쓰므로 예외. 로그인에 실패하면 newSession이 없다
        const login = ctx.context.newSession;
        if (login && !(login.user as { isDemo?: boolean }).isDemo) {
          await ctx.context.adapter.deleteMany({
            model: 'session',
            where: [
              { field: 'userId', value: login.user.id },
              { field: 'token', operator: 'ne', value: login.session.token },
            ],
          });
        }
      }
    }),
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

// 첫 연결이 실패한 client는 connect()를 다시 불러야 회복한다. Better Auth는 부르지 않으므로 먼저 연결한다.
// 요청 제한이 hooks보다 먼저 DB를 써서 hooks.before가 아니라 여기서 한다
const handler = async (request: Request) => {
  await connectDB();
  return auth.handler(request);
};

/** `/api/auth/[...all]/route.ts`에서 쓰는 핸들러. admin 플러그인 경로는 막는다(02번, #175) */
export const adminAuthHandler = blockAdminPluginPaths(toNextJsHandler(handler));
