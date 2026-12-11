import { MEMBER_STATUSES } from '@repo/db/constants';
import { adminPageQuerySchema, optionalQueryText } from '@repo/db/schemas';
import { z } from 'zod';

/** 10번 `MemberListQuery` */
export const memberListQuerySchema = adminPageQuerySchema.extend({
  status: z.enum(MEMBER_STATUSES).optional(),
  /** 이메일·닉네임 부분 일치 */
  q: optionalQueryText,
});

export type MemberListQuery = z.input<typeof memberListQuerySchema>;
