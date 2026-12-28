import { STUDENT_GENDERS } from '@repo/db/constants';
import { agree, emailCodeInput } from '@repo/db/schemas';
import { z } from 'zod';

import { linkInviteRequestSchema } from './link-invite-request-schema';

/** WEB-15 수강 확정 폼. 인증번호는 필요한 회원만 필수다 (13번) */
export const linkInviteFormSchema = (needsEmailCode: boolean) =>
  linkInviteRequestSchema.extend({
    gender: z.enum(STUDENT_GENDERS, '성별을 선택해 주세요.'),
    agreeLink: z.boolean().pipe(agree),
    emailCode: needsEmailCode ? emailCodeInput : emailCodeInput.optional(),
  });

export type LinkInviteFormInput = z.input<ReturnType<typeof linkInviteFormSchema>>; // 검사 전
export type LinkInviteFormValues = z.output<ReturnType<typeof linkInviteFormSchema>>; // 검사 후
