import { adminPageQuerySchema, optionalQueryText } from '@repo/db/schemas';
import { z } from 'zod';

/** 10번 `AdminPostListQuery` */
export const adminPostListQuerySchema = adminPageQuerySchema.extend({
  /** 기본 ALL */
  visibility: z.enum(['ALL', 'VISIBLE', 'HIDDEN']).default('ALL'),
  /** 제목·작성자 닉네임 부분 일치 */
  q: optionalQueryText,
});

export type AdminPostListQuery = z.input<typeof adminPostListQuerySchema>;
