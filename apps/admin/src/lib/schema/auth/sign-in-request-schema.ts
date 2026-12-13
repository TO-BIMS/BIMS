import { z } from 'zod';

/** 02번 관리자 로그인 요청: SignInRequest와 같고 rememberMe는 보내지 않는다(세션 12시간 고정) */
export const signInRequestSchema = z.object({
  email: z.string(),
  password: z.string(),
});

export type SignInRequest = z.infer<typeof signInRequestSchema>;
