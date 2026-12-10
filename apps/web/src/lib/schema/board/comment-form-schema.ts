import { z } from 'zod';

import { COMMENT_CONTENT_MAX } from '@/lib/constants';

// 댓글 1~500자 (docs/specs/10 "게시판 규칙")
export const commentFormSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, '댓글을 입력해 주세요.')
    .max(COMMENT_CONTENT_MAX, `댓글은 ${COMMENT_CONTENT_MAX}자 이내로 입력해 주세요.`),
});

export type CommentFormValues = z.infer<typeof commentFormSchema>;
