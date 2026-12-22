import { ADMIN_PERMISSIONS, ADMIN_ROLES } from '@repo/db/constants';
import { idSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 02번 `AdminMe` (GET /api/admin-users/me). 메뉴 노출은 permissions로 정한다(21번) */
export const adminMeSchema = z.object({
  id: idSchema,
  email: z.string(),
  name: z.string(),
  role: z.enum(ADMIN_ROLES),
  isDemo: z.boolean(),
  /** super_admin은 전부 */
  permissions: z.array(z.enum(ADMIN_PERMISSIONS)),
});

export type AdminMe = z.infer<typeof adminMeSchema>;
