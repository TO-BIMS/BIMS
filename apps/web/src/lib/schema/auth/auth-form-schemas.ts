import { agree, emailInput, signUpRequestSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { signInRequestSchema } from './sign-in-request-schema';

/** WEB-11 로그인 폼. 보내는 값은 SignInRequest와 같다 */
export const loginFormSchema = signInRequestSchema.extend({
  email: emailInput,
  // SPEC: 02 2026-12-18 PM 결정: 비밀번호를 비우고 제출하면 이 문구
  password: z.string().min(1, '비밀번호를 입력해 주세요.'),
});

// 체크박스는 처음에 false라서 입력은 boolean으로 받고, 검사는 요청 스키마의 agree(true만)로 한다
const agreeCheckbox = z.boolean().pipe(agree);

/** WEB-12 회원가입 폼. passwordConfirm은 이 폼에만 있고 서버로 보내지 않는다 */
export const signUpFormSchema = signUpRequestSchema
  .extend({
    passwordConfirm: z.string(),
    agreeTerms: agreeCheckbox,
    agreePrivacy: agreeCheckbox,
    agreeAge14: agreeCheckbox,
  })
  .refine((values) => values.password === values.passwordConfirm, {
    path: ['passwordConfirm'],
    message: '비밀번호가 일치하지 않습니다.',
    // 다른 칸에 오류가 있어도 불일치를 같이 보여 준다
    when: () => true,
  });

export type LoginFormInput = z.input<typeof loginFormSchema>;
export type LoginFormValues = z.output<typeof loginFormSchema>;
export type SignUpFormInput = z.input<typeof signUpFormSchema>;
export type SignUpFormValues = z.output<typeof signUpFormSchema>;
