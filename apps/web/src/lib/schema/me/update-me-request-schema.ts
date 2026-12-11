import { storageKeySchema } from '@repo/db/schemas';
import { z } from 'zod';

import { nicknameSchema } from '../auth/nickname-schema';

/** 10번 `UpdateMeRequest` (PATCH /api/me) */
export const updateMeRequestSchema = z.object({
  /** web nicknameSchema (2~12자, 한글·영문·숫자) */
  nickname: nicknameSchema.optional(),
  /** 새 이미지 'temp/...', null이면 프로필 이미지 삭제 */
  image: storageKeySchema.nullable().optional(),
});

export type UpdateMeRequest = z.infer<typeof updateMeRequestSchema>;
