import { ADMIN_PERMISSIONS } from '@repo/db/constants';
import { z } from 'zod';

const permissionsSchema = z
  .array(z.enum(ADMIN_PERMISSIONS))
  .refine((value) => !value.includes('STUDENTS_EDIT') || value.includes('STUDENTS_VIEW'), {
    message: '수강생 정보 수정은 보기 권한이 있어야 합니다.',
  });

/** 21번 `RolePermissions` (GET·PUT /api/role-permissions, super_admin). PUT 요청도 같은 모양이다 */
export const rolePermissionsSchema = z.object({
  admin: permissionsSchema,
  manager: permissionsSchema,
});

export type RolePermissions = z.infer<typeof rolePermissionsSchema>;
