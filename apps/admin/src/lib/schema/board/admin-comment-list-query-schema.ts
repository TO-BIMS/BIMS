import { adminPageQuerySchema, optionalQueryText } from '@repo/db/schemas';
import { z } from 'zod';

/** 10번 `AdminCommentListQuery` */
export const adminCommentListQuerySchema = adminPageQuerySchema.extend({
  /** 기본 ALL */
  visibility: z.enum(['ALL', 'VISIBLE', 'HIDDEN']).default('ALL'),
  /** 댓글 내용·작성자 닉네임 부분 일치 */
  q: optionalQueryText,
});

export type AdminCommentListQuery = z.input<typeof adminCommentListQuerySchema>;
