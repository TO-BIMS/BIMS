import { authClient } from '@repo/auth/client';

import { ApiError } from '@/api/core';
import type { SignInRequest } from '@/lib/schema/auth';

// Better Auth 응답은 { code, message, retryAfterSec? } 형식이다(02번). 다른 API와 같게 다루도록 ApiError로 바꾼다
type AuthClientError = {
  status: number;
  code?: string;
  message?: string;
  retryAfterSec?: number;
};

const toApiError = ({ status, code, message, retryAfterSec }: AuthClientError) =>
  new ApiError(status, {
    // 내장 rateLimit의 429 응답에는 code가 없다
    code: status === 429 ? 'RATE_LIMITED' : (code ?? 'INTERNAL'),
    message: message ?? '',
    retryAfterSec,
  });

/** POST /api/auth/sign-in/email. 같은 출처로 보내므로 admin에서는 관리자 인스턴스가 받는다 */
export const signIn = async (request: SignInRequest) => {
  const { error } = await authClient.signIn.email(request);
  if (error) throw toApiError(error);
};

/** POST /api/auth/sign-out */
export const signOut = async () => {
  const { error } = await authClient.signOut();
  if (error) throw toApiError(error);
};
