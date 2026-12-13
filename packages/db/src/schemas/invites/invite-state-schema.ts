import { z } from 'zod';

/** 06번 `InviteState`. 판정 순서: 사용됨 > 무효 > 만료 > 유효 (admin 07번도 쓴다) */
export const inviteStateSchema = z.enum(['VALID', 'EXPIRED', 'USED', 'REVOKED']);

export type InviteState = z.infer<typeof inviteStateSchema>;
