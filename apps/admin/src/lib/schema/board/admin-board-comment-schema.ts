import { idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { adminBoardAuthorSchema } from './admin-board-author-schema';

/** 10번 `AdminBoardComment` */
export const adminBoardCommentSchema = z.object({
  id: idSchema,
  content: z.string(),
  author: adminBoardAuthorSchema,
  hiddenAt: isoDateTimeSchema.nullable(),
  createdAt: isoDateTimeSchema,
});

export type AdminBoardComment = z.infer<typeof adminBoardCommentSchema>;
