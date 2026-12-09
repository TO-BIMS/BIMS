import { APIError } from 'better-auth/api';

// 데모 계정 보호 (docs/specs/02-auth-accounts.md "데모 계정 보호").
// 관리자 데모 계정 3개는 접속 정보를 공개한다. 그래서 우리 API뿐 아니라
// Better Auth 기본 경로·admin 플러그인 경로에서도 isDemo 계정의 변경·삭제를 막는다.

/** 세션 사용자(본인)가 isDemo면 막는 경로 */
const SELF_LOCKED_PATHS = new Set([
  '/change-password',
  '/change-email',
  '/delete-user',
  // credential 계정을 끊으면 공개 비밀번호로 로그인할 수 없게 된다
  '/unlink-account',
]);

/** 대상 사용자(body.userId)가 isDemo면 막는 admin 플러그인 경로 */
const TARGET_LOCKED_PATHS = new Set([
  '/admin/set-user-password',
  '/admin/remove-user',
  '/admin/set-role',
  // 비활성화
  '/admin/ban-user',
  '/admin/update-user',
]);

/** 본인 경로 판정 (순수 함수, 테스트 대상). /update-user는 이메일 변경만 막는다 */
export const isDemoSelfLockedRequest = (path: string, body: unknown): boolean => {
  if (SELF_LOCKED_PATHS.has(path)) {
    return true;
  }
  return path === '/update-user' && typeof body === 'object' && body !== null && 'email' in body;
};

/** 대상 경로면 body의 userId를 돌려준다 (순수 함수, 테스트 대상) */
export const demoLockedTargetId = (path: string, body: unknown): string | null => {
  if (!TARGET_LOCKED_PATHS.has(path) || typeof body !== 'object' || body === null) {
    return null;
  }
  const { userId } = body as { userId?: unknown };
  return typeof userId === 'string' ? userId : null;
};

export const demoAccountLocked = () =>
  new APIError('FORBIDDEN', {
    code: 'DEMO_ACCOUNT_LOCKED',
    message: '데모 계정은 변경하거나 삭제할 수 없습니다.',
  });
