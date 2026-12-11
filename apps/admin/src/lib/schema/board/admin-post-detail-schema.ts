import { isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { adminBoardCommentSchema } from './admin-board-comment-schema';
import { adminPostListItemSchema } from './admin-post-list-item-schema';

/** 10번 `AdminPostDetail` */
export const adminPostDetailSchema = adminPostListItemSchema.extend({
  /** 표시용 HTML (web PostDetail과 같음) */
  contentHtml: z.string(),
  updatedAt: isoDateTimeSchema,
  /** 작성순, 숨김 포함, 삭제 제외 */
  comments: z.array(adminBoardCommentSchema),
});

export type AdminPostDetail = z.infer<typeof adminPostDetailSchema>;
