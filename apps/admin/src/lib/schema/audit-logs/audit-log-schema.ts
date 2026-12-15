import { ADMIN_ROLES, AUDIT_ACTIONS } from '@repo/db/constants';
import { adminRefSchema, idSchema, isoDateTimeSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 20번 `AuditLog` (GET /api/audit-logs → Page, 최신순, super_admin) */
export const auditLogSchema = z.object({
  id: idSchema,
  /** 기록 시점의 이름·역할 */
  actor: adminRefSchema.extend({ role: z.enum(ADMIN_ROLES) }),
  action: z.enum(AUDIT_ACTIONS),
  summary: z.string(),
  createdAt: isoDateTimeSchema,
});

export type AuditLog = z.infer<typeof auditLogSchema>;
