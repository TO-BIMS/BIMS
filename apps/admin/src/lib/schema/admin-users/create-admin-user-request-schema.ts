import { ADMIN_ROLES } from '@repo/db/constants';
import { emailInput, personNameInput } from '@repo/db/schemas';
import { z } from 'zod';

import { adminPasswordSchema } from '../auth/admin-password-schema';

/** 02번 `CreateAdminUserRequest` (POST /api/admin-users, super_admin) */
export const createAdminUserRequestSchema = z.object({
  email: emailInput,
  /** trim 2~20자 (personNameInput과 같은 규칙) */
  name: personNameInput,
  /** super_admin은 만들 수 없다 */
  role: z.enum(ADMIN_ROLES).exclude(['super_admin']),
  tempPassword: adminPasswordSchema,
});

export type CreateAdminUserRequest = z.infer<typeof createAdminUserRequestSchema>;
