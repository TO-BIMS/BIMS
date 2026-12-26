import { ADMIN_ROLES } from '@repo/db/constants';
import { adminRefSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 04번 `AdminUserOption` (GET /api/admin-users/options: 활성 관리자, 이름순, 이메일 없음) */
export const adminUserOptionSchema = adminRefSchema.extend({ role: z.enum(ADMIN_ROLES) });

export type AdminUserOption = z.infer<typeof adminUserOptionSchema>;
