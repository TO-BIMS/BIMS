import { MEMBER_STATUSES } from '@repo/db/constants';
import { idSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 10번 `AdminBoardAuthor` */
export const adminBoardAuthorSchema = z.object({
  /** 탈퇴면 null */
  userId: idSchema.nullable(),
  nickname: z.string().nullable(),
  /** 관리자만. 탈퇴면 null */
  email: z.string().nullable(),
  badges: z.array(z.string()),
  withdrawn: z.boolean(),
  /** 탈퇴면 null */
  status: z.enum(MEMBER_STATUSES).nullable(),
});

export type AdminBoardAuthor = z.infer<typeof adminBoardAuthorSchema>;
