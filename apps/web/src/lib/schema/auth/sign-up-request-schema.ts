import { agree, emailInput } from '@repo/db/schemas';
import { z } from 'zod';

import { memberPasswordSchema } from './member-password-schema';
import { nicknameSchema } from './nickname-schema';

/**
 * 02번 `SignUpRequest` (authClient.signUp.email → POST /api/auth/sign-up/email, Better Auth 형식 응답).
 * passwordConfirm은 화면 폼 스키마에만 있고 서버로 보내지 않는다.
 */
export const signUpRequestSchema = z.object({
  email: emailInput,
  password: memberPasswordSchema,
  /** 닉네임 */
  name: nicknameSchema,
  agreeTerms: agree,
  agreePrivacy: agree,
  agreeAge14: agree,
});

export type SignUpRequest = z.infer<typeof signUpRequestSchema>;
