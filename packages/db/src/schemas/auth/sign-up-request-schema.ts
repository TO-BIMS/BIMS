import { z } from 'zod';

import { agree, emailCodeInput, emailInput } from '../core';
import { memberPasswordSchema } from './member-password-schema';
import { nicknameSchema } from './nickname-schema';

/**
 * 02번 `SignUpRequest` (authClient.signUp.email → POST /api/auth/sign-up/email, Better Auth 형식 응답).
 * passwordConfirm은 화면 폼 스키마에만 있고 서버로 보내지 않는다.
 */
export const signUpRequestSchema = z.object({
  email: emailInput,
  /** 화면 PR에서 필수로 바꾼다. 그 전에도 없으면 서버가 400을 낸다 (13번) */
  emailCode: emailCodeInput.optional(),
  password: memberPasswordSchema,
  /** 닉네임 */
  name: nicknameSchema,
  agreeTerms: agree,
  agreePrivacy: agree,
  agreeAge14: agree,
});

export type SignUpRequest = z.infer<typeof signUpRequestSchema>;
