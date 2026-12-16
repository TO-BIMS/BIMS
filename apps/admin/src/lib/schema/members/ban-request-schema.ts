import { isoDateSchema } from '@repo/db/schemas';
import { z } from 'zod';

const REASON_REQUIRED = '이용 제한 사유를 입력해 주세요.';

/** 10번 `BanRequest` (POST /api/members/[id]/ban) */
export const banRequestSchema = z.object({
  /** trim 후 1~200자 */
  reason: z
    .string(REASON_REQUIRED)
    .trim()
    .min(1, REASON_REQUIRED)
    .max(200, '이용 제한 사유는 200자 이내로 입력해 주세요.'),
  /**
   * 이 날짜(KST) 23:59:59까지 밴. 생략하면 "해제 시까지".
   * "오늘 이후만"은 서버 시각이 필요하므로 route에서 검사한다(00번 시간 규칙).
   */
  expiresAt: isoDateSchema.optional(),
});

export type BanRequest = z.infer<typeof banRequestSchema>;
