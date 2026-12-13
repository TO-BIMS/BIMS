import { ADMIN_ROLES } from '@repo/db/constants';
import { idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 02번 `AdminUser` (GET /api/admin-users: 생성순, 페이지 없음) */
export const adminUserSchema = z.object({
  id: idSchema,
  email: z.string(),
  name: z.string(),
  role: z.enum(ADMIN_ROLES),
  isDemo: z.boolean(),
  /** false = 비활성(Better Auth admin ban) */
  active: z.boolean(),
  createdAt: isoDateTimeSchema,
});

export type AdminUser = z.infer<typeof adminUserSchema>;
