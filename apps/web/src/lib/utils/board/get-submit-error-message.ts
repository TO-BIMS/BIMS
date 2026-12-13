import { ApiError } from '@/api/core';

/** 서버가 알려 준 이유(검사 실패·업로드 만료·밴 등)는 그대로, 그 밖의 실패는 fallback 문구 */
export const getSubmitErrorMessage = (error: Error | null, fallback: string) => {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return error.message;
  }
  return fallback;
};
