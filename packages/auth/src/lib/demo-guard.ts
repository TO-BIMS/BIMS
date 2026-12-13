import { APIError } from 'better-auth/api';

// 데모 계정 보호 (docs/specs/02-auth-accounts.md "데모 계정 보호").
// isDemo 계정(접속 정보 공개)은 Better Auth 기본 경로로도 비밀번호·이메일 변경·삭제를 할 수 없다.
// 회원·관리자 인스턴스가 함께 쓴다. admin은 `@repo/auth/demo-guard`로만 가져온다
// (이 파일은 회원 인스턴스를 불러오지 않는다).

/** 세션 사용자(본인)가 isDemo면 막는 경로 */
const SELF_LOCKED_PATHS = new Set([
  '/change-password',
  '/change-email',
  '/delete-user',
  // credential 계정을 끊으면 공개 비밀번호로 로그인할 수 없게 된다
  '/unlink-account',
]);

/** 이 요청이 데모 계정이면 막아야 하는 본인 경로인지 (순수 함수, 테스트 대상) */
export const isDemoSelfLockedRequest = (path: string, body: unknown): boolean => {
  if (SELF_LOCKED_PATHS.has(path)) {
    return true;
  }
  // 이름 변경은 허용하고 이메일 변경만 막는다
  return path === '/update-user' && typeof body === 'object' && body !== null && 'email' in body;
};

export const demoAccountLocked = () =>
  new APIError('FORBIDDEN', {
    code: 'DEMO_ACCOUNT_LOCKED',
    message: '데모 계정은 변경하거나 삭제할 수 없습니다.',
  });
