import { STUDENT_GENDERS } from '@repo/db/constants';
import { agree } from '@repo/db/schemas';
import { z } from 'zod';

import { linkInviteRequestSchema } from './link-invite-request-schema';

export const linkInviteFormSchema = linkInviteRequestSchema.extend({
  gender: z.enum(STUDENT_GENDERS, '성별을 선택해 주세요.'),
  agreeLink: z.boolean().pipe(agree),
});

export type LinkInviteFormInput = z.input<typeof linkInviteFormSchema>; // 검사 전
export type LinkInviteFormValues = z.output<typeof linkInviteFormSchema>; // 검사 후
