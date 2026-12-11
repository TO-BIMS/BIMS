import { type z } from 'zod';

import { commentFormSchema } from './comment-form-schema';

/** 10번 `CommentRequest` = { content: trim 후 1~500자 }. 화면 폼과 규칙이 같다 */
export const commentRequestSchema = commentFormSchema;

export type CommentRequest = z.infer<typeof commentRequestSchema>;
