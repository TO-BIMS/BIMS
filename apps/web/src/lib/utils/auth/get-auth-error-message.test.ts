import { ApiError } from '@/api/core';

import { AUTH_ERROR_FALLBACK, getAuthErrorMessage } from './get-auth-error-message';

const apiError = (status: number, code: string) =>
  new ApiError(status, { code, message: 'English' });

describe('getAuthErrorMessage (02번 문구 표)', () => {
  it.each([
    ['INVALID_EMAIL_OR_PASSWORD', '이메일 또는 비밀번호가 올바르지 않습니다.'],
    ['USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL', '이미 가입된 이메일입니다.'],
    ['NICKNAME_TAKEN', '이미 사용 중인 닉네임입니다.'],
    ['FAILED_TO_CREATE_USER', '잠시 후 다시 시도해 주세요.'],
    ['PASSWORD_TOO_LONG', '비밀번호는 128자 이하로 입력해 주세요.'],
    ['RATE_LIMITED', '잠시 후 다시 시도해 주세요.'],
  ])('%s → %s', (code, message) => {
    expect(getAuthErrorMessage(apiError(400, code))).toBe(message);
  });

  it('모르는 코드·네트워크 오류는 일시 오류 문구', () => {
    expect(AUTH_ERROR_FALLBACK).toBe('일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    expect(getAuthErrorMessage(apiError(500, 'INTERNAL'))).toBe(AUTH_ERROR_FALLBACK);
    expect(getAuthErrorMessage(new TypeError('Failed to fetch'))).toBe(AUTH_ERROR_FALLBACK);
  });
});
