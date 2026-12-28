import { inviteStateSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 06번 `InviteInfo` (GET /api/invites/[code]) */
export const inviteInfoSchema = z.object({
  /** 합격이 취소됐거나 수강생이 DROPPED면 REVOKED */
  state: inviteStateSchema,
  cohortName: z.string(),
  /** 기수 뱃지. 예: 'FE 16' (10번 "기수 뱃지") */
  cohortBadge: z.string(),
  expiresAt: isoDateTimeSchema,
  /** 로그인 회원이 이 코드로 수강을 확정했고 지금도 연결된 본인이면 true. 비로그인은 false */
  linkedToMe: z.boolean(),
  /** 수강을 확정할 때 인증번호가 필요하면 true. 비로그인은 true (13번) */
  needsEmailCode: z.boolean(),
});

export type InviteInfo = z.infer<typeof inviteInfoSchema>;
