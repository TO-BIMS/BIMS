import { z } from 'zod';

import { adminPasswordSchema } from '../auth/admin-password-schema';

/** 02번 `SetAdminPasswordRequest` (POST /api/admin-users/[id]/password). "새 비밀번호 확인"은 화면 폼 스키마에만 둔다 */
export const setAdminPasswordRequestSchema = z.object({
  newPassword: adminPasswordSchema,
});

export type SetAdminPasswordRequest = z.infer<typeof setAdminPasswordRequestSchema>;
