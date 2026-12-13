import { z } from 'zod';

import { adminPasswordSchema } from '../auth/admin-password-schema';

/** 02번 `ChangeAdminPasswordRequest` (POST /api/admin-users/me/password) */
export const changeAdminPasswordRequestSchema = z.object({
  /** 1자 이상 */
  currentPassword: z.string().min(1),
  newPassword: adminPasswordSchema,
});

export type ChangeAdminPasswordRequest = z.infer<typeof changeAdminPasswordRequestSchema>;
