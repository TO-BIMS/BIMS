import { ADMIN_ROLES } from '@repo/db/constants';
import { z } from 'zod';

/** 02번 `UpdateAdminUserRequest` (PATCH /api/admin-users/[id]). 둘 중 하나 이상 */
export const updateAdminUserRequestSchema = z
  .object({
    role: z.enum(ADMIN_ROLES).exclude(['super_admin']).optional(),
    active: z.boolean().optional(),
  })
  .refine((value) => value.role !== undefined || value.active !== undefined, {
    message: '바꿀 값을 하나 이상 보내야 합니다.',
  });

export type UpdateAdminUserRequest = z.infer<typeof updateAdminUserRequestSchema>;
