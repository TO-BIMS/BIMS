import { emailInput } from '@repo/db/schemas';
import { z } from 'zod';

import { signInRequestSchema } from './sign-in-request-schema';

/** ADM-01 로그인 폼. 보내는 값은 SignInRequest와 같다 */
export const loginFormSchema = signInRequestSchema.extend({
  email: emailInput,
  password: z.string().min(1, '비밀번호를 입력해 주세요.'),
});
