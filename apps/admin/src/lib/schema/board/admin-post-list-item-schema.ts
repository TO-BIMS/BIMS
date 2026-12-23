import { idSchema, isoDateTimeSchema, pageResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { adminBoardAuthorSchema } from './admin-board-author-schema';

/** 10번 `AdminPostListItem` (GET /api/board/posts → Page) */
export const adminPostListItemSchema = z.object({
  id: idSchema,
  title: z.string(),
  author: adminBoardAuthorSchema,
  /** 삭제 제외, 숨김 포함 */
  commentCount: z.int().min(0),
  hiddenAt: isoDateTimeSchema.nullable(),
  createdAt: isoDateTimeSchema,
});

export type AdminPostListItem = z.infer<typeof adminPostListItemSchema>;

export const adminPostPageSchema = pageResponse(adminPostListItemSchema);

export type AdminPostPage = z.infer<typeof adminPostPageSchema>;
