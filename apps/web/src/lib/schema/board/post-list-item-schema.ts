import { idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { boardAuthorSchema } from './board-author-schema';

/** 10번 `PostListItem` (GET /api/board/posts → Page, limit 10, 최신순) */
export const postListItemSchema = z.object({
  id: idSchema,
  title: z.string(),
  author: boardAuthorSchema,
  /** 숨김·삭제 댓글 제외 */
  commentCount: z.int().min(0),
  createdAt: isoDateTimeSchema,
  /** createdAt과 다르면 화면에 "(수정됨)" */
  updatedAt: isoDateTimeSchema,
});

export type PostListItem = z.infer<typeof postListItemSchema>;
