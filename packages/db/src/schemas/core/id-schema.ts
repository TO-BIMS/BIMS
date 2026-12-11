import { z } from 'zod';

/** 00번 `Id`: ObjectId 24자 hex 문자열. 요청에서 형식이 틀리면 404가 아니라 400 */
export const idSchema = z.string().regex(/^[0-9a-f]{24}$/i);

export type Id = z.infer<typeof idSchema>;
