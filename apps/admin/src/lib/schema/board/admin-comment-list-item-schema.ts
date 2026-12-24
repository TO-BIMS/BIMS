import { idSchema, pageResponse } from '@repo/db/schemas';
import { z } from 'zod';

import { adminBoardCommentSchema } from './admin-board-comment-schema';

/** 10번 `AdminCommentListItem` (GET /api/board/comments, ADM-16 "댓글" 탭) */
export const adminCommentListItemSchema = adminBoardCommentSchema.extend({
  post: z.object({ id: idSchema, title: z.string() }),
});

export type AdminCommentListItem = z.infer<typeof adminCommentListItemSchema>;

export const adminCommentPageSchema = pageResponse(adminCommentListItemSchema);

export type AdminCommentPage = z.infer<typeof adminCommentPageSchema>;
