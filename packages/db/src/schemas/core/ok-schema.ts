import { z } from 'zod';

/** 00번 `Ok`: 돌려줄 데이터가 없는 성공 (삭제, 상태 변경) */
export const okSchema = z.object({ ok: z.literal(true) });

export type Ok = z.infer<typeof okSchema>;
