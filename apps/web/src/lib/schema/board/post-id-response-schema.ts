import { idSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 10번 POST /api/board/posts(201)·PATCH /api/board/posts/[id] 응답 `{ id: Id }` */
export const postIdResponseSchema = z.object({ id: idSchema });

export type PostIdResponse = z.infer<typeof postIdResponseSchema>;
