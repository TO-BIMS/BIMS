import { z } from 'zod';

/** 02번 `SignInRequest` (authClient.signIn.email → POST /api/auth/sign-in/email). rememberMe 화면 기본 false */
export const signInRequestSchema = z.object({
  email: z.string(),
  password: z.string(),
  rememberMe: z.boolean(),
});

export type SignInRequest = z.infer<typeof signInRequestSchema>;
