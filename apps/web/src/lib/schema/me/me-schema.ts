import { MEMBER_STATUSES } from '@repo/db/constants';
import { idSchema, isoDateTimeSchema, publicUrlSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 10번 `Me` (GET /api/me). phone, gender, 밴 사유는 없다 */
export const meSchema = z.object({
  id: idSchema,
  email: z.string(),
  nickname: z.string(),
  /** 프로필 이미지 */
  image: publicUrlSchema.nullable(),
  /** BoardAuthor.badges와 같은 규칙 */
  badges: z.array(z.string()),
  /** 밴 만료가 지났으면 ACTIVE */
  status: z.enum(MEMBER_STATUSES),
  /** BANNED일 때만. expiresAt null이면 "해제 시까지" */
  ban: z.object({ expiresAt: isoDateTimeSchema.nullable() }).nullable(),
  /** true면 탈퇴·비밀번호·이메일 변경 버튼을 숨긴다 */
  isDemo: z.boolean(),
});

export type Me = z.infer<typeof meSchema>;
