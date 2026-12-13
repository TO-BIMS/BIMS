import { z } from 'zod';

/** 10번 `WithdrawRequest` (DELETE /api/me). 1자 이상, 형식 검사 없음 */
export const withdrawRequestSchema = z.object({ password: z.string().min(1) });

export type WithdrawRequest = z.infer<typeof withdrawRequestSchema>;
