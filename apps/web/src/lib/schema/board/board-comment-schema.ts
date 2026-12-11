import { idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { boardAuthorSchema } from './board-author-schema';

/** 10번 `BoardComment` (GET /api/board/posts/[id]/comments → BoardComment[]) */
export const boardCommentSchema = z.object({
  id: idSchema,
  /** 평문. 화면은 텍스트로 출력(HTML로 넣지 않는다), 줄바꿈 유지 */
  content: z.string(),
  author: boardAuthorSchema,
  isMine: z.boolean(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});

export type BoardComment = z.infer<typeof boardCommentSchema>;
