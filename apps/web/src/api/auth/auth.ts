import { authClient } from '@repo/auth/client';

import { ApiError } from '@/api/core';
import type { SignInRequest, SignUpRequest } from '@/lib/schema/auth';

// Better Auth 응답은 { code, message, fields? } 형식이다(02번). 화면이 다른 API와 같게 다루도록 ApiError로 바꾼다
type AuthClientError = {
  status: number;
  code?: string;
  message?: string;
  fields?: Record<string, string>;
};

const toApiError = (error: AuthClientError) =>
  new ApiError(error.status, {
    // 내장 rateLimit의 429 응답에는 code가 없다
    code: error.status === 429 ? 'RATE_LIMITED' : (error.code ?? 'INTERNAL'),
    message: error.message ?? '',
    fields: error.fields,
  });

/** POST /api/auth/sign-in/email */
export const signIn = async (request: SignInRequest) => {
  const { error } = await authClient.signIn.email(request);
  if (error) throw toApiError(error);
};

/** POST /api/auth/sign-up/email. 성공하면 바로 로그인된다 */
export const signUp = async (request: SignUpRequest) => {
  const { error } = await authClient.signUp.email(request);
  if (error) throw toApiError(error);
};

/** POST /api/auth/sign-out */
export const signOut = async () => {
  const { error } = await authClient.signOut();
  if (error) throw toApiError(error);
};
