import { ApiError } from '@/api/core';

const FALLBACK = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';

// 02번 관리자 로그인 문구. Better Auth 문구는 영어라 code로 한국어 문구를 고른다
const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: '이메일 또는 비밀번호가 올바르지 않습니다.',
  BANNED_USER: '비활성화된 계정입니다. super_admin에게 문의해 주세요.',
  // Better Auth 기본 제한. 3회 실패 차단은 화면이 서버 문구를 그대로 쓴다
  RATE_LIMITED: '잠시 후 다시 시도해 주세요.',
};

export const getLoginErrorMessage = (error: unknown) =>
  error instanceof ApiError ? (MESSAGES[error.code] ?? FALLBACK) : FALLBACK;
