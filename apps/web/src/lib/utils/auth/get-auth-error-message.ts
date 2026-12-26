import { NICKNAME_TAKEN_MESSAGE } from '@repo/db/constants';

import { ApiError } from '@/api/core';

export const AUTH_ERROR_FALLBACK = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';

// 02번 "회원 (web, Better Auth 경로)" 표. Better Auth 문구는 영어라 code로 한국어 문구를 고른다
const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: '이메일 또는 비밀번호가 올바르지 않습니다.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: '이미 가입된 이메일입니다.',
  NICKNAME_TAKEN: NICKNAME_TAKEN_MESSAGE,
  FAILED_TO_CREATE_USER: '잠시 후 다시 시도해 주세요.',
  PASSWORD_TOO_LONG: '비밀번호는 128자 이하로 입력해 주세요.',
  RATE_LIMITED: '잠시 후 다시 시도해 주세요.',
};

export const getAuthErrorMessage = (error: unknown) => {
  if (error instanceof ApiError) return MESSAGES[error.code] ?? AUTH_ERROR_FALLBACK;
  return AUTH_ERROR_FALLBACK;
};
