import { type z } from 'zod';

import { createPostRequestSchema } from './create-post-request-schema';

/** 10번 `UpdatePostRequest` = CreatePostRequest (전체 교체. 빠진 board/ 키는 서버가 R2에서 삭제) */
export const updatePostRequestSchema = createPostRequestSchema;

export type UpdatePostRequest = z.infer<typeof updatePostRequestSchema>;
